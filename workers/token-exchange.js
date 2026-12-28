// GakuCode トークン交換サーバー（Cloudflare Workers）
//
// 役割:
// 1. GakuBoard Firebase Auth の ID トークンを検証する
//    （Google 公開鍵 JWKS で RS256 署名検証＋ aud / iss / exp 確認、WebCrypto 使用）
// 2. 起動トークン（LAUNCH_SECRET 設定時）を HMAC-SHA256 で検証する
// 3. GakuBoard Firestore でプロフィールと GakuCode 契約
//    （テナント契約＋学校利用トグル）を確認する
//    （Firestore REST API＋サービスアカウント OAuth）
// 4. 契約が有効な場合だけ、GakuCode プロジェクト用カスタムトークンを
//    サービスアカウント秘密鍵で RS256 署名して発行する
//    クレーム: tenantId / schoolId / classIds / role / gakucodeContract
//
// 秘密情報は wrangler secret で入れる。実値はコード・設定ファイルに書かない。
// CORS は https://gakucode.gakuboard.f5.si のみに制限する。

const ALLOWED_ORIGIN = "https://gakucode.gakuboard.f5.si";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let jwksCache = null; // { keys, fetchedAt }
let saTokenCache = null; // { token, expiresAt }

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (origin && origin !== ALLOWED_ORIGIN) {
      return json({ ok: false, error: "forbidden-origin" }, 403, origin);
    }
    if (request.method === "GET") {
      return json({ ok: true, service: "gakucode-token-exchange" }, 200, origin);
    }
    if (request.method !== "POST") {
      return json({ ok: false, error: "method-not-allowed" }, 405, origin);
    }
    try {
      const body = await request.json().catch(() => ({}));
      if (!body.idToken) {
        return json({ ok: false, error: "no-id-token", message: "IDトークンがありません。" }, 400, origin);
      }
      const boardProjectId = requireEnv(env, "GAKUBOARD_PROJECT_ID");

      // 1. ID トークン検証
      const claims = await verifyIdToken(body.idToken, boardProjectId);
      const uid = claims.sub;

      // 2. 起動トークン検証（設定時のみ必須）
      if (env.LAUNCH_SECRET) {
        await verifyLaunchToken(body.launchToken || "", env.LAUNCH_SECRET, uid);
      }

      // 3. プロフィール＋契約確認
      const accessToken = await getServiceAccountToken(env);
      const profile = await readProfile(env, accessToken, boardProjectId, uid);
      if (!profile) {
        return json({ ok: false, error: "no-contract", message: "GakuBoard のプロフィールが見つかりません。" }, 403, origin);
      }
      if (!(await isContracted(env, accessToken, boardProjectId, profile))) {
        return json({ ok: false, error: "no-contract", message: "GakuCode の契約が有効ではありません。" }, 403, origin);
      }

      // 4. カスタムトークン発行
      const customClaims = {
        tenantId: profile.tenantId || "",
        schoolId: profile.schoolId || "",
        classIds: profile.classIds || [],
        role: profile.role || "student",
        gakucodeContract: true,
        email: claims.email || "",
        name: profile.displayName || claims.name || ""
      };
      const customToken = await mintCustomToken(env, uid, customClaims);
      return json({ ok: true, customToken, claims: customClaims }, 200, origin);
    } catch (err) {
      const status = err && err.code === "invalid-token" ? 401
        : err && err.code === "invalid-launch" ? 403 : 500;
      return json(
        { ok: false, error: (err && err.code) || "server-error", message: String((err && err.message) || err) },
        status, origin
      );
    }
  }
};

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
  if (origin === ALLOWED_ORIGIN) headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
  return headers;
}
function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) }
  });
}

// ---- ID トークン検証（RS256 / JWKS） ----------------------------------------
async function verifyIdToken(idToken, projectId) {
  const parts = String(idToken).split(".");
  if (parts.length !== 3) throw codedError("invalid-token", "IDトークンの形式が不正です。");
  const header = JSON.parse(base64UrlDecodeText(parts[0]));
  const claims = JSON.parse(base64UrlDecodeText(parts[1]));
  if (header.alg !== "RS256" || !header.kid) throw codedError("invalid-token", "IDトークンの署名方式が不正です。");

  const jwk = await getJwk(header.kid);
  const key = await crypto.subtle.importKey(
    "jwk", jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false, ["verify"]
  );
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key,
    base64UrlDecodeBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!valid) throw codedError("invalid-token", "IDトークンの署名が無効です。");
  if (claims.aud !== projectId) throw codedError("invalid-token", "IDトークンの対象プロジェクトが違います。");
  if (claims.iss !== "https://securetoken.google.com/" + projectId) {
    throw codedError("invalid-token", "IDトークンの発行者が違います。");
  }
  if (!claims.sub) throw codedError("invalid-token", "IDトークンに UID がありません。");
  if (Number(claims.exp) * 1000 < Date.now()) throw codedError("invalid-token", "IDトークンの有効期限が切れています。");
  return claims;
}

async function getJwk(kid) {
  const now = Date.now();
  if (!jwksCache || now - jwksCache.fetchedAt > 3600 * 1000) {
    const res = await fetch(JWKS_URL);
    if (!res.ok) throw codedError("jwks-error", "Google 公開鍵の取得に失敗しました。");
    const data = await res.json();
    jwksCache = { keys: data.keys || [], fetchedAt: now };
  }
  const jwk = jwksCache.keys.find((k) => k.kid === kid);
  if (!jwk) {
    jwksCache = null; // 鍵ローテーション直後の可能性。再取得は次回に任せる
    throw codedError("invalid-token", "IDトークンの鍵が見つかりません。");
  }
  return jwk;
}

// ---- 起動トークン検証 --------------------------------------------------------
// 形式: base64url(JSON{uid, exp}) + "." + base64url(HMAC-SHA256(payload, LAUNCH_SECRET))
async function verifyLaunchToken(token, secret, uid) {
  const parts = String(token).split(".");
  if (parts.length !== 2) throw codedError("invalid-launch", "起動トークンがありません。GakuBoard から開いてください。");
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
  );
  const valid = await crypto.subtle.verify(
    "HMAC", key, base64UrlDecodeBytes(parts[1]), new TextEncoder().encode(parts[0])
  );
  if (!valid) throw codedError("invalid-launch", "起動トークンが無効です。");
  const payload = JSON.parse(base64UrlDecodeText(parts[0]));
  if (payload.uid !== uid) throw codedError("invalid-launch", "起動トークンのユーザーが一致しません。");
  if (Number(payload.exp) * 1000 < Date.now()) {
    throw codedError("invalid-launch", "起動トークンの有効期限が切れています。GakuBoard から開き直してください。");
  }
}

// ---- GakuBoard Firestore 読み取り ---------------------------------------------
async function readProfile(env, accessToken, projectId, uid) {
  const collection = env.PROFILE_COLLECTION || "users";
  const doc = await firestoreGet(accessToken, projectId, collection + "/" + uid);
  if (!doc) return null;
  const f = doc.fields || {};
  return {
    tenantId: fieldString(f, env.FIELD_TENANT_ID || "tenantId"),
    schoolId: fieldString(f, env.FIELD_SCHOOL_ID || "schoolId"),
    classIds: fieldStringArray(f, env.FIELD_CLASS_IDS || "classIds"),
    role: fieldString(f, env.FIELD_ROLE || "role") || "student",
    displayName: fieldString(f, env.FIELD_DISPLAY_NAME || "displayName")
  };
}

async function isContracted(env, accessToken, projectId, profile) {
  if (!profile.tenantId || !profile.schoolId) return false;
  const tenant = await firestoreGet(
    accessToken, projectId,
    (env.TENANT_COLLECTION || "tenants") + "/" + profile.tenantId
  );
  if (!tenant || !fieldBool(tenant.fields || {}, env.FIELD_TENANT_CONTRACT || "gakucodeContract")) return false;
  const school = await firestoreGet(
    accessToken, projectId,
    (env.SCHOOL_COLLECTION || "schools") + "/" + profile.schoolId
  );
  if (!school || !fieldBool(school.fields || {}, env.FIELD_SCHOOL_ENABLED || "gakucodeEnabled")) return false;
  return true;
}

async function firestoreGet(accessToken, projectId, path) {
  const res = await fetch(
    "https://firestore.googleapis.com/v1/projects/" + projectId +
      "/databases/(default)/documents/" + path,
    { headers: { Authorization: "Bearer " + accessToken } }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw codedError("firestore-error", "GakuBoard データの読み取りに失敗しました（" + res.status + "）。");
  return res.json();
}

function fieldString(fields, name) {
  const v = fields[name];
  return v && typeof v.stringValue === "string" ? v.stringValue : "";
}
function fieldBool(fields, name) {
  const v = fields[name];
  return !!(v && v.booleanValue === true);
}
function fieldStringArray(fields, name) {
  const v = fields[name];
  if (!v || !v.arrayValue || !v.arrayValue.values) return [];
  return v.arrayValue.values.map((x) => x.stringValue || "").filter(Boolean);
}

// ---- サービスアカウント -------------------------------------------------------
async function getServiceAccountToken(env) {
  const now = Date.now();
  if (saTokenCache && saTokenCache.expiresAt > now + 60 * 1000) return saTokenCache.token;
  const email = requireEnv(env, "GAKUBOARD_SA_EMAIL");
  const privateKey = requireEnv(env, "GAKUBOARD_SA_PRIVATE_KEY");
  const iat = Math.floor(now / 1000);
  const jwt = await signJwt(privateKey, {
    iss: email, sub: email,
    aud: "https://oauth2.googleapis.com/token",
    iat, exp: iat + 3600,
    scope: "https://www.googleapis.com/auth/datastore.readonly"
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "post",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt
    })
  });
  if (!res.ok) throw codedError("sa-error", "サービスアカウント認証に失敗しました。");
  const data = await res.json();
  saTokenCache = { token: data.access_token, expiresAt: now + (data.expires_in || 3600) * 1000 };
  return data.access_token;
}

async function mintCustomToken(env, uid, claims) {
  const email = requireEnv(env, "GAKUCODE_SA_EMAIL");
  const privateKey = requireEnv(env, "GAKUCODE_SA_PRIVATE_KEY");
  const iat = Math.floor(Date.now() / 1000);
  return signJwt(privateKey, {
    iss: email, sub: email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat, exp: iat + 3600,
    uid, claims
  });
}

async function signJwt(privateKeyPem, payload) {
  const key = await importPrivateKey(privateKeyPem);
  const unsigned =
    base64UrlEncodeText(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." +
    base64UrlEncodeText(JSON.stringify(payload));
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)
  );
  return unsigned + "." + base64UrlEncodeBytes(new Uint8Array(signature));
}

async function importPrivateKey(pem) {
  const der = pemToDer(pem);
  return crypto.subtle.importKey(
    "pkcs8", der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false, ["sign"]
  );
}
function pemToDer(pem) {
  const b64 = String(pem)
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\\n/g, "")
    .replace(/\s/g, "");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

// ---- ユーティリティ -----------------------------------------------------------
function requireEnv(env, name) {
  if (!env[name]) throw codedError("config-missing", "環境変数 " + name + " が未設定です。");
  return env[name];
}
function codedError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}
function base64UrlEncodeBytes(bytes) {
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function base64UrlEncodeText(text) {
  return base64UrlEncodeBytes(new TextEncoder().encode(text));
}
function base64UrlDecodeBytes(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function base64UrlDecodeText(text) {
  return new TextDecoder().decode(base64UrlDecodeBytes(text));
}
