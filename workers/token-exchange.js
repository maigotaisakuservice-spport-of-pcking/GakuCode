// 契約と所属を確認できない場合は発行しない。
import { LESSON_CHECKS } from "./lesson-checks.js";
const ALLOWED_ORIGIN = "https://gakucode.gakuboard.f5.si";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_BODY_BYTES = 32 * 1024;
const ALLOWED_ROLES = ["student", "teacher", "school_admin", "tenant_admin"];
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const MAX_CLASS_IDS = 30;
const MAX_CLAIMS_BYTES = 950;

let jwksCache = null;
let jwksFetchedAt = 0;
let saTokenCache = null;
let codeSaTokenCache = null;
const rateWindows = new Map();
const FETCH_TIMEOUT_MS = 8000;

export function checkRateLimit(key, limit, now) {
  const t = now || Date.now();
  let w = rateWindows.get(key);
  if (!w || t - w.start >= 60000) { w = { start: t, count: 0 }; rateWindows.set(key, w); }
  w.count += 1;
  if (rateWindows.size > 10000) {
    for (const [k, v] of rateWindows) if (t - v.start >= 60000) rateWindows.delete(k);
  }
  return w.count <= limit;
}
export async function fetchWithTimeout(url, options, timeoutMs) {
  const ms = timeoutMs || FETCH_TIMEOUT_MS;
  if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
    return fetch(url, { ...(options || {}), signal: AbortSignal.timeout(ms) });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { ...(options || {}), signal: controller.signal }); }
  finally { clearTimeout(timer); }
}
function clientIp(request) {
  return request.headers.get("CF-Connecting-IP")
    || (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim()
    || "unknown";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== ALLOWED_ORIGIN) {
      return json({ ok: false, error: "forbidden-origin" }, 403, origin);
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method === "GET") {
      return json({ ok: true, service: "gakucode-token-exchange" }, 200, origin);
    }
    if (request.method !== "POST") {
      return json({ ok: false, error: "method-not-allowed" }, 405, origin);
    }
    try {
      const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
      if (!contentType.startsWith("application/json")) {
        return json({ ok: false, error: "invalid-request", message: "認証に失敗しました。" }, 400, origin);
      }
      const declared = Number(request.headers.get("Content-Length") || 0);
      if (declared > MAX_BODY_BYTES) {
        return json({ ok: false, error: "invalid-request", message: "認証に失敗しました。" }, 413, origin);
      }
      const rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
        return json({ ok: false, error: "invalid-request", message: "認証に失敗しました。" }, 413, origin);
      }
      let body;
      try { body = JSON.parse(rawBody); } catch (e) { body = null; }
      if (!body || typeof body !== "object" || Array.isArray(body)
        || (body.idToken !== undefined && (typeof body.idToken !== "string" || body.idToken.length > 8192))
        || (body.launchToken !== undefined && (typeof body.launchToken !== "string" || body.launchToken.length > 4096))) {
        return json({ ok: false, error: "invalid-request", message: "認証に失敗しました。" }, 400, origin);
      }
      const pathname = new URL(request.url).pathname;
      const bucket = pathname.startsWith("/teacher/") ? "teacher"
        : pathname.startsWith("/judge/") ? "judge" : "exchange";
      const ipLimit = bucket === "judge" ? 600 : 120;
      if (!checkRateLimit(bucket + ":ip:" + clientIp(request), ipLimit)) {
        return json({ ok: false, error: "rate-limited", message: "少し待ってから再度お試しください。" }, 429, origin);
      }
      if (pathname === "/judge/progress" || pathname === "/judge/quiz" || pathname === "/judge/typing"
        || pathname === "/judge/migrate-own"
        || pathname === "/teacher/overview" || pathname === "/teacher/student-typing"
        || pathname === "/teacher/deleted-submissions"
        || pathname === "/teacher/assignment-create"
        || pathname === "/teacher/assignment-update"
        || pathname === "/teacher/assignment-delete"
        || pathname === "/session/refresh") {
        return await handleJudge(pathname, request, body, env, origin);
      }
      if (!body.idToken && !body.launchToken) {
        return json({ ok: false, error: "no-token", message: "認証情報がありません。" }, 400, origin);
      }
      const boardProjectId = requireEnv(env, "GAKUBOARD_PROJECT_ID");

      let claims = {};
      let uid = "";
      if (body.idToken) {
        claims = await verifyIdToken(body.idToken, boardProjectId);
        uid = claims.sub;
        if (env.LAUNCH_SECRET) {
          await verifyLaunchToken(body.launchToken || "", env.LAUNCH_SECRET, uid, env);
        }
      } else {
        if (!env.LAUNCH_SECRET) {
          return json({ ok: false, error: "invalid-launch", message: "起動トークンでは入れません。GakuBoard から開いてください。" }, 403, origin);
        }
        const payload = await verifyLaunchToken(body.launchToken || "", env.LAUNCH_SECRET, "", env);
        uid = payload.uid;
      }
      if (!isValidId(uid)) throw codedError("invalid-launch", "認証に失敗しました。");

      const accessToken = await getServiceAccountToken(env);
      const profile = await readProfile(env, accessToken, boardProjectId, uid);
      if (!profile) {
        return json({ ok: false, error: "no-contract", message: "GakuBoard のプロフィールが見つかりません。" }, 403, origin);
      }
      if (!(await isContracted(env, accessToken, boardProjectId, profile))) {
        return json({ ok: false, error: "no-contract", message: "GakuCode の契約が有効ではありません。" }, 403, origin);
      }

      if (await isRevoked(env, uid, profile.tenantId)) {
        return json({ ok: false, error: "no-contract", message: "GakuCode の契約が有効ではありません。" }, 403, origin);
      }
      if (!ALLOWED_ROLES.includes(profile.role)) {
        return json({ ok: false, error: "no-contract", message: "利用できる所属情報を確認できませんでした。" }, 403, origin);
      }
      const customClaims = fitCustomClaims({
        tenantId: profile.tenantId,
        schoolId: profile.schoolId,
        classIds: profile.classIds,
        classNames: await readClassNames(env, accessToken, boardProjectId, profile),
        role: profile.role,
        gakucodeContract: true,
        email: cleanEmail(claims.email) || cleanEmail(profile.email),
        name: cleanName(profile.displayName) || cleanName(claims.name)
      });
      const customToken = await mintCustomToken(env, uid, customClaims);
      return json({ ok: true, customToken, claims: customClaims }, 200, origin);
    } catch (err) {
      const status = err && err.code === "invalid-token" ? 401
        : err && (err.code === "invalid-launch" || err.code === "invalid-profile") ? 403 : 500;
      var safe = status === 500
        ? "認証サーバーでエラーが発生しました。時間をおいて再度お試しください。"
        : status === 401 ? "認証に失敗しました。GakuBoard から開き直してください。"
        : "認証に失敗しました。GakuBoard から開き直してください。";
      return json(
        { ok: false, error: status === 500 ? "server-error" : ((err && err.code) || "error"), message: safe },
        status, origin
      );
    }
  }
};

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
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

async function verifyIdToken(idToken, projectId) {
  const parts = String(idToken).split(".");
  if (parts.length !== 3) throw codedError("invalid-token", "invalid");
  let header, claims;
  try {
    header = JSON.parse(base64UrlDecodeText(parts[0]));
    claims = JSON.parse(base64UrlDecodeText(parts[1]));
  } catch (e) { throw codedError("invalid-token", "invalid"); }
  if (!header || typeof header !== "object" || !claims || typeof claims !== "object"
    || header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    throw codedError("invalid-token", "invalid");
  }

  const jwk = await getJwk(header.kid);
  const key = await crypto.subtle.importKey(
    "jwk", jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false, ["verify"]
  );
  let signature;
  try { signature = base64UrlDecodeBytes(parts[2]); }
  catch (e) { throw codedError("invalid-token", "invalid"); }
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key,
    signature,
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!valid) throw codedError("invalid-token", "invalid");
  if (claims.aud !== projectId) throw codedError("invalid-token", "invalid");
  if (claims.iss !== "https://securetoken.google.com/" + projectId) {
    throw codedError("invalid-token", "invalid");
  }
  if (!isValidId(claims.sub)) throw codedError("invalid-token", "invalid");
  if (typeof claims.exp !== "number" || !Number.isFinite(claims.exp)
    || claims.exp * 1000 < Date.now()) throw codedError("invalid-token", "invalid");
  return claims;
}

export async function getJwk(kid) {
  const now = Date.now();
  const cached = jwksCache && jwksCache.keys.find((k) => k.kid === kid);
  if (cached && now - jwksCache.fetchedAt <= 3600 * 1000) return cached;
  if (jwksCache && now - jwksFetchedAt < 60 * 1000) {
    throw codedError("invalid-token", "invalid");
  }
  const res = await fetchWithTimeout(JWKS_URL);
  if (!res.ok) throw codedError("jwks-error", "unavailable");
  const data = await res.json();
  jwksFetchedAt = Date.now();
  jwksCache = { keys: Array.isArray(data.keys) ? data.keys : [], fetchedAt: jwksFetchedAt };
  const jwk = jwksCache.keys.find((k) => k.kid === kid);
  if (jwk) return jwk;
  throw codedError("invalid-token", "invalid");
}

async function verifyLaunchToken(token, secret, uid, env) {
  const parts = String(token).split(".");
  if (parts.length !== 2) throw codedError("invalid-launch", "invalid");
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
  );
  let signature;
  try { signature = base64UrlDecodeBytes(parts[1]); }
  catch (e) { throw codedError("invalid-launch", "invalid"); }
  const valid = await crypto.subtle.verify(
    "HMAC", key, signature, new TextEncoder().encode(parts[0])
  );
  if (!valid) throw codedError("invalid-launch", "invalid");
  let payload;
  try { payload = JSON.parse(base64UrlDecodeText(parts[0])); }
  catch (e) { throw codedError("invalid-launch", "invalid"); }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw codedError("invalid-launch", "invalid");
  }
  if (!isValidId(payload.uid)) throw codedError("invalid-launch", "invalid");
  if (uid && payload.uid !== uid) throw codedError("invalid-launch", "invalid");
  if (typeof payload.exp !== "number" || !Number.isInteger(payload.exp)) {
    throw codedError("invalid-launch", "invalid");
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp <= nowSec || payload.exp > nowSec + 10 * 60) {
    throw codedError("invalid-launch", "invalid");
  }
  if (typeof payload.jti !== "string" || !/^[A-Za-z0-9._:-]{1,128}$/.test(payload.jti)) {
    throw codedError("invalid-launch", "invalid");
  }
  if (!env || !env.LAUNCH_GUARD) throw codedError("invalid-launch", "invalid");
  const guard = env.LAUNCH_GUARD.get(env.LAUNCH_GUARD.idFromName(payload.jti));
  const consumed = await guard.fetch("https://launch-guard/consume", { method: "POST" });
  if (!consumed.ok) throw codedError("invalid-launch", "invalid");
  return payload;
}

export async function isRevoked(env, uid, tenantId) {
  if (!env || !env.SESSION_REVOKE_KV) return true;
  if (uid && await env.SESSION_REVOKE_KV.get("revoke:uid:" + uid)) return true;
  if (tenantId && await env.SESSION_REVOKE_KV.get("revoke:tenant:" + tenantId)) return true;
  return false;
}

function isValidId(v) {
  return typeof v === "string" && ID_PATTERN.test(v) && !v.includes("..");
}
function cleanEmail(v) {
  return typeof v === "string" && v.length <= 254 && !v.startsWith("enc:")
    && /^[^\s@]+@[^\s@]+$/.test(v) ? v : "";
}
function cleanName(v) {
  return typeof v === "string" && v.length <= 100 && !v.startsWith("enc:") ? v : "";
}
export function fitCustomClaims(claims) {
  const out = { ...claims, classNames: { ...(claims.classNames || {}) } };
  const size = () => new TextEncoder().encode(JSON.stringify(out)).length;
  if (size() <= MAX_CLAIMS_BYTES) return out;
  for (const id of Object.keys(out.classNames)) {
    out.classNames[id] = String(out.classNames[id]).slice(0, 30);
  }
  const ids = Array.isArray(out.classIds) ? out.classIds : Object.keys(out.classNames);
  for (let i = ids.length - 1; i >= 0 && size() > MAX_CLAIMS_BYTES; i--) {
    delete out.classNames[ids[i]];
  }
  for (const id of Object.keys(out.classNames)) {
    if (size() <= MAX_CLAIMS_BYTES) break;
    delete out.classNames[id];
  }
  if (!Object.keys(out.classNames).length) delete out.classNames;
  if (size() > MAX_CLAIMS_BYTES && out.name) out.name = String(out.name).slice(0, 30);
  if (size() > MAX_CLAIMS_BYTES) delete out.name;
  if (size() > MAX_CLAIMS_BYTES) throw codedError("invalid-profile", "invalid");
  return out;
}

async function readProfile(env, accessToken, projectId, uid) {
  const collection = env.PROFILE_COLLECTION || "users";
  const doc = await firestoreGet(accessToken, projectId, collection + "/" + uid);
  if (!doc) return null;
  const f = doc.fields || {};
  const profile = {
    tenantId: fieldString(f, env.FIELD_TENANT_ID || "tenantId"),
    schoolId: fieldString(f, env.FIELD_SCHOOL_ID || "schoolId"),
    classIds: fieldStringArray(f, env.FIELD_CLASS_IDS || "classIds"),
    role: fieldString(f, env.FIELD_ROLE || "role"),
    displayName: fieldString(f, env.FIELD_DISPLAY_NAME || "displayName"),
    email: fieldString(f, env.FIELD_EMAIL || "email")
  };
  if (profile.tenantId === null || profile.schoolId === null || profile.classIds === null
    || profile.role === null || profile.displayName === null || profile.email === null
    || (profile.tenantId && !isValidId(profile.tenantId))
    || (profile.schoolId && !isValidId(profile.schoolId))
    || profile.classIds.length > MAX_CLASS_IDS
    || profile.classIds.some((id) => !isValidId(id))) {
    throw codedError("invalid-profile", "invalid");
  }
  return profile;
}

async function readClassNames(env, accessToken, projectId, profile) {
  const names = {};
  await Promise.all(profile.classIds.map(async (id) => {
    try {
      const doc = await firestoreGet(accessToken, projectId,
        (env.CLASS_COLLECTION || "classes") + "/" + id);
      if (!doc) return;
      const f = doc.fields || {};
      if (fieldString(f, "schoolId") !== profile.schoolId
        || fieldString(f, "tenantId") !== profile.tenantId) return;
      const name = cleanName(fieldString(f, "name") || "");
      if (name) names[id] = name.slice(0, 100);
    } catch (e) {}
  }));
  return names;
}

export async function isContracted(env, accessToken, projectId, profile) {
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
  if (fieldString(school.fields || {}, env.FIELD_SCHOOL_TENANT_ID || "tenantId") !== profile.tenantId) return false;
  return true;
}

async function firestoreGet(accessToken, projectId, path) {
  const res = await fetchWithTimeout(
    "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId) +
      "/databases/(default)/documents/" +
      path.split("/").map(encodeURIComponent).join("/"),
    { headers: { Authorization: "Bearer " + accessToken } }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    console.error("firestore get failed", res.status, path.split("/")[0]);
    throw codedError("firestore-error", "unavailable");
  }
  return res.json();
}

function fieldString(fields, name) {
  const v = fields[name];
  if (v === undefined) return "";
  return typeof v.stringValue === "string" ? v.stringValue : null;
}
function fieldBool(fields, name) {
  const v = fields[name];
  return !!(v && v.booleanValue === true);
}
function fieldStringArray(fields, name) {
  const v = fields[name];
  if (v === undefined) return [];
  if (!v.arrayValue || !Array.isArray(v.arrayValue.values)) return null;
  if (v.arrayValue.values.length > 50) return null;
  const out = [];
  let totalLength = 0;
  for (const x of v.arrayValue.values) {
    if (!x || typeof x.stringValue !== "string"
      || x.stringValue.length === 0 || x.stringValue.length > 100
      || !x.stringValue.trim()) return null;
    totalLength += x.stringValue.length;
    if (totalLength > 1000) return null;
    if (!out.includes(x.stringValue)) out.push(x.stringValue);
  }
  return out;
}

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
  const res = await fetchWithTimeout("https://oauth2.googleapis.com/token", {
    method: "post",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt
    })
  });
  if (!res.ok) throw codedError("sa-error", "unavailable");
  const data = await res.json();
  saTokenCache = { token: data.access_token, expiresAt: now + (data.expires_in || 3600) * 1000 };
  return data.access_token;
}

async function getCodeServiceAccountToken(env) {
  const nowMs = Date.now();
  if (codeSaTokenCache && codeSaTokenCache.expiresAt > nowMs + 60 * 1000) return codeSaTokenCache.token;
  const email = requireEnv(env, "GAKUCODE_SA_EMAIL");
  const privateKey = requireEnv(env, "GAKUCODE_SA_PRIVATE_KEY");
  const iat = Math.floor(Date.now() / 1000);
  const jwt = await signJwt(privateKey, {
    iss: email, sub: email,
    aud: "https://oauth2.googleapis.com/token",
    iat, exp: iat + 3600,
    scope: "https://www.googleapis.com/auth/datastore"
  });
  const res = await fetchWithTimeout("https://oauth2.googleapis.com/token", {
    method: "post",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt
    })
  });
  if (!res.ok) throw codedError("sa-error", "unavailable");
  const data = await res.json();
  codeSaTokenCache = { token: data.access_token, expiresAt: nowMs + (data.expires_in || 3600) * 1000 };
  return data.access_token;
}

function fsValue(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(fsValue) } };
  return { stringValue: String(v) };
}
async function fsWrite(env, accessToken, path, record, createOnly) {
  const projectId = requireEnv(env, "GAKUCODE_PROJECT_ID");
  const fields = {};
  for (const [k, v] of Object.entries(record)) fields[k] = fsValue(v);
  const mask = Object.keys(record).map((k) => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
  const res = await fetchWithTimeout(
    "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId) +
      "/databases/(default)/documents/" + path.split("/").map(encodeURIComponent).join("/") + "?" + mask +
      (createOnly ? "&currentDocument.exists=false" : ""),
    { method: "PATCH", headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({ fields }) }
  );
  if (!res.ok) {
    if (createOnly && (res.status === 409 || res.status === 400)) {
      throw codedError("already-exists", "already-exists");
    }
    console.error("firestore write failed", res.status, path.split("/")[0]);
    throw codedError("firestore-error", "unavailable");
  }
}
async function fsGetCode(env, accessToken, path) {
  return firestoreGet(accessToken, requireEnv(env, "GAKUCODE_PROJECT_ID"), path);
}
async function fsQueryCode(env, accessToken, collection, field, value, limit, startAfterName) {
  const projectId = requireEnv(env, "GAKUCODE_PROJECT_ID");
  const structuredQuery = {
    from: [{ collectionId: collection }],
    where: { fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: fsValue(value) } },
    orderBy: [{ field: { fieldPath: "__name__" }, direction: "ASCENDING" }],
    limit: limit || 200
  };
  if (startAfterName) {
    structuredQuery.startAt = { values: [{ referenceValue: startAfterName }], before: false };
  }
  const res = await fetchWithTimeout(
    "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId) +
      "/databases/(default)/documents:runQuery",
    { method: "POST", headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery }) }
  );
  if (!res.ok) throw codedError("firestore-error", "unavailable");
  const rows = await res.json();
  return rows.filter((r) => r.document).map((r) => r.document);
}
export async function fsQueryAllCode(env, accessToken, collection, field, value, pageSize, maxDocs) {
  const docs = [];
  let startAfterName = "";
  while (docs.length < maxDocs) {
    const requested = Math.min(pageSize, maxDocs - docs.length);
    const page = await fsQueryCode(env, accessToken, collection, field, value,
      requested, startAfterName);
    docs.push(...page);
    if (page.length < requested) break;
    const lastName = page.length ? page[page.length - 1].name : "";
    if (!lastName || lastName === startAfterName) break;
    startAfterName = lastName;
    if (docs.length >= maxDocs) {
      const extra = await fsQueryCode(env, accessToken, collection, field, value, 1, startAfterName);
      return { docs, truncated: extra.length > 0 };
    }
  }
  return { docs, truncated: false };
}
async function fsDeleteCode(env, accessToken, name) {
  const res = await fetchWithTimeout("https://firestore.googleapis.com/v1/" + name,
    { method: "DELETE", headers: { Authorization: "Bearer " + accessToken } });
  if (!res.ok && res.status !== 404) throw codedError("firestore-error", "unavailable");
}
function stripComments(code, course) {
  let out = "", i = 0;
  while (i < code.length) {
    const ch = code[i], next = code[i + 1] || "";
    if (course === "web" && ch === "<" && code.startsWith("!--", i + 1)) {
      const end = code.indexOf("-->", i + 4);
      i = end === -1 ? code.length : end + 3; continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch; out += ch; i += 1;
      while (i < code.length) {
        out += code[i];
        if (code[i] === "\\") { if (i + 1 < code.length) { out += code[i + 1]; i += 2; continue; } }
        if (code[i] === quote) { i += 1; break; }
        if (code[i] === "\n" && quote !== "`") { i += 1; break; }
        i += 1;
      }
      continue;
    }
    if (course === "python" && ch === "#") {
      while (i < code.length && code[i] !== "\n") i += 1;
      continue;
    }
    if (course === "web" && ch === "/" && next === "/") {
      while (i < code.length && code[i] !== "\n") i += 1;
      continue;
    }
    if (course === "web" && ch === "/" && next === "*") {
      const endBlock = code.indexOf("*/", i + 2);
      i = endBlock === -1 ? code.length : endBlock + 2;
      continue;
    }
    out += ch; i += 1;
  }
  return out;
}

var CODE_IN_STRING_WEB = /<\/?[a-zA-Z][^>]*>|\{[^}]*:[^}]*\}|=>|\b\w+\.\w+\s*\(|(^|\s)(let|const|var|function|for|while|return)\b[^\n]*[(:=]/;
var CODE_IN_STRING_PY = /<\/?[a-zA-Z][^>]*>|\{\s*\w+\s*\(|=>|\b\w+\.\w+\s*\(|(^|\s)(for|while|if|return|print|def|class|import)\b[^\n]*[(:=]|^\s*[A-Za-z_]\w*\s*(\[[^\]]*\])?\s*=[^=]/;
function judgeDecodeEscapes(s) {
  return s.replace(/\\(x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|[0-7]{1,3}|[\s\S])/g, function (m, e) {
    if (e.charAt(0) === "x") return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e.charAt(0) === "u") {
      var cp = e.charAt(1) === "{" ? parseInt(e.slice(2, -1), 16) : parseInt(e.slice(1), 16);
      try { return String.fromCodePoint(cp); } catch (err) { return ""; }
    }
    if (/^[0-7]+$/.test(e)) return String.fromCharCode(parseInt(e, 8));
    var map = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", "0": "\0" };
    return Object.prototype.hasOwnProperty.call(map, e) ? map[e] : e;
  });
}
function judgeSuspicious(content, course) {
  if (content.indexOf("ヒント") !== -1) return true;
  var textOnly = content.replace(/<\/?[a-zA-Z][^>]*>/g, "");
  if (content.indexOf("<") !== -1 && textOnly.replace(/\s+/g, "") === "") return false;
  if ((course === "web" ? CODE_IN_STRING_WEB : CODE_IN_STRING_PY).test(content)) return true;
  return content.length > 40 && /[<>{};=()]/.test(content);
}
function judgeStringLiterals(src, course) {
  var lits = [], i = 0;
  while (i < src.length) {
    var ch = src.charAt(i);
    if (ch === '"' || ch === "'" || ch === "`") {
      var triple = course !== "web" && src.slice(i, i + 3) === ch + ch + ch;
      var close = triple ? ch + ch + ch : ch;
      var j = i + close.length, content = "";
      while (j < src.length) {
        if (src.charAt(j) === "\\") { content += src.slice(j, j + 2); j += 2; continue; }
        if (src.slice(j, j + close.length) === close) break;
        if (!triple && src.charAt(j) === "\n" && ch !== "`") break;
        content += src.charAt(j); j += 1;
      }
      var closed = src.slice(j, j + close.length) === close;
      lits.push({ start: i, end: closed ? j + close.length : j, quote: close,
        content: content, decoded: judgeDecodeEscapes(content), blank: false });
      i = closed ? j + close.length : j;
      continue;
    }
    i += 1;
  }
  return lits;
}
function judgeBlankSuspiciousStrings(src, course) {
  var lits = judgeStringLiterals(src, course);
  var spans = [];
  lits.forEach(function (lit) {
    if (judgeSuspicious(lit.decoded, course)) lit.blank = true;
  });
  function flushChain(chain) {
    if (chain.length < 2) return;
    var joined = chain.map(function (lit) { return lit.decoded; }).join("");
    if (judgeSuspicious(joined, course)) {
      chain.forEach(function (lit) { lit.blank = true; });
    }
  }
  var chain = [];
  lits.forEach(function (lit, idx) {
    if (idx === 0) { chain = [lit]; return; }
    var between = src.slice(lits[idx - 1].end, lit.start);
    var linked = /^\s*\+\s*$/.test(between)
      || (course !== "web" && /^\s+$/.test(between));
    if (linked) chain.push(lit);
    else { flushChain(chain); chain = [lit]; }
  });
  flushChain(chain);
  function litAtOrAfter(pos) {
    for (var k = 0; k < lits.length; k++) if (lits[k].start >= pos) return k;
    return -1;
  }
  function chainFrom(idx) {
    var group = [lits[idx]];
    while (idx + 1 < lits.length
      && /^\s*\+\s*$/.test(src.slice(lits[idx].end, lits[idx + 1].start))) {
      idx += 1; group.push(lits[idx]);
    }
    return group;
  }
  var m;
  var joinRe = /\.\s*join\s*\(\s*/g;
  while ((m = joinRe.exec(src)) !== null) {
    var before = src.slice(0, m.index).replace(/\s+$/, "");
    var sepIdx = litAtOrAfter(m.index + m[0].length);
    var sep = sepIdx >= 0 && lits[sepIdx].start <= m.index + m[0].length + 2
      ? lits[sepIdx].decoded : "";
    if (before.charAt(before.length - 1) === "]") {
      var open = before.lastIndexOf("[");
      if (open === -1) continue;
      var parts = lits.filter(function (lit) {
        return lit.start > open && lit.end <= m.index;
      });
      if (parts.length > 1 && judgeSuspicious(
        parts.map(function (lit) { return lit.decoded; }).join(sep), course)) {
        parts.forEach(function (lit) { lit.blank = true; });
      }
    } else if (course !== "web") {
      var rest = src.slice(m.index + m[0].length);
      var bracket = /^\s*[\[(]/.exec(rest);
      if (!bracket) continue;
      var startPos = m.index + m[0].length + bracket[0].length;
      var depth = 1, p = startPos;
      while (p < src.length && depth > 0) {
        if (src.charAt(p) === "[" || src.charAt(p) === "(") depth += 1;
        if (src.charAt(p) === "]" || src.charAt(p) === ")") depth -= 1;
        p += 1;
      }
      var inner = lits.filter(function (lit) {
        return lit.start >= startPos && lit.end < p;
      });
      var sepLit = null;
      lits.forEach(function (lit) { if (lit.end <= m.index) sepLit = lit; });
      var pySep = sepLit && /^\s*$/.test(src.slice(sepLit.end, m.index))
        ? sepLit.decoded : "";
      if (inner.length > 1 && judgeSuspicious(
        inner.map(function (lit) { return lit.decoded; }).join(pySep), course)) {
        inner.forEach(function (lit) { lit.blank = true; });
      }
    }
  }
  var encRe = /\b(atob|decodeURIComponent|unescape)\s*\(\s*/g;
  while ((m = encRe.exec(src)) !== null) {
    var argIdx = litAtOrAfter(m.index + m[0].length);
    if (argIdx < 0 || lits[argIdx].start > m.index + m[0].length + 2) continue;
    var group = chainFrom(argIdx);
    var raw = group.map(function (lit) { return lit.decoded; }).join("");
    var decoded = null;
    try {
      if (m[1] === "atob" && typeof atob === "function") {
        var bin = atob(raw.replace(/\s+/g, ""));
        try {
          decoded = decodeURIComponent(bin.split("").map(function (c) {
            return "%" + ("0" + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(""));
        } catch (e1) { decoded = bin; }
      } else if (m[1] === "decodeURIComponent") {
        decoded = decodeURIComponent(raw);
      } else {
        decoded = decodeURIComponent(raw.replace(/%u([0-9a-fA-F]{4})/g, function (mm, hex) {
          return encodeURIComponent(String.fromCharCode(parseInt(hex, 16)));
        }));
      }
    } catch (e2) { decoded = null; }
    if (decoded !== null && judgeSuspicious(decoded, course)) {
      group.forEach(function (lit) { lit.blank = true; });
    }
  }
  function numsToString(nums) {
    return nums.map(function (n) {
      try { return String.fromCodePoint(n); } catch (e) { return ""; }
    }).join("");
  }
  function parseNums(text) {
    return (text.match(/0x[0-9a-fA-F]+|\d+/g) || []).map(function (t) {
      return parseInt(t, t.slice(0, 2) === "0x" ? 16 : 10);
    });
  }
  var fccRe = /String\s*\.\s*fromCharCode\s*\(([^()]*)\)/g;
  while ((m = fccRe.exec(src)) !== null) {
    if (/^[\d\s,xa-fA-F]+$/.test(m[1])
      && judgeSuspicious(numsToString(parseNums(m[1])), course)) {
      spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
    }
  }
  if (course !== "web") {
    var chrRe = /(?:chr\s*\(\s*(?:0x[0-9a-fA-F]+|\d+)\s*\)\s*\+\s*)+chr\s*\(\s*(?:0x[0-9a-fA-F]+|\d+)\s*\)/g;
    while ((m = chrRe.exec(src)) !== null) {
      if (judgeSuspicious(numsToString(parseNums(m[0])), course)) {
        spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
      }
    }
    var mapChrRe = /join\s*\(\s*map\s*\(\s*chr\s*,\s*\[([\d\s,]+)\]\s*\)\s*\)/g;
    while ((m = mapChrRe.exec(src)) !== null) {
      if (judgeSuspicious(numsToString(parseNums(m[1])), course)) {
        spans.push({ start: m.index, end: m.index + m[0].length, text: 'join([])' });
      }
    }
    var bytesRe = /bytes\s*\(\s*\[([\d\s,]+)\]\s*\)(?:\s*\.\s*decode\s*\(\s*\))?/g;
    while ((m = bytesRe.exec(src)) !== null) {
      var bytes = parseNums(m[1]), text = null;
      try {
        text = decodeURIComponent(bytes.map(function (b) {
          return "%" + ("0" + b.toString(16)).slice(-2);
        }).join(""));
      } catch (e3) { text = numsToString(bytes); }
      if (judgeSuspicious(text, course)) {
        spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
      }
    }
  }
  // 変数を経由した組み立て: 定数として追跡できる文字列の代入・連結を
  // 順に評価し、結合結果がコード片なら寄与した文字列リテラルを除去する。
  var masked = src;
  for (var mi = lits.length - 1; mi >= 0; mi--) {
    masked = masked.slice(0, lits[mi].start) + "\u0001" + mi + "\u0002"
      + masked.slice(lits[mi].end);
  }
  var env = Object.create(null);
  var evaluatedRanges = [];
  function mergeLits(a, b) {
    var seen = {}, out = [];
    (a || []).concat(b || []).forEach(function (idx) {
      if (!seen[idx]) { seen[idx] = true; out.push(idx); }
    });
    return out;
  }
  function blankValue(v) {
    if (v && v.kind === "str" && v.lits.length
      && (v.lits.length > 1 || v.assembled)
      && judgeSuspicious(v.value, course)) {
      v.lits.forEach(function (idx) { lits[idx].blank = true; });
    }
  }
  function blankJoined(items) {
    if (!items || items.length < 2) return;
    var all = [], value = "";
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (!it || (it.kind !== "str" && it.kind !== "num")) return;
      value += it.kind === "num" ? String(it.value) : it.value;
      all = mergeLits(all, it.lits);
      if (value.length > 20000) value = value.slice(0, 20000);
    }
    if (all.length > 1 && judgeSuspicious(value, course)) {
      all.forEach(function (idx) { lits[idx].blank = true; });
    }
  }
  function strValue(value, litIdxs, assembled) {
    return { kind: "str", value: String(value).slice(0, 20000),
      lits: litIdxs || [], assembled: !!assembled };
  }
  function litValue(idx, isFString) {
    var lit = lits[idx];
    var value = lit.decoded, used = [idx], assembled = false, unknown = false;
    function substitute(name) {
      var v = env[name];
      if (v && (v.kind === "str" || v.kind === "num")) {
        used = mergeLits(used, v.lits); assembled = true;
        return v.kind === "num" ? String(v.value) : v.value;
      }
      unknown = true; return "";
    }
    if (lit.quote === "`") {
      value = value.replace(/\$\{\s*([A-Za-z_$][\w$]*)\s*\}/g,
        function (mm, name) { return substitute(name); });
      if (value.indexOf("${") !== -1) unknown = true;
    } else if (isFString) {
      value = value.replace(/\{\{|\}\}|\{\s*([A-Za-z_$][\w$]*)(?:![rsa])?(?::[^}]*)?\}/g,
        function (mm, name) {
          if (mm === "{{") return "{";
          if (mm === "}}") return "}";
          return substitute(name);
        });
    }
    return unknown ? null : strValue(value, used, assembled);
  }
  function pWs(p) {
    while (p.pos < p.s.length && /\s/.test(p.s.charAt(p.pos))) p.pos += 1;
  }
  var parseDepth = 0;
  function parseExpr(p) {
    if (parseDepth > 80) { p.pos += 1; return null; }
    parseDepth += 1;
    var v = parseConcat(p);
    pWs(p);
    if (p.s.charAt(p.pos) === "?" && p.s.charAt(p.pos + 1) !== "."
      && p.s.charAt(p.pos + 1) !== "?") {
      p.pos += 1;
      var a = parseExpr(p);
      pWs(p);
      if (p.s.charAt(p.pos) === ":") p.pos += 1;
      var b = parseExpr(p);
      blankValue(a); blankValue(b);
      v = null;
    }
    parseDepth -= 1;
    return v;
  }
  function parseConcat(p) {
    var seg = null, first = null, terms = 0;
    while (true) {
      var before = p.pos;
      var term = parseTerm(p);
      if (p.pos === before) break;
      terms += 1;
      if (terms === 1) first = term;
      if (term && (term.kind === "str" || term.kind === "num")) {
        var tv = term.kind === "num" ? String(term.value) : term.value;
        if (seg === null) {
          seg = strValue(tv, term.lits.slice(), term.assembled);
        } else {
          seg = strValue(seg.value + tv, mergeLits(seg.lits, term.lits), true);
        }
      } else {
        blankValue(seg); seg = null;
        if (term && term.kind === "arr") blankJoined(term.items);
        if (term && term.kind === "obj") {
          blankJoined(Object.keys(term.props).map(function (k) {
            return term.props[k];
          }));
        }
      }
      pWs(p);
      var ch = p.s.charAt(p.pos), next = p.s.charAt(p.pos + 1);
      if (ch === "+" && next !== "+" && next !== "=") { p.pos += 1; continue; }
      if (ch === "%" && seg && course !== "web") {
        var savePct = p.pos; p.pos += 1;
        var rhsPct = parseTerm(p);
        var vals = rhsPct && rhsPct.kind === "arr" ? rhsPct.items
          : rhsPct ? [rhsPct] : null;
        if (vals && vals.every(function (x) {
          return x && (x.kind === "str" || x.kind === "num");
        })) {
          var vi = 0, usedPct = seg.lits.slice();
          var formatted = seg.value.replace(/%[sdif]/g, function () {
            var x = vals[vi++]; if (!x) return "";
            usedPct = mergeLits(usedPct, x.lits);
            return x.kind === "num" ? String(x.value) : x.value;
          });
          seg = strValue(formatted, usedPct, true);
          continue;
        }
        p.pos = savePct; break;
      }
      if (ch === "*" && seg && course !== "web") {
        var saveMul = p.pos; p.pos += 1;
        var rhsMul = parseTerm(p);
        if (rhsMul && rhsMul.kind === "num" && rhsMul.value >= 0) {
          var rep = "";
          while (rep.length < 20000 && rep.length < seg.value.length * rhsMul.value) {
            rep += seg.value;
            if (!seg.value) break;
          }
          seg = strValue(rep.slice(0, seg.value.length * rhsMul.value),
            seg.lits, true);
          continue;
        }
        p.pos = saveMul; break;
      }
      break;
    }
    blankValue(seg);
    return terms === 1 ? first : seg;
  }
  function parseArgs(p) {
    var args = [];
    pWs(p);
    if (p.s.charAt(p.pos) !== "(") return args;
    p.pos += 1;
    while (p.pos < p.s.length) {
      pWs(p);
      if (p.s.charAt(p.pos) === ")") { p.pos += 1; break; }
      if (p.s.slice(p.pos, p.pos + 3) === "...") p.pos += 3;
      var kw = /^[A-Za-z_$][\w$]*\s*=(?![=>])/.exec(p.s.slice(p.pos));
      if (kw && course !== "web") p.pos += kw[0].length;
      var beforeArg = p.pos;
      var arg = parseExpr(p);
      if (p.pos === beforeArg) p.pos += 1;
      if (arg && arg.kind === "arr" && kw === null
        && p.s.slice(beforeArg, beforeArg + 3) === "...") {
        args = args.concat(arg.items);
      } else args.push(arg);
      pWs(p);
      if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
      if (p.s.charAt(p.pos) === ")") { p.pos += 1; break; }
      break;
    }
    return args;
  }
  function decodeCall(name, args) {
    var arg = args[0];
    if (name === "chr" && arg && arg.kind === "num") {
      try { return strValue(String.fromCodePoint(arg.value), [], true); }
      catch (e) { return null; }
    }
    if (name === "bytes" && arg && arg.kind === "arr") {
      var nums = [];
      for (var k = 0; k < arg.items.length; k++) {
        if (!arg.items[k] || arg.items[k].kind !== "num") return null;
        nums.push(arg.items[k].value);
      }
      return { kind: "bytes", nums: nums, lits: [] };
    }
    if ((name === "str" || name === "String") && arg
      && (arg.kind === "str" || arg.kind === "num")) {
      return strValue(arg.kind === "num" ? String(arg.value) : arg.value,
        arg.lits, arg.assembled);
    }
    if (!arg || arg.kind !== "str") return null;
    var decoded = null;
    try {
      if (name === "atob" && typeof atob === "function") {
        var bin = atob(arg.value.replace(/\s+/g, ""));
        try {
          decoded = decodeURIComponent(bin.split("").map(function (c) {
            return "%" + ("0" + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(""));
        } catch (e1) { decoded = bin; }
      } else if (name === "decodeURIComponent") {
        decoded = decodeURIComponent(arg.value);
      } else if (name === "unescape") {
        decoded = decodeURIComponent(arg.value.replace(/%u([0-9a-fA-F]{4})/g,
          function (mm, hex) {
            return encodeURIComponent(String.fromCharCode(parseInt(hex, 16)));
          }));
      }
    } catch (e2) { decoded = null; }
    return decoded === null ? null : strValue(decoded, arg.lits, true);
  }
  function parseTerm(p) {
    var v = parsePrimary(p);
    while (true) {
      pWs(p);
      var ch = p.s.charAt(p.pos);
      if (ch === ".") {
        var propM = /^\.\s*([A-Za-z_$][\w$]*)/.exec(p.s.slice(p.pos));
        if (!propM) break;
        var prop = propM[1];
        p.pos += propM[0].length;
        pWs(p);
        if (p.s.charAt(p.pos) === "(") {
          var args = parseArgs(p);
          v = applyMethod(v, prop, args);
        } else if (prop === "length" && v
          && (v.kind === "str" || v.kind === "arr")) {
          v = { kind: "num",
            value: v.kind === "str" ? v.value.length : v.items.length, lits: [] };
        } else if (v && v.kind === "obj"
          && Object.prototype.hasOwnProperty.call(v.props, prop)) {
          v = v.props[prop];
        } else if (p.s.charAt(p.pos) === "\u0001") {
          v = parsePrimary(p);
        } else v = null;
        continue;
      }
      if (ch === "[") {
        p.pos += 1;
        var index = parseExpr(p);
        pWs(p);
        if (p.s.charAt(p.pos) === ":") {
          while (p.pos < p.s.length && p.s.charAt(p.pos) !== "]") p.pos += 1;
          v = null;
        } else if (v && v.kind === "arr" && index && index.kind === "num") {
          v = v.items[index.value] || null;
        } else if (v && v.kind === "obj" && index && index.kind === "str") {
          v = v.props[index.value] || null;
        } else if (v && v.kind === "str" && index && index.kind === "num") {
          v = strValue(v.value.charAt(index.value), v.lits, true);
        } else v = null;
        pWs(p);
        if (p.s.charAt(p.pos) === "]") p.pos += 1;
        continue;
      }
      if (ch === "(") {
        var callArgs = parseArgs(p);
        if (v && v.name) {
          var decoded = decodeCall(v.name, callArgs);
          if (decoded) { v = decoded; continue; }
        }
        blankJoined(callArgs);
        v = null;
        continue;
      }
      if (ch === "\u0001" && v && v.name) { v = parsePrimary(p); continue; }
      break;
    }
    return v;
  }
  function applyMethod(v, prop, args) {
    var a0 = args[0];
    if (prop === "join") {
      var items = null, sep = null;
      if (v && v.kind === "arr") {
        items = v.items;
        sep = a0 && a0.kind === "str" ? a0
          : a0 === undefined ? strValue(",", [], false) : null;
      } else if (v && v.kind === "str" && a0 && a0.kind === "arr") {
        items = a0.items; sep = v;
      }
      if (items && sep && items.every(function (x) {
        return x && (x.kind === "str" || x.kind === "num");
      })) {
        var used = sep.lits.slice();
        var joined = items.map(function (x) {
          used = mergeLits(used, x.lits);
          return x.kind === "num" ? String(x.value) : x.value;
        }).join(sep.value);
        var out = strValue(joined, used, true);
        blankValue(out);
        return out;
      }
      return null;
    }
    if (prop === "concat" && v && v.kind === "str"
      && args.every(function (x) { return x && x.kind === "str"; })) {
      var usedC = v.lits.slice(), valueC = v.value;
      args.forEach(function (x) {
        valueC += x.value; usedC = mergeLits(usedC, x.lits);
      });
      var outC = strValue(valueC, usedC, true);
      blankValue(outC);
      return outC;
    }
    if ((prop === "slice" || prop === "substring" || prop === "substr")
      && v && v.kind === "str" && a0 && a0.kind === "num") {
      var end = args[1] && args[1].kind === "num" ? args[1].value : undefined;
      var sliced = prop === "substr"
        ? v.value.substr(a0.value, end) : v.value.slice(a0.value, end);
      return strValue(sliced, v.lits, true);
    }
    if (prop === "repeat" && v && v.kind === "str"
      && a0 && a0.kind === "num" && a0.value >= 0) {
      var rep = "";
      while (rep.length < 20000 && rep.length < v.value.length * a0.value) {
        rep += v.value;
        if (!v.value) break;
      }
      return strValue(rep.slice(0, v.value.length * a0.value), v.lits, true);
    }
    if ((prop === "replace" || prop === "replaceAll") && v && v.kind === "str"
      && a0 && a0.kind === "str" && args[1] && args[1].kind === "str") {
      var replaced = prop === "replaceAll"
        ? v.value.split(a0.value).join(args[1].value)
        : v.value.replace(a0.value, args[1].value);
      return strValue(replaced,
        mergeLits(v.lits, mergeLits(a0.lits, args[1].lits)), true);
    }
    if (prop === "format" && v && v.kind === "str") {
      var usedF = v.lits.slice(), okF = true;
      var formatted = v.value.replace(/\{(\d*)\}/g, function (mm, num) {
        var x = args[num === "" ? 0 : Number(num)];
        if (!x || (x.kind !== "str" && x.kind !== "num")) { okF = false; return ""; }
        usedF = mergeLits(usedF, x.lits);
        return x.kind === "num" ? String(x.value) : x.value;
      });
      if (!okF) return null;
      var outF = strValue(formatted, usedF, true);
      blankValue(outF);
      return outF;
    }
    if (prop === "decode" && v && v.kind === "bytes") {
      var text = null;
      try {
        text = decodeURIComponent(v.nums.map(function (b) {
          return "%" + ("0" + b.toString(16)).slice(-2);
        }).join(""));
      } catch (e) {
        text = v.nums.map(function (b) {
          try { return String.fromCodePoint(b); } catch (e2) { return ""; }
        }).join("");
      }
      return strValue(text, v.lits, true);
    }
    if (prop === "fromCharCode" && v && v.name === "String"
      && args.every(function (x) { return x && x.kind === "num"; })) {
      return strValue(args.map(function (x) {
        try { return String.fromCodePoint(x.value); } catch (e) { return ""; }
      }).join(""), [], true);
    }
    blankJoined(args);
    return null;
  }
  function parsePrimary(p) {
    pWs(p);
    var rest = p.s.slice(p.pos);
    var litM = /^\u0001(\d+)\u0002/.exec(rest);
    if (litM) {
      p.pos += litM[0].length;
      return litValue(Number(litM[1]), false);
    }
    if (rest.slice(0, 3) === "...") {
      p.pos += 3;
      return parseTerm(p);
    }
    var numM = /^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/.exec(rest);
    if (numM) {
      p.pos += numM[0].length;
      return { kind: "num", value: Number(numM[0]), lits: [] };
    }
    var idM = /^[A-Za-z_$][\w$]*/.exec(rest);
    if (idM) {
      var name = idM[0];
      var after = rest.slice(name.length);
      var prefixLit = /^\u0001(\d+)\u0002/.exec(after);
      if (prefixLit && /^[fFrRbB]+$/.test(name)) {
        p.pos += name.length + prefixLit[0].length;
        return litValue(Number(prefixLit[1]), /[fF]/.test(name));
      }
      p.pos += name.length;
      if (name === "true" || name === "false") return strValue(name, [], false);
      if (name === "null" || name === "None" || name === "undefined") return null;
      var known = Object.prototype.hasOwnProperty.call(env, name)
        ? env[name] : null;
      if (known && known.kind === "str") {
        return { kind: "str", value: known.value, lits: known.lits.slice(),
          assembled: known.assembled, name: name };
      }
      if (known) return { kind: known.kind, items: known.items,
        props: known.props, nums: known.nums, lits: known.lits, name: name };
      return { kind: "unknown", name: name, lits: [] };
    }
    var ch = rest.charAt(0);
    if (ch === "(") {
      p.pos += 1;
      var inner = parseExpr(p);
      pWs(p);
      if (p.s.charAt(p.pos) === ",") {
        var tuple = [inner];
        while (p.s.charAt(p.pos) === ",") {
          p.pos += 1; pWs(p);
          if (p.s.charAt(p.pos) === ")") break;
          tuple.push(parseExpr(p)); pWs(p);
        }
        if (p.s.charAt(p.pos) === ")") p.pos += 1;
        return { kind: "arr", items: tuple, lits: [] };
      }
      if (p.s.charAt(p.pos) === ")") p.pos += 1;
      return inner;
    }
    if (ch === "[") {
      p.pos += 1;
      var items = [];
      while (p.pos < p.s.length) {
        pWs(p);
        if (p.s.charAt(p.pos) === "]") { p.pos += 1; break; }
        var spread = p.s.slice(p.pos, p.pos + 3) === "...";
        var beforeItem = p.pos;
        var item = parseExpr(p);
        if (p.pos === beforeItem) p.pos += 1;
        if (spread && item && item.kind === "arr") items = items.concat(item.items);
        else items.push(item);
        pWs(p);
        if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
        if (p.s.charAt(p.pos) === "]") { p.pos += 1; break; }
        break;
      }
      blankJoined(items);
      return { kind: "arr", items: items, lits: [] };
    }
    if (ch === "{") {
      p.pos += 1;
      var props = {}, setItems = [], isSet = false;
      while (p.pos < p.s.length) {
        pWs(p);
        if (p.s.charAt(p.pos) === "}") { p.pos += 1; break; }
        if (p.s.slice(p.pos, p.pos + 3) === "...") {
          p.pos += 3;
          var spreadObj = parseExpr(p);
          if (spreadObj && spreadObj.kind === "obj") {
            Object.keys(spreadObj.props).forEach(function (k) {
              props[k] = spreadObj.props[k];
            });
          }
        } else {
          var keyM = /^(?:\u0001(\d+)\u0002|[A-Za-z_$][\w$]*|\d+)/.exec(p.s.slice(p.pos));
          var key = null;
          if (keyM) {
            key = keyM[1] !== undefined ? lits[Number(keyM[1])].decoded : keyM[0];
            p.pos += keyM[0].length;
          }
          pWs(p);
          if (p.s.charAt(p.pos) === ":") {
            p.pos += 1;
            props[key] = parseExpr(p);
          } else if (key !== null) {
            var shorthand = Object.prototype.hasOwnProperty.call(env, key)
              ? env[key] : null;
            if (shorthand) props[key] = shorthand;
            else { isSet = true; setItems.push(shorthand); }
          } else {
            var beforeEntry = p.pos;
            setItems.push(parseExpr(p));
            if (p.pos === beforeEntry) p.pos += 1;
            isSet = true;
          }
        }
        pWs(p);
        if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
        if (p.s.charAt(p.pos) === "}") { p.pos += 1; break; }
        break;
      }
      if (isSet && !Object.keys(props).length) {
        blankJoined(setItems);
        return { kind: "arr", items: setItems, lits: [] };
      }
      blankJoined(Object.keys(props).map(function (k) { return props[k]; }));
      return { kind: "obj", props: props, lits: [] };
    }
    if (ch === "-" || ch === "!") {
      p.pos += 1;
      var operand = parseTerm(p);
      if (ch === "-" && operand && operand.kind === "num") {
        return { kind: "num", value: -operand.value, lits: [] };
      }
      return null;
    }
    return null;
  }
  function inEvaluated(pos) {
    return evaluatedRanges.some(function (r) { return pos >= r[0] && pos < r[1]; });
  }
  function setEnv(name, value) {
    if (value && value.kind !== "unknown") env[name] = value;
    else delete env[name];
  }
  var events = [], em;
  var specialRe = /(?:\b(?:let|var|const)\s+)?(\[[^\]]*\]|\{[^}]*\}|[A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)+)\s*=(?![=>])/g;
  while ((em = specialRe.exec(masked)) !== null) {
    if (em[1].charAt(0) === "[" || em[1].charAt(0) === "{"
      || em[1].indexOf(",") !== -1) {
      events.push({ type: "special", index: em.index, lhs: em[1],
        rhs: em.index + em[0].length });
    }
  }
  var assignRe = /(?:^|[;{\n,(]|\b(?:let|var|const)\s+)([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])/g;
  while ((em = assignRe.exec(masked)) !== null) {
    events.push({ type: "assign", index: em.index + em[0].indexOf(em[1]),
      name: em[1], op: em[2], rhs: em.index + em[0].length });
  }
  var memberRe = /([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])\s*(\+?=)(?![=>])/g;
  while ((em = memberRe.exec(masked)) !== null) {
    events.push({ type: "member", index: em.index, name: em[1],
      prop: em[2] || null, indexExpr: em[3] || null, op: em[4],
      rhs: em.index + em[0].length });
  }
  var pushRe = /([A-Za-z_$][\w$]*)\s*\.\s*(push|append|unshift|extend|insert)\s*\(/g;
  while ((em = pushRe.exec(masked)) !== null) {
    events.push({ type: "push", index: em.index, name: em[1], method: em[2],
      rhs: em.index + em[0].length - 1 });
  }
  var paramRe = /\bfunction\s*(?:[A-Za-z_$][\w$]*)?\s*\(([^()]*)\)|\(([^()]*)\)\s*=>|([A-Za-z_$][\w$]*)\s*=>|\bfor\s*\(\s*(?:let|var|const)?\s*([A-Za-z_$][\w$]*)\s+(?:of|in)\b|^\s*for\s+([A-Za-z_$][\w$]*)\s+in\b/gm;
  while ((em = paramRe.exec(masked)) !== null) {
    var params = em[1] !== undefined ? em[1] : em[2] !== undefined ? em[2]
      : em[3] || em[4] || em[5] || "";
    events.push({ type: "params", index: em.index,
      names: params.split(",").map(function (s) {
        var mm = /[A-Za-z_$][\w$]*/.exec(s.trim().replace(/^\.\.\./, ""));
        return mm ? mm[0] : null;
      }).filter(Boolean) });
  }
  var declRe = /\b(?:let|var|const)\s+([A-Za-z_$][\w$]*)\s*(?=[;,)\n])/g;
  while ((em = declRe.exec(masked)) !== null) {
    events.push({ type: "params", index: em.index, names: [em[1]] });
  }
  var callRe = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)?)\s*\(/g;
  while ((em = callRe.exec(masked)) !== null) {
    if (/^(if|for|while|switch|catch|function|return|typeof|new)$/.test(em[1])) continue;
    events.push({ type: "expr", index: em.index });
  }
  var concatRe = /(?:\u0001\d+\u0002|[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\[[^\]]*\])?)\s*\+(?![+=])/g;
  while ((em = concatRe.exec(masked)) !== null) {
    events.push({ type: "expr", index: em.index });
  }
  var placeholderRe = /\u0001(\d+)\u0002/g;
  while ((em = placeholderRe.exec(masked)) !== null) {
    var plit = lits[Number(em[1])];
    if ((plit.quote === "`" && plit.decoded.indexOf("${") !== -1)
      || (em.index > 0 && /[fF]/.test(masked.charAt(em.index - 1))
        && plit.decoded.indexOf("{") !== -1)) {
      events.push({ type: "expr",
        index: em.index > 0 && /[fF]/.test(masked.charAt(em.index - 1))
          ? em.index - 1 : em.index });
    }
  }
  events.sort(function (a, b) { return a.index - b.index; });
  events.forEach(function (ev) {
    if (ev.type === "params") {
      ev.names.forEach(function (n) { delete env[n]; });
      return;
    }
    if (ev.type !== "special" && inEvaluated(ev.index)) return;
    if (ev.type === "expr") {
      var ep = { s: masked, pos: ev.index };
      parseExpr(ep);
      if (ep.pos > ev.index) evaluatedRanges.push([ev.index, ep.pos]);
      return;
    }
    if (ev.type === "push") {
      var pp = { s: masked, pos: ev.rhs };
      var pargs = parseArgs(pp);
      evaluatedRanges.push([ev.index, pp.pos]);
      var target = env[ev.name];
      if (target && target.kind === "arr") {
        if (ev.method === "extend" && pargs[0] && pargs[0].kind === "arr") {
          target.items = target.items.concat(pargs[0].items);
        } else if (ev.method === "insert" && pargs[1]) {
          var at = pargs[0] && pargs[0].kind === "num" ? pargs[0].value : 0;
          target.items.splice(at, 0, pargs[1]);
        } else if (ev.method === "unshift") {
          target.items = pargs.concat(target.items);
        } else {
          target.items = target.items.concat(pargs);
        }
        blankJoined(target.items);
      }
      return;
    }
    if (ev.type === "special") {
      var sp = { s: masked, pos: ev.rhs };
      var rhsVal = parseExpr(sp);
      var rhsList = null;
      var savePos = sp.pos;
      pWs(sp);
      if (masked.charAt(sp.pos) === ",") {
        rhsList = [rhsVal];
        while (masked.charAt(sp.pos) === ",") {
          sp.pos += 1;
          rhsList.push(parseExpr(sp));
          pWs(sp);
        }
      } else sp.pos = savePos;
      evaluatedRanges.push([ev.index, sp.pos]);
      var lhs = ev.lhs.trim();
      if (lhs.charAt(0) === "[") {
        var names = lhs.slice(1, -1).split(",").map(function (s) {
          var mm = /[A-Za-z_$][\w$]*/.exec(s);
          return mm ? mm[0] : null;
        });
        names.forEach(function (n, i) {
          if (n) setEnv(n, rhsVal && rhsVal.kind === "arr"
            ? rhsVal.items[i] : null);
        });
      } else if (lhs.charAt(0) === "{") {
        lhs.slice(1, -1).split(",").forEach(function (part) {
          var kv = part.split(":");
          var key = (kv[0] || "").trim();
          var aliasM = /[A-Za-z_$][\w$]*/.exec(kv[1] || kv[0] || "");
          if (aliasM) setEnv(aliasM[0],
            rhsVal && rhsVal.kind === "obj" ? rhsVal.props[key] : null);
        });
      } else {
        var tupleNames = lhs.split(",").map(function (s) { return s.trim(); });
        var values = rhsList || (rhsVal && rhsVal.kind === "arr"
          ? rhsVal.items : null);
        tupleNames.forEach(function (n, i) {
          setEnv(n, values ? values[i] : null);
        });
      }
      return;
    }
    var namesToSet = ev.type === "assign" ? [ev.name] : [];
    var rhsStart = ev.rhs;
    if (ev.type === "assign" && ev.op === "=") {
      var chainM;
      while ((chainM = /^\s*([A-Za-z_$][\w$]*)\s*=(?![=>])/
        .exec(masked.slice(rhsStart))) !== null) {
        namesToSet.push(chainM[1]);
        rhsStart += chainM[0].length;
      }
    }
    var ap = { s: masked, pos: rhsStart };
    var value = parseExpr(ap);
    evaluatedRanges.push([ev.index, ap.pos]);
    if (ev.type === "member") {
      var base = env[ev.name];
      var key2 = ev.prop;
      if (key2 === null && ev.indexExpr !== null) {
        var ip = { s: ev.indexExpr, pos: 0 };
        var indexVal = parseExpr(ip);
        key2 = indexVal && (indexVal.kind === "str" || indexVal.kind === "num")
          ? indexVal.value : null;
      }
      if (base && key2 !== null && value) {
        var existing = base.kind === "arr" ? base.items[key2]
          : base.kind === "obj" ? base.props[key2] : null;
        if (ev.op === "+=" && existing && existing.kind === "str"
          && (value.kind === "str" || value.kind === "num")) {
          value = strValue(existing.value
            + (value.kind === "num" ? String(value.value) : value.value),
            mergeLits(existing.lits, value.lits), true);
          blankValue(value);
        }
        if (base.kind === "arr" && typeof key2 === "number") {
          base.items[key2] = value;
          blankJoined(base.items);
        } else if (base.kind === "obj") {
          base.props[key2] = value;
          blankJoined(Object.keys(base.props).map(function (k) {
            return base.props[k];
          }));
        }
      }
      return;
    }
    if (ev.op === "+=") {
      var old = env[ev.name];
      if (old && old.kind === "str" && value
        && (value.kind === "str" || value.kind === "num")) {
        value = strValue(old.value
          + (value.kind === "num" ? String(value.value) : value.value),
          mergeLits(old.lits, value.lits), true);
        blankValue(value);
      } else if (old && old.kind === "arr" && value && value.kind === "arr") {
        value = { kind: "arr", items: old.items.concat(value.items), lits: [] };
        blankJoined(value.items);
      } else if (old && old.kind === "num" && value && value.kind === "num") {
        value = { kind: "num", value: old.value + value.value, lits: [] };
      } else value = null;
    }
    namesToSet.forEach(function (n) { setEnv(n, value); });
  });
  lits.forEach(function (lit) {
    if (!lit.blank || !/^data:/i.test(lit.content)) return;
    var before = src.slice(Math.max(0, lit.start - 40), lit.start);
    if (/href\s*=\s*$|@import\s+(?:url\(\s*)?$/i.test(before)) {
      lit.blank = false;
    }
  });
  function cssVarLike(content) {
    var text = content.trim();
    if (/[<>]/.test(text) || text.indexOf("ヒント") !== -1) return false;
    if (/^var\(--[\w$\-{}]+(?:\s*,[^<>]*)?\)$/.test(text)) return true;
    var decls = [];
    var declRe = /(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)/g, dm;
    while ((dm = declRe.exec(text)) !== null) {
      decls.push({ prop: dm[1], value: dm[2] });
    }
    if (!decls.length) return false;
    if (!decls.every(function (decl) {
      return decl.prop.indexOf("--") === 0
        || /var\(--/.test(decl.value);
    })) return false;
    var rest = text.replace(/(--[\w-]+|[a-z-]+)\s*:\s*[^;{}]+/g, "")
      .replace(/[\s;{}]/g, "");
    return /^[\w\-\.#:*\[\]="'(),>+~]*$/.test(rest)
      && !/[\u3040-\u30ff\u3400-\u9fff]/.test(rest);
  }
  lits.forEach(function (lit, idx) {
    if (!lit.blank) return;
    var content = lit.decoded;
    if (/[<>]/.test(content) || content.indexOf("ヒント") !== -1) return;
    var before = src.slice(Math.max(0, lit.start - 160), lit.start);
    var styleAttr = /<[^>]*\bstyle\s*=\s*$/.test(before);
    var jsStyle = /(?:\.style\.[\w$]+\s*\+?=|setProperty\(\s*['"]--[\w-]+['"]\s*,|setAttribute\(\s*['"]style['"]\s*,)\s*$/
      .test(before);
    var textContentCss = /\.textContent\s*\+?=\s*$/.test(before)
      && /^[^{}]+\{[^}]*\}$/.test(content.trim())
      && !/[\u3040-\u30ff\u3400-\u9fff]/.test(content);
    var chainPart = idx > 0 && !lits[idx - 1].blank
      && /^\s*\+\s*$/.test(src.slice(lits[idx - 1].end, lit.start));
    if (styleAttr || jsStyle || textContentCss || chainPart
      || cssVarLike(content)) {
      lit.blank = false;
    }
  });
  var edits = spans.slice();
  lits.forEach(function (lit) {
    if (lit.blank) {
      edits.push({ start: lit.start, end: lit.end,
        text: lit.quote + lit.quote });
    }
  });
  edits.sort(function (a, b) { return b.start - a.start; });
  var out = src, lastStart = Infinity;
  edits.forEach(function (edit) {
    if (edit.end > lastStart) return;
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
    lastStart = edit.start;
  });
  return out;
}
function judgeParseDecls(text) {
  var decls = {};
  text.split(";").forEach(function (part) {
    var idx = part.indexOf(":");
    if (idx === -1) return;
    var rawProp = part.slice(0, idx).trim();
    var prop = rawProp.indexOf("--") === 0 ? rawProp : rawProp.toLowerCase();
    var names = [];
    var protectedValue = part.slice(idx + 1).trim().replace(
      /var\(\s*(--[\w-]+)/gi, function (match, name) {
        names.push(name);
        return "var(\u0002" + (names.length - 1) + "\u0003";
      });
    var value = protectedValue.toLowerCase().replace(
      /\u0002(\d+)\u0003/g, function (match, i) { return names[Number(i)]; });
    var important = /!important\s*$/.test(value);
    value = value.replace(/!important\s*$/, "").trim();
    if (prop) decls[prop] = { value: value, important: important };
  });
  return decls;
}
function judgeKnownCssProp(prop) {
  if (!prop) return false;
  if (prop.indexOf("--") === 0) return true;
  prop = prop.replace(/^-(webkit|moz|ms|o)-/, "");
  if (!judgeKnownCssProp.set) {
    judgeKnownCssProp.set = {};
    ["accent-color", "additive-symbols", "align-content", "align-items", "align-self",
    "align-tracks", "alignment-baseline", "all", "anchor-name", "anchor-scope", "animation",
    "animation-composition", "animation-delay", "animation-direction", "animation-duration",
    "animation-fill-mode", "animation-iteration-count", "animation-name", "animation-play-state",
    "animation-range", "animation-range-end", "animation-range-start", "animation-timeline",
    "animation-timing-function", "appearance", "ascent-override", "aspect-ratio", "azimuth",
    "backdrop-filter", "backface-visibility", "background", "background-attachment",
    "background-blend-mode", "background-clip", "background-color", "background-image",
    "background-origin", "background-position", "background-repeat", "background-size",
    "baseline-shift", "baseline-source", "bleed", "block-overflow", "block-size",
    "bookmark-label", "bookmark-level", "bookmark-state", "border", "border-block",
    "border-block-color", "border-block-end", "border-block-end-color", "border-block-end-style",
    "border-block-end-width", "border-block-start", "border-block-start-color",
    "border-block-start-style", "border-block-start-width", "border-block-style",
    "border-block-width", "border-bottom", "border-bottom-color", "border-bottom-left-radius",
    "border-bottom-right-radius", "border-bottom-style", "border-bottom-width",
    "border-collapse", "border-color", "border-end-end-radius", "border-end-start-radius",
    "border-image", "border-image-outset", "border-image-repeat", "border-image-slice",
    "border-image-source", "border-image-width", "border-inline", "border-inline-color",
    "border-inline-end", "border-inline-end-color", "border-inline-end-style",
    "border-inline-end-width", "border-inline-start", "border-inline-start-color",
    "border-inline-start-style", "border-inline-start-width", "border-inline-style",
    "border-inline-width", "border-left", "border-left-color", "border-left-style",
    "border-left-width", "border-radius", "border-right", "border-right-color",
    "border-right-style", "border-right-width", "border-spacing", "border-start-end-radius",
    "border-start-start-radius", "border-style", "border-top", "border-top-color",
    "border-top-left-radius", "border-top-right-radius", "border-top-style", "border-top-width",
    "border-width", "bottom", "box-align", "box-decoration-break", "box-flex", "box-lines",
    "box-ordinal-group", "box-orient", "box-pack", "box-shadow", "box-sizing", "break-after",
    "break-before", "break-inside", "caption-side", "caret", "caret-animation", "caret-color",
    "caret-shape", "clear", "clip", "clip-path", "clip-rule", "color", "color-adjust",
    "color-interpolation", "color-interpolation-filters", "color-mix", "color-scheme",
    "column-count", "column-fill", "column-gap", "column-rule", "column-rule-color",
    "column-rule-style", "column-rule-width", "column-span", "column-width", "columns",
    "contain", "contain-intrinsic-block-size", "contain-intrinsic-height",
    "contain-intrinsic-inline-size", "contain-intrinsic-size", "contain-intrinsic-width",
    "container", "container-name", "container-type", "content", "content-visibility",
    "corner-shape", "counter-increment", "counter-reset", "counter-set", "cue", "cue-after",
    "cue-before", "cursor", "cx", "cy", "d", "descent-override", "direction", "display",
    "dominant-baseline", "dynamic-range-limit", "elevation", "empty-cells", "fallback",
    "field-sizing", "fill", "fill-opacity", "fill-rule", "filter", "flex", "flex-basis",
    "flex-direction", "flex-flow", "flex-grow", "flex-shrink", "flex-wrap", "float",
    "flood-color", "flood-opacity", "flow-from", "flow-into", "font", "font-display",
    "font-family", "font-feature-settings", "font-kerning", "font-language-override",
    "font-named-instance", "font-optical-sizing", "font-palette", "font-size",
    "font-size-adjust", "font-stretch", "font-style", "font-synthesis",
    "font-synthesis-position", "font-synthesis-small-caps", "font-synthesis-style",
    "font-synthesis-weight", "font-variant", "font-variant-alternates", "font-variant-caps",
    "font-variant-east-asian", "font-variant-ligatures", "font-variant-numeric",
    "font-variant-position", "font-variation-settings", "font-weight", "font-width",
    "footnote-display", "footnote-policy", "forced-color-adjust", "gap", "grid", "grid-area",
    "grid-auto-columns", "grid-auto-flow", "grid-auto-rows", "grid-column", "grid-column-end",
    "grid-column-start", "grid-row", "grid-row-end", "grid-row-start", "grid-template",
    "grid-template-areas", "grid-template-columns", "grid-template-rows", "hanging-punctuation",
    "height", "hyphenate-character", "hyphenate-limit-chars", "hyphens", "image-orientation",
    "image-rendering", "image-resolution", "inherits", "initial-letter", "initial-letter-align",
    "initial-value", "inline-size", "input-security", "inset", "inset-area", "inset-block",
    "inset-block-end", "inset-block-start", "inset-inline", "inset-inline-end",
    "inset-inline-start", "interest-delay", "interest-delay-end", "interest-delay-start",
    "interpolate-size", "isolation", "justify-content", "justify-self", "justify-tracks",
    "kerning", "left", "letter-spacing", "lighting-color", "line-break", "line-clamp",
    "line-gap-override", "line-height", "line-height-step", "list-style", "list-style-image",
    "list-style-position", "list-style-type", "margin", "margin-block", "margin-block-end",
    "margin-block-start", "margin-bottom", "margin-inline", "margin-inline-end",
    "margin-inline-start", "margin-left", "margin-right", "margin-top", "margin-trim", "marker",
    "marker-end", "marker-mid", "marker-side", "marker-start", "marks", "mask", "mask-border",
    "mask-clip", "mask-composite", "mask-image", "mask-mode", "mask-origin", "mask-position",
    "mask-repeat", "mask-size", "mask-type", "masonry-auto-flow", "math-depth", "math-shift",
    "math-style", "max-block-size", "max-height", "max-inline-size", "max-lines", "max-width",
    "min-block-size", "min-height", "min-inline-size", "min-width", "mix-blend-mode", "negative",
    "object-fit", "object-position", "object-view-box", "offset", "offset-anchor",
    "offset-block-end", "offset-block-start", "offset-distance", "offset-inline-end",
    "offset-inline-start", "offset-path", "offset-position", "offset-rotate", "opacity", "order",
    "orphans", "outline", "outline-color", "outline-offset", "outline-style", "outline-width",
    "overflow", "overflow-anchor", "overflow-block", "overflow-clip-margin",
    "overflow-clip-margin-block", "overflow-clip-margin-inline", "overflow-inline",
    "overflow-wrap", "overflow-x", "overflow-y", "overscroll-behavior",
    "overscroll-behavior-block", "overscroll-behavior-inline", "overscroll-behavior-x",
    "overscroll-behavior-y", "pad", "padding", "padding-block", "padding-block-end",
    "padding-block-start", "padding-bottom", "padding-inline", "padding-inline-end",
    "padding-inline-start", "padding-left", "padding-right", "padding-top", "page",
    "page-break-after", "page-break-before", "page-break-inside", "paint-order", "pause",
    "pause-after", "pause-before", "perspective", "perspective-origin", "pitch", "pitch-range",
    "place-content", "place-items", "place-self", "pointer-events", "position",
    "position-anchor", "position-area", "position-try", "position-try-fallbacks",
    "position-try-order", "position-visibility", "prefix", "print-color-adjust", "quotes", "r",
    "range", "reading-flow", "reading-order", "region-fragment", "resize", "rest", "rest-after",
    "rest-before", "richness", "right", "rotate", "row-gap", "ruby-align", "ruby-position", "rx",
    "ry", "scale", "scroll-behavior", "scroll-initial-target", "scroll-margin",
    "scroll-margin-block", "scroll-margin-block-end", "scroll-margin-block-start",
    "scroll-margin-bottom", "scroll-margin-inline", "scroll-margin-inline-end",
    "scroll-margin-inline-start", "scroll-margin-left", "scroll-margin-right",
    "scroll-margin-top", "scroll-marker-group", "scroll-padding", "scroll-padding-block",
    "scroll-padding-block-end", "scroll-padding-block-start", "scroll-padding-bottom",
    "scroll-padding-inline", "scroll-padding-inline-end", "scroll-padding-inline-start",
    "scroll-padding-left", "scroll-padding-right", "scroll-padding-top", "scroll-snap-align",
    "scroll-snap-stop", "scroll-snap-type", "scroll-target-group", "scroll-timeline",
    "scroll-timeline-axis", "scroll-timeline-name", "scrollbar-color", "scrollbar-gutter",
    "scrollbar-width", "shape-image-threshold", "shape-inside", "shape-margin", "shape-outside",
    "shape-rendering", "size", "size-adjust", "speak", "speak-as", "speak-header",
    "speak-numeral", "speak-punctuation", "speech-rate", "src", "stop-color", "stop-opacity",
    "stress", "string-set", "stroke", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap",
    "stroke-linejoin", "stroke-miterlimit", "stroke-opacity", "stroke-width", "suffix",
    "symbols", "syntax", "system", "tab-size", "table-layout", "tap-highlight-color",
    "text-align", "text-align-last", "text-anchor", "text-autospace", "text-box",
    "text-box-edge", "text-box-trim", "text-combine-upright", "text-decoration",
    "text-decoration-color", "text-decoration-line", "text-decoration-skip",
    "text-decoration-skip-ink", "text-decoration-style", "text-decoration-thickness",
    "text-emphasis", "text-emphasis-color", "text-emphasis-position", "text-emphasis-style",
    "text-fill-color", "text-highlight", "text-indent", "text-justify", "text-orientation",
    "text-overflow", "text-rendering", "text-shadow", "text-size-adjust", "text-spacing",
    "text-spacing-trim", "text-stroke", "text-stroke-color", "text-stroke-width",
    "text-transform", "text-underline-offset", "text-underline-position", "text-wrap",
    "text-wrap-mode", "text-wrap-style", "timeline-scope", "top", "touch-action", "transform",
    "transform-box", "transform-origin", "transform-style", "transition", "transition-delay",
    "transition-duration", "transition-property", "transition-timing-function", "translate",
    "unicode-bidi", "unicode-range", "user-modify", "user-select", "vector-effect",
    "vertical-align", "view-timeline", "view-timeline-axis", "view-timeline-inset",
    "view-timeline-name", "view-transition-class", "view-transition-group",
    "view-transition-name", "visibility", "voice-balance", "voice-family", "voice-pitch",
    "voice-range", "voice-rate", "voice-stress", "voice-volume", "white-space",
    "white-space-collapse", "widows", "width", "will-change", "word-break", "word-spacing",
    "word-wrap", "wrap-flow", "wrap-through", "writing-mode", "x", "y", "z-index", "zoom"]
      .forEach(function (p) { judgeKnownCssProp.set[p] = true; });
  }
  return !!judgeKnownCssProp.set[prop];
}
var JUDGE_UNKNOWN_VALUE = "\u0001unknown";
function judgeNormalizeCssValue(value) {
  var names = [];
  var protectedValue = String(value).replace(/var\(\s*(--[\w-]+)/gi,
    function (m, name) { names.push(name); return "var(\u0002" + (names.length - 1) + "\u0003"; });
  return protectedValue.toLowerCase().replace(/\u0002(\d+)\u0003/g,
    function (m, i) { return names[Number(i)]; });
}
function judgeCloneCustoms(map) {
  var out = {};
  Object.keys(map || {}).forEach(function (name) {
    if (name.indexOf("--") === 0) out[name] = map[name].slice();
  });
  return out;
}
function judgeAddCustom(map, name, value) {
  if (!map[name]) map[name] = [];
  if (map[name].indexOf(value) === -1) map[name].push(value);
}
function judgeAddCustomMap(map, other) {
  Object.keys(other || {}).forEach(function (name) {
    if (name.indexOf("--") !== 0) return;
    other[name].forEach(function (value) { judgeAddCustom(map, name, value); });
  });
  return map;
}
function judgeMergeCustoms(base, decls, addOnly) {
  var map = judgeCloneCustoms(base);
  Object.keys(decls || {}).forEach(function (prop) {
    if (prop.indexOf("--") !== 0) return;
    var value = decls[prop].value.trim();
    if (["inherit", "unset", "revert", "revert-layer"].indexOf(value) !== -1) return;
    var resolved = value === "initial" ? null : value;
    if (addOnly) judgeAddCustom(map, prop, resolved);
    else map[prop] = [resolved];
  });
  return map;
}
function judgeResolveVars(value, customs, depth, seen) {
  if (depth > 256) return [null];
  var start = -1, searchFrom = 0;
  while (searchFrom < value.length) {
    var idx = value.toLowerCase().indexOf("var(", searchFrom);
    if (idx === -1) break;
    var before = idx === 0 ? "" : value.charAt(idx - 1);
    if (!/[\w-]/.test(before)) { start = idx; break; }
    searchFrom = idx + 4;
  }
  if (start === -1) return [value];
  var open = start + 3, parenDepth = 0, end = -1, quote = "";
  for (var i = open; i < value.length; i++) {
    var ch = value.charAt(i);
    if (quote) { if (ch === quote && value.charAt(i - 1) !== "\\") quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === "(") parenDepth += 1;
    if (ch === ")") { parenDepth -= 1; if (parenDepth === 0) { end = i; break; } }
  }
  if (end === -1) return [null];
  var inner = value.slice(open + 1, end);
  var comma = -1;
  parenDepth = 0; quote = "";
  for (var j = 0; j < inner.length; j++) {
    var c2 = inner.charAt(j);
    if (quote) { if (c2 === quote && inner.charAt(j - 1) !== "\\") quote = ""; continue; }
    if (c2 === '"' || c2 === "'") { quote = c2; continue; }
    if (c2 === "(" || c2 === "[") parenDepth += 1;
    if (c2 === ")" || c2 === "]") parenDepth -= 1;
    if (c2 === "," && parenDepth === 0) { comma = j; break; }
  }
  var name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
  var fallback = comma === -1 ? undefined : inner.slice(comma + 1);
  var candidates = [];
  function addCandidates(list) {
    list.forEach(function (v) {
      if (candidates.indexOf(v) === -1) candidates.push(v);
    });
  }
  function fallbackCandidates(seenForFallback) {
    return fallback === undefined ? [null]
      : judgeResolveVars(fallback, customs, depth + 1, seenForFallback);
  }
  if (!/^--[\w-]+$/.test(name)) {
    candidates = [null];
  } else if (seen[name]) {
    addCandidates(fallbackCandidates(seen));
  } else if (Object.prototype.hasOwnProperty.call(customs, name)) {
    var nextSeen = {};
    Object.keys(seen).forEach(function (k) { nextSeen[k] = true; });
    nextSeen[name] = true;
    customs[name].forEach(function (customValue) {
      if (customValue === JUDGE_UNKNOWN_VALUE) {
        addCandidates([JUDGE_UNKNOWN_VALUE]);
      } else if (customValue === null) {
        addCandidates(fallbackCandidates(nextSeen));
      } else {
        judgeResolveVars(customValue, customs, depth + 1, nextSeen)
          .forEach(function (resolved) {
            if (resolved === null) addCandidates(fallbackCandidates(nextSeen));
            else addCandidates([resolved]);
          });
      }
    });
  } else {
    addCandidates(fallbackCandidates(seen));
  }
  var suffixes = judgeResolveVars(value.slice(end + 1), customs, depth, seen);
  var out = [];
  candidates.forEach(function (candidate) {
    suffixes.forEach(function (suffix) {
      var combined;
      if (candidate === null || suffix === null) combined = null;
      else if (candidate === JUDGE_UNKNOWN_VALUE
        || suffix === JUDGE_UNKNOWN_VALUE) combined = JUDGE_UNKNOWN_VALUE;
      else combined = value.slice(0, start) + candidate + suffix;
      if (out.indexOf(combined) === -1 && out.length < 24) out.push(combined);
    });
  });
  return out.length ? out : [null];
}
function judgeEvalArith(expr) {
  var tokens = [], i = 0;
  while (i < expr.length) {
    var ch = expr.charAt(i);
    if (/\s/.test(ch)) { i += 1; continue; }
    if ("+-*/(),".indexOf(ch) !== -1) { tokens.push(ch); i += 1; continue; }
    var m = /^(?:\d+(?:\.\d+)?|\.\d+)([a-z%]*)/.exec(expr.slice(i));
    if (!m) return null;
    tokens.push({ n: parseFloat(m[0]), unit: m[1] || "" });
    i += m[0].length;
  }
  var pos = 0;
  function parseExpr() {
    var left = parseTerm();
    while (left && (tokens[pos] === "+" || tokens[pos] === "-")) {
      var op = tokens[pos]; pos += 1;
      var right = parseTerm();
      if (!right) return null;
      left = { n: op === "+" ? left.n + right.n : left.n - right.n,
        unit: left.unit || right.unit };
    }
    return left;
  }
  function parseTerm() {
    var left = parseFactor();
    while (left && (tokens[pos] === "*" || tokens[pos] === "/")) {
      var op = tokens[pos]; pos += 1;
      var right = parseFactor();
      if (!right || (op === "/" && right.n === 0)) return null;
      left = { n: op === "*" ? left.n * right.n : left.n / right.n,
        unit: op === "/" && left.unit && left.unit === right.unit
          ? "" : left.unit || right.unit };
    }
    return left;
  }
  function parseFactor() {
    var token = tokens[pos];
    if (token === "+" || token === "-") {
      pos += 1;
      var inner = parseFactor();
      return inner ? { n: token === "-" ? -inner.n : inner.n, unit: inner.unit } : null;
    }
    if (token === "(") {
      pos += 1;
      var grouped = parseExpr();
      if (!grouped || tokens[pos] !== ")") return null;
      pos += 1;
      return grouped;
    }
    if (token && typeof token === "object") { pos += 1; return token; }
    return null;
  }
  var result = parseExpr();
  return result && pos === tokens.length ? result : null;
}
function judgeEvalMath(value) {
  var out = value;
  for (var round = 0; round < 10; round++) {
    var m = /\b(calc|min|max|clamp)\(/i.exec(out);
    if (!m) break;
    var open = m.index + m[0].length - 1, depth = 0, end = -1;
    for (var i = open; i < out.length; i++) {
      if (out.charAt(i) === "(") depth += 1;
      if (out.charAt(i) === ")") { depth -= 1; if (depth === 0) { end = i; break; } }
    }
    if (end === -1) break;
    var inner = out.slice(open + 1, end);
    var evaluated = null;
    if (m[1].toLowerCase() === "calc") {
      evaluated = judgeEvalArith(inner);
    } else {
      var parts = judgeSplitTop(inner, ",").map(function (part) {
        return judgeEvalArith(part.trim());
      });
      if (parts.every(function (p) { return p; })) {
        var nums = parts.map(function (p) { return p.n; });
        var n = m[1].toLowerCase() === "min" ? Math.min.apply(null, nums)
          : m[1].toLowerCase() === "max" ? Math.max.apply(null, nums)
          : nums.length === 3 ? Math.max(nums[0], Math.min(nums[1], nums[2])) : null;
        if (n !== null) {
          var unit = "";
          parts.forEach(function (p) { if (!unit && p.unit) unit = p.unit; });
          evaluated = { n: n, unit: unit };
        }
      }
    }
    if (!evaluated) break;
    out = out.slice(0, m.index)
      + (Math.round(evaluated.n * 1000000) / 1000000) + evaluated.unit
      + out.slice(end + 1);
  }
  return out;
}
function judgeResolvedValues(decls, prop, customs) {
  if (!decls[prop]) return [null];
  return judgeResolveVars(decls[prop].value, customs, 0, {}).map(function (v) {
    return v === null || v === JUDGE_UNKNOWN_VALUE
      ? v : judgeEvalMath(v).trim().toLowerCase();
  });
}
function judgeDeclsBadVar(decls) {
  var hidingProps = ["display", "visibility", "content-visibility", "opacity",
    "font-size", "font", "color", "width", "height", "max-height", "transform",
    "scale", "clip-path", "position", "left", "top", "text-indent", "overflow"];
  var customs = judgeMergeCustoms({}, decls);
  return hidingProps.some(function (prop) {
    if (!decls[prop] || !/var\(/i.test(decls[prop].value)) return false;
    return judgeResolvedValues(decls, prop, customs).some(function (v) {
      return v === null || v === JUDGE_UNKNOWN_VALUE;
    });
  });
}
function judgePropertyDefaults(src) {
  var result = { defaults: {}, nonInherit: {} };
  var m;
  var propertyRe = /@property\s+(--[\w-]+)\s*\{([^}]*)\}/g;
  while ((m = propertyRe.exec(src)) !== null) {
    var decls = judgeParseDecls(m[2]);
    result.defaults[m[1]] = [decls["initial-value"]
      ? decls["initial-value"].value.trim() : null];
    if (decls.inherits && decls.inherits.value.trim() === "false") {
      result.nonInherit[m[1]] = true;
    }
  }
  var registerRe = /registerProperty\s*\(\s*\{([\s\S]{0,500}?)\}\s*\)/g;
  while ((m = registerRe.exec(src)) !== null) {
    var nameM = /name\s*:\s*["'](--[\w-]+)["']/.exec(m[1]);
    if (!nameM) continue;
    var initialM = /initialValue\s*:\s*(?:["']([^"']*)["']|(-?[\d.]+[a-z%]*))/.exec(m[1]);
    result.defaults[nameM[1]] = [initialM
      ? judgeNormalizeCssValue(initialM[1] !== undefined ? initialM[1] : initialM[2]).trim()
      : null];
    if (/inherits\s*:\s*false/.test(m[1])) result.nonInherit[nameM[1]] = true;
  }
  return result;
}
function judgeGlobalCustoms(src, rules, defaultsInfo) {
  var map = judgeCloneCustoms(defaultsInfo.defaults);
  rules.forEach(function (rule) {
    var selector = rule.selector.trim().toLowerCase();
    if (["html", "body", ":root", "*"].indexOf(selector) === -1) return;
    if (rule.cond === 2) return;
    map = judgeMergeCustoms(map, rule.decls, rule.cond === 1);
  });
  return map;
}
function judgeJsCustomProps(src) {
  var result = { global: {}, generic: {}, ids: {}, classes: {} };
  var docIds = {}, varIds = {}, varClasses = {}, m;
  var idRe = /\bid\s*=\s*["']([^"']+)["']/g;
  while ((m = idRe.exec(src)) !== null) docIds[m[1]] = true;
  var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))/g;
  while ((m = varRe.exec(src)) !== null) {
    if (m[2] || m[3]) varIds[m[1]] = m[2] || m[3];
    else varClasses[m[1]] = m[4] || m[5];
  }
  function targetOf(receiver) {
    var tail = receiver.slice(-250);
    if (/\bdocument\s*\.\s*(?:documentElement|body|head)\s*$/.test(tail)) {
      return { kind: "global" };
    }
    var gm = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
    if (gm) return { kind: "ids", key: gm[1] || gm[2] };
    gm = /(?:querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
    if (gm) return { kind: "classes", key: gm[1] || gm[2] };
    var vm = /([A-Za-z_$][\w$]*)\s*(?:\[[^\]]*\])?\s*$/.exec(tail.trim());
    if (vm) {
      if (varIds[vm[1]]) return { kind: "ids", key: varIds[vm[1]] };
      if (varClasses[vm[1]]) return { kind: "classes", key: varClasses[vm[1]] };
      if (docIds[vm[1]]) return { kind: "ids", key: vm[1] };
    }
    return { kind: "generic" };
  }
  function add(target, name, value) {
    if (!/^--[\w-]+$/.test(name)) return;
    var map;
    if (target.kind === "global") map = result.global;
    else if (target.kind === "generic") map = result.generic;
    else {
      if (!result[target.kind][target.key]) result[target.kind][target.key] = {};
      map = result[target.kind][target.key];
    }
    judgeAddCustom(map, name, value);
  }
  function splitArgs(openIndex) {
    var args = [], depth = 0, quote = "", start = openIndex + 1;
    for (var i = openIndex; i < src.length; i++) {
      var ch = src.charAt(i);
      if (quote) {
        if (ch === quote && src.charAt(i - 1) !== "\\") quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
      if (ch === "(" || ch === "[" || ch === "{") depth += 1;
      if (ch === ")" || ch === "]" || ch === "}") {
        depth -= 1;
        if (depth === 0) { args.push(src.slice(start, i)); return args; }
      }
      if (ch === "," && depth === 1) {
        args.push(src.slice(start, i));
        start = i + 1;
      }
    }
    return args;
  }
  function literalValue(expr) {
    if (expr === undefined) return JUDGE_UNKNOWN_VALUE;
    var text = expr.trim();
    var parts = judgeSplitTop(text, "+");
    var out = "";
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      var sm = /^(['"`])((?:\\.|(?!\1)[\s\S])*)\1$/.exec(part);
      if (sm && sm[2].indexOf("${") === -1) { out += sm[2]; continue; }
      if (/^-?[\d.]+[a-z%]*$/i.test(part)) { out += part; continue; }
      return JUDGE_UNKNOWN_VALUE;
    }
    return judgeNormalizeCssValue(out).trim();
  }
  function literalName(expr) {
    var value = literalValue(expr);
    return value === JUDGE_UNKNOWN_VALUE ? null : value;
  }
  var stylePropRe = /\.style\s*\.\s*(setProperty|removeProperty)\s*\(/g;
  while ((m = stylePropRe.exec(src)) !== null) {
    var args = splitArgs(stylePropRe.lastIndex - 1);
    var name = literalName(args[0]);
    if (!name || name.indexOf("--") !== 0) continue;
    var target = targetOf(src.slice(0, m.index));
    if (m[1] === "removeProperty") add(target, name, null);
    else {
      var value = literalValue(args[1]);
      add(target, name, value === "" ? null : value);
    }
  }
  var cssTextRe = /\.style\s*\.\s*cssText\s*\+?=\s*/g;
  while ((m = cssTextRe.exec(src)) !== null) {
    var cssValue = literalValue(src.slice(cssTextRe.lastIndex,
      cssTextRe.lastIndex + 500).split(/;\s*(?:\n|$)/)[0].replace(/;\s*$/, ""));
    if (cssValue === JUDGE_UNKNOWN_VALUE) continue;
    var cssDecls = judgeParseDecls(cssValue);
    var cssTarget = targetOf(src.slice(0, m.index));
    Object.keys(cssDecls).forEach(function (prop) {
      if (prop.indexOf("--") === 0) add(cssTarget, prop, cssDecls[prop].value.trim());
    });
  }
  var setAttrRe = /\.setAttribute\s*\(/g;
  while ((m = setAttrRe.exec(src)) !== null) {
    var attrArgs = splitArgs(setAttrRe.lastIndex - 1);
    if (literalName(attrArgs[0]) !== "style") continue;
    var styleValue = literalValue(attrArgs[1]);
    if (styleValue === JUDGE_UNKNOWN_VALUE) continue;
    var styleDecls = judgeParseDecls(styleValue);
    var attrTarget = targetOf(src.slice(0, m.index));
    Object.keys(styleDecls).forEach(function (prop) {
      if (prop.indexOf("--") === 0) {
        add(attrTarget, prop, styleDecls[prop].value.trim());
      }
    });
  }
  var assignRe = /(?:Object\.assign|Reflect\.set)\s*\(([\s\S]{0,200}?)\.style\s*,\s*/g;
  while ((m = assignRe.exec(src)) !== null) {
    var assignTarget = targetOf(m[1]);
    var rest = src.slice(assignRe.lastIndex);
    if (m[0].indexOf("Reflect") === 0) {
      var reflectArgs = splitArgs(src.indexOf("(", m.index));
      var reflectName = literalName(reflectArgs[1]);
      if (reflectName && reflectName.indexOf("--") === 0) {
        add(assignTarget, reflectName, literalValue(reflectArgs[2]));
      }
    } else {
      var entryRe = /["'](--[\w-]+)["']\s*:\s*([^,}]+)/g, em;
      var objText = rest.slice(0, 500);
      while ((em = entryRe.exec(objText)) !== null) {
        add(assignTarget, em[1], literalValue(em[2]));
      }
    }
  }
  var scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;
  while ((m = scriptRe.exec(src)) !== null) {
    var stringRe = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g, sm2;
    while ((sm2 = stringRe.exec(m[1])) !== null) {
      var text = sm2[2];
      if (!/[{;]/.test(text) || text.indexOf("${") !== -1) continue;
      var declRe = /(--[\w-]+)\s*:\s*([^;{}"']+)/g, dm;
      while ((dm = declRe.exec(text)) !== null) {
        add({ kind: "generic" }, dm[1],
          judgeNormalizeCssValue(dm[2]).trim());
      }
    }
  }
  return result;
}
function judgeDeclsUnknown(decls, customs) {
  if (!customs) customs = judgeMergeCustoms({}, decls);
  var enums = {
    "display": ["none", "block", "inline", "inline-block", "flex", "inline-flex",
      "grid", "inline-grid", "contents", "flow-root", "table", "table-row",
      "table-cell", "list-item", "run-in", "inline-table", "table-caption",
      "table-column", "table-column-group", "table-header-group",
      "table-footer-group", "table-row-group", "ruby", "ruby-base",
      "ruby-text", "ruby-base-container", "ruby-text-container", "masonry",
      "box", "inline-box", "flexbox", "inline-flexbox"],
    "visibility": ["visible", "hidden", "collapse"],
    "content-visibility": ["visible", "hidden", "auto"]
  };
  return Object.keys(decls).some(function (prop) {
    if (!judgeKnownCssProp(prop)) return true;
    var list = enums[prop];
    if (!list) return false;
    return judgeResolvedValues(decls, prop, customs).some(function (raw) {
      if (raw === null) return false;
      if (raw === JUDGE_UNKNOWN_VALUE || /\battr\(/.test(raw)) return true;
      var value = raw.replace(/^-(webkit|moz|ms|o)-/, "");
      if (["inherit", "initial", "unset", "revert", "revert-layer"]
        .indexOf(value) !== -1) return false;
      if (list.indexOf(value) !== -1) return false;
      if (prop === "display" && value.split(/\s+/).every(function (w) {
        return ["block", "inline", "flow", "flow-root", "flex", "grid",
          "list-item", "table", "ruby"].indexOf(w) !== -1;
      })) return false;
      return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value);
    });
  });
}
function judgeJsUnknownStyle(src) {
  var result = { ids: {}, generic: false };
  var docIds = {};
  var idM, idRe = /\bid\s*=\s*["']([^"']+)["']/g;
  while ((idM = idRe.exec(src)) !== null) docIds[idM[1]] = true;
  function mark(id) {
    if (id && docIds[id]) result.ids[id] = true;
    else if (id && id.charAt(0) === "#") result.ids[id.slice(1)] = true;
    else result.generic = true;
  }
  function targetBefore(index) {
    var before = src.slice(Math.max(0, index - 200), index);
    var m = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*$/
      .exec(before);
    if (!m) return null;
    if (m[1]) return "#" + m[1];
    if (m[2]) return "#" + m[2];
    return m[3];
  }
  function literalAfter(index) {
    var rest = src.slice(index).replace(/^\s+/, "");
    var q = rest.charAt(0);
    if (q !== '"' && q !== "'" && q !== "`") return null;
    var end = rest.indexOf(q, 1);
    if (end === -1) return null;
    var v = rest.slice(1, end);
    return v.indexOf("${") === -1 ? v : null;
  }
  function declsBad(decls) {
    return judgeDeclsUnknown(decls) || judgeDeclHidden(decls)
      || judgeDeclsBadVar(decls);
  }
  var hidingProps = ["display", "visibility", "content-visibility", "opacity",
    "font-size", "font", "color", "width", "height", "max-height", "transform",
    "scale", "clip-path", "position", "left", "top", "text-indent", "overflow"];
  function checkProp(id, prop, value) {
    var decls = {};
    decls[prop] = { value: judgeNormalizeCssValue(value || ""), important: false };
    if (!judgeKnownCssProp(prop)
      || (value !== null && declsBad(decls))
      || (value !== null && hidingProps.indexOf(prop) !== -1
        && /var\(/i.test(value))
      || (value === null && hidingProps.indexOf(prop) !== -1)) mark(id);
  }
  var m;
  var styleRe = /\.style\s*(?:\.\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?!=)|\[\s*(?:['"]([^'"]*)['"]|([^\]]+))\]\s*(\+?=)(?!=)|\.\s*setProperty\s*\()/g;
  while ((m = styleRe.exec(src)) !== null) {
    var id = targetBefore(m.index);
    if (m[1]) {
      if (m[1] === "cssText") {
        var v = literalAfter(styleRe.lastIndex);
        if (v === null || declsBad(judgeParseDecls(v))) mark(id);
      } else {
        var prop = (m[1] === "cssFloat" || m[1] === "styleFloat") ? "float"
          : m[1].replace(/[A-Z]/g, function (c) {
            return "-" + c.toLowerCase();
          });
        if (prop.indexOf("ms-") === 0) prop = "-" + prop;
        checkProp(id, prop, literalAfter(styleRe.lastIndex));
      }
    } else if (m[3] !== undefined || m[4] !== undefined) {
      if (m[3] === undefined) mark(id);
      else checkProp(id, m[3].toLowerCase(), literalAfter(styleRe.lastIndex));
    } else {
      var arg = literalAfter(styleRe.lastIndex);
      if (arg === null) {
        mark(id);
      } else {
        var rest = src.slice(styleRe.lastIndex)
          .replace(/^\s*(['"`])[^'"`]*\1\s*,\s*/, "");
        var q = rest.charAt(0), value = null;
        if (q === '"' || q === "'" || q === "`") {
          var end = rest.indexOf(q, 1);
          if (end !== -1 && rest.slice(1, end).indexOf("${") === -1) {
            value = rest.slice(1, end);
          }
        }
        checkProp(id, arg.toLowerCase(), value);
      }
    }
  }
  var attrRe = /\.setAttribute\s*\(\s*(['"])style\1\s*,/g;
  while ((m = attrRe.exec(src)) !== null) {
    var v2 = literalAfter(attrRe.lastIndex);
    if (v2 === null || declsBad(judgeParseDecls(v2))) {
      mark(targetBefore(m.index));
    }
  }
  var assignRe = /(?:Object\.assign|Reflect\.set)\s*\(([\s\S]{0,200}?)\.style\s*,\s*/g;
  while ((m = assignRe.exec(src)) !== null) {
    var id2 = targetBefore(m.index + m[0].indexOf(".style"));
    var rest2 = src.slice(assignRe.lastIndex).replace(/^\s+/, "");
    if (m[0].indexOf("Reflect") === 0) {
      var p = literalAfter(assignRe.lastIndex);
      if (p === null) mark(id2);
      else checkProp(id2, p.toLowerCase(), null);
    } else if (rest2.charAt(0) !== "{") {
      mark(id2);
    } else {
      var obj = rest2.slice(0, rest2.indexOf("}") + 1);
      var keyRe = /([A-Za-z_$][\w$]*|'[^']*'|"[^"]*")\s*:\s*('[^']*'|"[^"]*"|[^,}]+)/g, km, any = false;
      while ((km = keyRe.exec(obj)) !== null) {
        any = true;
        var key = km[1].replace(/^['"]|['"]$/g, "");
        var kp = /^[a-z-]+$/.test(key) ? key
          : key.replace(/[A-Z]/g, function (c) {
            return "-" + c.toLowerCase();
          });
        if (!judgeKnownCssProp(kp)) mark(id2);
        else if (hidingProps.indexOf(kp) !== -1) {
          var assignValue = km[2].trim();
          var assignLiteral = /^(['"])((?:\\.|(?!\1)[\s\S])*)\1$/.exec(assignValue);
          if (!assignLiteral) mark(id2);
          else checkProp(id2, kp, assignLiteral[2]);
        }
      }
      if (!any) mark(id2);
    }
  }
  return result;
}
function judgeKnownHtmlAttr(name) {
  name = (name || "").toLowerCase();
  if (!name) return false;
  if (/^data-[a-z0-9][\w-]*$/.test(name)) return true;
  if (/^aria-[a-z][a-z-]*$/.test(name)) return true;
  if (!judgeKnownHtmlAttr.set) {
    judgeKnownHtmlAttr.set = {};
    ("accesskey autocapitalize autofocus autocorrect class contenteditable "
    + "contextmenu dir draggable dropzone enterkeyhint exportparts hidden id "
    + "inert inputmode is itemid itemprop itemref itemscope itemtype lang "
    + "nonce part popover role slot spellcheck style tabindex title translate "
    + "virtualkeyboardpolicy writingsuggestions accept action align allow "
    + "allowfullscreen alt archive async autocomplete autoplay axis background "
    + "bgcolor blocking border cellpadding cellspacing challenge char charoff "
    + "charset checked cite classid clear codebase codetype color cols colspan "
    + "compact controls coords crossorigin data datetime decoding default defer "
    + "dirname disabled download elementtiming enctype event face fetchpriority "
    + "for form formaction formenctype formmethod formnovalidate formtarget "
    + "frame frameborder headers height high href hreflang hspace http-equiv "
    + "icon imagesizes imagesrcset integrity ismap kind label language list "
    + "loading longdesc loop low manifest marginheight marginwidth max "
    + "maxlength media method min minlength multiple muted name nohref "
    + "noresize noshade novalidate nowrap object open optimum pattern ping "
    + "placeholder playsinline poster preload profile prompt radiogroup "
    + "readonly referrerpolicy rel required reversed rows rowspan rules "
    + "sandbox scheme scope scrolling selected shadowrootclonable "
    + "shadowrootdelegatesfocus shadowrootmode shadowrootserializable shape "
    + "size sizes span src srcdoc srclang srcset standby start step summary "
    + "target type typemustmatch usemap valign value valuetype version vspace "
    + "width wrap xmlns xml:lang xml:space xml:base xlink:href xlink:title "
    + "xlink:type xlink:role xlink:arcrole xlink:show xlink:actuate "
    + "attributionsrc browsingtopics closedby command commandfor credentialless "
    + "interestfor popovertarget popovertargetaction capture controlslist "
    + "disablepictureinpicture disableremoteplayback abbr "
    + "about content datatype inlist prefix property resource rev typeof vocab "
    + "accent-height accumulate additive alignment-baseline alphabetic "
    + "amplitude arabic-form ascent attributeName attributename attributeType "
    + "attributetype azimuth baseFrequency basefrequency baseProfile "
    + "baseprofile baseline-shift bbox begin bias by calcMode calcmode "
    + "cap-height clip clip-path clip-rule clipPathUnits clippathunits color "
    + "color-interpolation color-interpolation-filters color-profile "
    + "color-rendering contentScriptType contentscripttype contentStyleType "
    + "contentstyletype cx cy d descent diffuseConstant diffuseconstant "
    + "direction display divisor dominant-baseline dur dx dy edgeMode edgemode "
    + "elevation enable-background end exponent externalResourcesRequired "
    + "externalresourcesrequired fill fill-opacity fill-rule filter "
    + "filterRes filterres filterUnits filterunits flood-color flood-opacity "
    + "font-family font-size font-size-adjust font-stretch font-style "
    + "font-variant font-weight format from fx fy fr g1 g2 glyph-name "
    + "glyph-orientation-horizontal glyph-orientation-vertical glyphRef "
    + "glyphref gradientTransform gradienttransform gradientUnits "
    + "gradientunits hanging horiz-adv-x horiz-origin-x horiz-origin-y "
    + "ideographic image-rendering in in2 intercept k k1 k2 k3 k4 "
    + "kernelMatrix kernelmatrix kernelUnitLength kernelunitlength kerning "
    + "keyPoints keypoints keySplines keysplines keyTimes keytimes lengthAdjust "
    + "lengthadjust letter-spacing lighting-color limitingConeAngle "
    + "limitingconeangle marker-end marker-height marker-mid marker-start "
    + "marker-units marker-width markerHeight markerUnits markerWidth mask "
    + "maskContentUnits maskUnits maskcontentunits maskunits mathematical "
    + "max mode numOctaves numoctaves offset opacity operator order orient "
    + "orientation origin overflow overline-position overline-thickness "
    + "paint-order panose-1 pathLength pathlength patternContentUnits "
    + "patternTransform patternUnits patterncontentunits patterntransform "
    + "patternunits pointer-events points pointsAtX pointsAtY pointsAtZ "
    + "pointsatx pointsaty pointsatz preserveAlpha preserveAspectRatio "
    + "preservealpha preserveaspectratio primitiveUnits primitiveunits r "
    + "radius refX refY refx refy rendering-intent repeatCount repeatDur "
    + "repeatcount repeatdur requiredExtensions requiredFeatures "
    + "requiredextensions requiredfeatures restart result rotate rx ry scale "
    + "seed shape-rendering slope spacing specularConstant specularExponent "
    + "specularconstant specularexponent speed spreadMethod spreadmethod "
    + "startOffset startoffset stdDeviation stddeviation stemh stemv "
    + "stitchTiles stitchtiles stop-color stop-opacity strikethrough-position "
    + "strikethrough-thickness string stroke stroke-dasharray "
    + "stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit "
    + "stroke-opacity stroke-width surfaceScale surfacescale systemLanguage "
    + "systemlanguage tableValues tablevalues targetX targetY targetx targety "
    + "text-anchor text-decoration text-rendering textLength textlength to "
    + "transform type u1 u2 underline-position underline-thickness unicode "
    + "unicode-bidi unicode-range units-per-em v-alphabetic v-hanging "
    + "v-ideographic v-mathematical values vector-effect version vert-adv-x "
    + "vert-adv-y vert-origin-x vert-origin-y viewBox viewTarget viewbox "
    + "viewtarget visibility widths word-spacing writing-mode x x-height "
    + "x1 x2 xChannelSelector xchannelselector y y1 y2 yChannelSelector "
    + "ychannelselector z zoomAndPan zoomandpan "
    + "accent accentunder actiontype align alignmentscope altimg altimg-height "
    + "altimg-valign altimg-width alttext bevelled bevelledlevel bevelledsize "
    + "charalign close columnalign columnlines columnspacing columnspan "
    + "crossout decimalpoint denomalign depth displaystyle edge equalcolumns "
    + "equalrows fence form frame groupalign indentalign indentalignfirst "
    + "indentalignlast indentlevel indentshift indentshiftfirst "
    + "indentshiftlast infixbreakstyle largeop length linethickness "
    + "location longdivstyle lquote lspace mathbackground mathcolor "
    + "mathsize mathvariant maxsize minlabelspacing minsize movablelimits "
    + "notation numalign numpoints other otherfence position rowalign "
    + "rowlines rowspacing rowspan rspace scriptlevel scriptminsize "
    + "scriptsizemultiplier selection separator separators shift side "
    + "stackalign stretchy subscriptshift superscriptshift symmetric "
    + "voffset width")
      .split(/\s+/).forEach(function (a) {
        judgeKnownHtmlAttr.set[a.toLowerCase()] = true;
      });
    judgeKnownHtmlAttr.events = {};
    ("abort animationcancel animationend animationiteration auxclick "
    + "beforeinput beforematch beforetoggle beforeunload blur cancel canplay "
    + "canplaythrough change click close contextmenu copy cuechange cut "
    + "dblclick drag dragend dragenter dragleave dragover dragstart drop "
    + "durationchange emptied ended error focus focusin focusout formdata "
    + "fullscreenchange gotpointercapture hashchange input invalid keydown "
    + "keypress keyup load loadeddata loadedmetadata loadstart "
    + "lostpointercapture message mousedown mouseenter mouseleave mousemove "
    + "mouseout mouseover mouseup offline online pagehide pageshow paste "
    + "pause play playing pointercancel pointerdown pointerenter pointerleave "
    + "pointermove pointerout pointerover pointerup popstate progress "
    + "ratechange reset resize scroll scrollend securitypolicyviolation "
    + "seeked seeking select slotchange stalled storage submit suspend "
    + "timeupdate toggle touchcancel touchend touchmove touchstart "
    + "transitioncancel transitionend transitionrun transitionstart unload "
    + "visibilitychange volumechange waiting wheel")
      .split(/\s+/).forEach(function (e) {
        judgeKnownHtmlAttr.events[e] = true;
      });
  }
  if (name.indexOf("on") === 0) {
    return !!judgeKnownHtmlAttr.events[name.slice(2)];
  }
  return !!judgeKnownHtmlAttr.set[name];
}
function judgeAttrEnumBad(tag, name, value) {
  name = (name || "").toLowerCase();
  var v = (value === undefined || value === null ? "" : String(value)).trim();
  var lv = v.toLowerCase();
  if (!v) return false;
  if (name === "visibility") return lv === "hidden" || lv === "collapse"
    || !(lv === "visible");
  if (name === "display") {
    var dtoks = lv.split(/\s+/);
    if (dtoks.indexOf("none") !== -1) return true;
    var dknown = { block: 1, inline: 1, "inline-block": 1, flex: 1,
      "inline-flex": 1, grid: 1, "inline-grid": 1, flow: 1, "flow-root": 1,
      table: 1, "inline-table": 1, "table-row": 1, "table-cell": 1,
      "table-column": 1, "table-column-group": 1, "table-row-group": 1,
      "table-header-group": 1, "table-footer-group": 1, "table-caption": 1,
      "list-item": 1, contents: 1, "run-in": 1, ruby: 1, "ruby-base": 1,
      "ruby-text": 1, "ruby-base-container": 1, "ruby-text-container": 1 };
    return dtoks.some(function (t) { return !dknown[t]; });
  }
  if (name === "color" || name === "fill" || name === "flood-color"
    || name === "lighting-color" || name === "stop-color"
    || name === "mathcolor" || name === "mathbackground") {
    return lv === "transparent" || (name === "fill" && lv === "none");
  }
  if (name === "opacity" || name === "fill-opacity") {
    var on = parseFloat(lv);
    return !isNaN(on) && on <= 0;
  }
  if (name === "font-size") {
    if (/^(xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/.test(lv)) return false;
    if (/^[\d.]+(px|em|rem|%|pt|pc|in|cm|mm|q|vw|vh|vmin|vmax|ch|ex|cap|ic|lh|rlh)$/.test(lv)) {
      return parseFloat(lv) <= 0;
    }
    if (/^0+$/.test(lv)) return true;
    return /^[a-z][a-z-]*$/.test(lv);
  }
  if (name === "type") {
    var tsets = {
      input: "hidden text search tel url email password date month week time datetime-local number range color checkbox radio file submit image reset button",
      button: "submit reset button menu",
      script: "module importmap speculationrules text/javascript application/javascript text/ecmascript application/ecmascript",
      style: "text/css",
      ol: "1 a i",
      ul: "disc circle square",
      menu: "context toolbar list disc circle square",
      li: "disc circle square 1 a i",
      fecolormatrix: "matrix saturate huerotate luminancetoalpha",
      fefunca: "identity table discrete linear gamma",
      fefuncb: "identity table discrete linear gamma",
      fefuncg: "identity table discrete linear gamma",
      fefuncr: "identity table discrete linear gamma",
      feturbulence: "fractalnoise turbulence"
    };
    var tset = tag ? tsets[tag] : null;
    if (tset) return tset.split(" ").indexOf(lv) === -1;
    if (tag === "link" || tag === "a" || tag === "area" || tag === "source"
      || tag === "embed" || tag === "object" || tag === "track") {
      return !/^[\w.+-]+\/[\w.+-]+$/.test(lv);
    }
    if (!tag) {
      var union = {};
      Object.keys(tsets).forEach(function (k) {
        tsets[k].split(" ").forEach(function (t) { union[t] = true; });
      });
      ("text/css application/json application/ld+json text/plain "
      + "image/png image/jpeg image/gif image/svg+xml image/webp image/avif "
      + "image/x-icon video/mp4 video/webm audio/mpeg audio/ogg audio/wav")
        .split(" ").forEach(function (t) { union[t] = true; });
      return !union[lv] && !/^[\w.+-]+\/[\w.+-]+$/.test(lv);
    }
    return false;
  }
  if (name === "target" || name === "formtarget") {
    if (lv.charAt(0) !== "_") return false;
    return ["_blank", "_self", "_parent", "_top"].indexOf(lv) === -1;
  }
  if (name === "tabindex") return !/^-?\d+$/.test(lv);
  if (name === "form") {
    return tag === "mo" && ["prefix", "infix", "postfix"].indexOf(lv) === -1;
  }
  if (name === "method") {
    var mset = tag === "textpath" ? ["align", "stretch"]
      : tag ? ["get", "post", "dialog"]
      : ["get", "post", "dialog", "align", "stretch"];
    return mset.indexOf(lv) === -1;
  }
  if (name === "command") {
    if (lv.indexOf("--") === 0) return false;
    return ["show-modal", "close", "request-close", "show-popover",
      "hide-popover", "toggle-popover"].indexOf(lv) === -1;
  }
  if (name === "cursor" && lv.indexOf("url(") === 0) return false;
  if (name === "preserveaspectratio") {
    var ptoks = lv.split(/\s+/);
    if (ptoks[0] === "defer") ptoks = ptoks.slice(1);
    var palign = ["none", "xminymin", "xmidymin", "xmaxymin", "xminymid",
      "xmidymid", "xmaxymid", "xminymax", "xmidymax", "xmaxymax"];
    if (palign.indexOf(ptoks[0]) === -1) return true;
    return ptoks.length > 1 && ["meet", "slice"].indexOf(ptoks[1]) === -1;
  }
  if (name === "orient") {
    if (lv === "auto" || lv === "auto-start-reverse") return false;
    return !/^-?[\d.]+(deg|rad|grad|turn)?$/.test(lv);
  }
  if (name === "refx" || name === "refy") {
    if (["left", "center", "right", "top", "bottom"].indexOf(lv) !== -1) return false;
    return !/^-?[\d.]+(%|px|em|rem)?$/.test(lv);
  }
  if (name === "font-weight") {
    if (/^(normal|bold|bolder|lighter)$/.test(lv)) return false;
    return !/^\d+$/.test(lv);
  }
  if (name === "font-stretch") {
    if (/^(ultra-condensed|extra-condensed|condensed|semi-condensed|normal|semi-expanded|expanded|extra-expanded|ultra-expanded)$/.test(lv)) return false;
    return !/^[\d.]+%$/.test(lv);
  }
  if (name === "letter-spacing" || name === "word-spacing" || name === "kerning"
    || name === "baseline-shift" || name === "mathsize" || name === "linethickness") {
    var kw = { "letter-spacing": ["normal"], "word-spacing": ["normal"],
      kerning: ["auto"], "baseline-shift": ["baseline", "sub", "super"],
      mathsize: ["small", "normal", "big"],
      linethickness: ["medium", "thick", "thin"] }[name];
    if (kw.indexOf(lv) !== -1) return false;
    if (/^(calc|var|min|max|clamp)\(/.test(lv)) return false;
    return !/^-?[\d.]+(px|em|rem|%|pt|pc|in|cm|mm|q|ex|ch)?$/.test(lv);
  }
  if (name === "font-size-adjust") {
    return lv !== "none" && !/^[\d.]+$/.test(lv);
  }
  if (name === "enable-background") {
    var etok = lv.split(/\s+/)[0];
    return etok !== "new" && etok !== "accumulate";
  }
  if (name.indexOf("aria-") === 0) {
    var ariaSets = {
      "aria-hidden": "true false undefined",
      "aria-expanded": "true false undefined",
      "aria-checked": "true false mixed undefined",
      "aria-pressed": "true false mixed undefined",
      "aria-selected": "true false undefined",
      "aria-grabbed": "true false undefined",
      "aria-modal": "true false",
      "aria-multiline": "true false",
      "aria-multiselectable": "true false",
      "aria-readonly": "true false",
      "aria-required": "true false",
      "aria-busy": "true false",
      "aria-atomic": "true false",
      "aria-disabled": "true false",
      "aria-current": "page step location date time true false",
      "aria-haspopup": "true false menu listbox tree grid dialog",
      "aria-invalid": "grammar spelling true false",
      "aria-live": "polite assertive off",
      "aria-orientation": "horizontal vertical undefined",
      "aria-sort": "ascending descending other none",
      "aria-autocomplete": "inline list both none"
    };
    if (ariaSets[name]) return ariaSets[name].split(" ").indexOf(lv) === -1;
    if (name === "aria-dropeffect") {
      return lv.split(/\s+/).some(function (t) {
        return ["copy", "move", "link", "execute", "popup", "none"].indexOf(t) === -1;
      });
    }
    if (name === "aria-relevant") {
      return lv.split(/\s+/).some(function (t) {
        return ["additions", "removals", "text", "all"].indexOf(t) === -1;
      });
    }
    return false;
  }
  var tokenSets = {
    rel: "alternate apple-touch-icon apple-touch-startup-image author bookmark canonical chrome-webstore-item dns-prefetch external help icon license manifest mask-icon me modulepreload next nofollow noopener noreferrer opener pingback preconnect prefetch preload prerender prev search shortcut stylesheet tag first last up contents index glossary copyright chapter section subsection appendix start made amphtml archives attachment category home in-reply-to profile webmention micropub authorization_endpoint token_endpoint edituri wlwmanifest service payment openid2.provider openid2.local_id openid.delegate openid.server friend contact acquaintance met co-worker colleague co-resident neighbor child parent sibling spouse kin muse crush date sweetheart",
    role: "alert alertdialog application article banner button cell checkbox columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem command composite input landmark range roletype section sectionhead select structure widget window doc-abstract doc-acknowledgments doc-afterword doc-appendix doc-backlink doc-biblioentry doc-bibliography doc-biblioref doc-chapter doc-colophon doc-conclusion doc-cover doc-credit doc-credits doc-dedication doc-endnote doc-endnotes doc-epigraph doc-epilogue doc-errata doc-example doc-footnote doc-foreword doc-glossary doc-glossref doc-index doc-introduction doc-noteref doc-notice doc-pagebreak doc-pagelist doc-part doc-preface doc-prologue doc-pullquote doc-qna doc-subtitle doc-tip doc-toc graphics-document graphics-object graphics-symbol",
    sandbox: "allow-downloads allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation allow-top-navigation-by-user-activation allow-top-navigation-to-custom-protocols",
    blocking: "render",
    controlslist: "nodownload nofullscreen noremoteplayback",
    notation: "longdiv actuarial radical box roundedbox circle left right top bottom updiagonalstrike downdiagonalstrike verticalstrike horizontalstrike madruwb",
    columnalign: "left center right",
    rowalign: "top bottom center baseline axis",
    charalign: "left center right",
    groupalign: "left center right decimalpoint",
    stackalign: "center left right decimalpoint",
    denomalign: "center left right",
    numalign: "center left right",
    columnlines: "none solid dashed",
    rowlines: "none solid dashed",
    crossout: "none updiagonalstrike downdiagonalstrike verticalstrike horizontalstrike",
    "paint-order": "normal fill stroke markers"
  };
  if (tokenSets[name]) {
    var tset2 = {};
    tokenSets[name].split(" ").forEach(function (t) { tset2[t] = true; });
    return lv.split(/\s+/).some(function (t) {
      if (name === "rel" && (t.indexOf(":") !== -1 || t.indexOf("/") !== -1
       )) return false;
      return !tset2[t];
    });
  }
  if (name === "autocomplete") {
    var acSet = {};
    ("on off name honorific-prefix given-name additional-name family-name "
    + "honorific-suffix nickname email username new-password current-password "
    + "one-time-code organization-title organization street-address "
    + "address-line1 address-line2 address-line3 address-level1 address-level2 "
    + "address-level3 address-level4 country country-name postal-code cc-name "
    + "cc-given-name cc-additional-name cc-family-name cc-number cc-exp "
    + "cc-exp-month cc-exp-year cc-csc cc-type transaction-currency "
    + "transaction-amount language bday bday-day bday-month bday-year sex url "
    + "photo tel tel-country-code tel-national tel-area-code tel-local "
    + "tel-local-prefix tel-local-suffix tel-extension impp webauthn shipping "
    + "billing home work mobile fax pager").split(" ")
      .forEach(function (t) { acSet[t] = true; });
    return lv.split(/\s+/).some(function (t) {
      return !acSet[t] && t.indexOf("section-") !== 0;
    });
  }
  var singleSets = {
    dir: "ltr rtl auto",
    draggable: "true false",
    contenteditable: "true false plaintext-only",
    spellcheck: "true false",
    translate: "yes no",
    autocapitalize: "off none on sentences words characters",
    autocorrect: "on off",
    enterkeyhint: "enter done go next previous search send",
    inputmode: "none text decimal numeric tel search email url",
    loading: "eager lazy",
    decoding: "sync async auto",
    fetchpriority: "high low auto",
    crossorigin: "anonymous use-credentials",
    preload: "none metadata auto",
    referrerpolicy: "no-referrer no-referrer-when-downgrade origin origin-when-cross-origin same-origin strict-origin strict-origin-when-cross-origin unsafe-url",
    formmethod: "get post dialog",
    enctype: "application/x-www-form-urlencoded multipart/form-data text/plain",
    formenctype: "application/x-www-form-urlencoded multipart/form-data text/plain",
    kind: "subtitles captions descriptions chapters metadata",
    shape: "default rect circle poly",
    scope: "row col rowgroup colgroup",
    wrap: "soft hard",
    popovertargetaction: "toggle show hide",
    closedby: "any closerequest none",
    shadowrootmode: "open closed",
    virtualkeyboardpolicy: "auto manual",
    writingsuggestions: "true false",
    capture: "user environment",
    hidden: "hidden until-found",
    popover: "auto manual hint",
    align: "left right center justify char top middle bottom absmiddle absbottom baseline texttop",
    valign: "top middle bottom baseline",
    clear: "left right all none",
    scrolling: "yes no auto",
    frameborder: "0 1",
    rules: "none groups rows cols all",
    frame: "void above below hsides vsides lhs rhs box border none solid dashed",
    valuetype: "data ref object",
    "http-equiv": "content-type default-style refresh x-ua-compatible content-security-policy accept-ch content-language expires pragma cache-control",
    overflow: "visible hidden clip scroll auto overlay paged-x paged-y",
    cursor: "auto default none context-menu help pointer progress wait cell crosshair text vertical-text alias copy move no-drop not-allowed grab grabbing all-scroll col-resize row-resize n-resize e-resize s-resize w-resize ne-resize nw-resize se-resize sw-resize ew-resize ns-resize nesw-resize nwse-resize zoom-in zoom-out",
    "font-style": "normal italic oblique",
    "font-variant": "normal small-caps",
    direction: "ltr rtl",
    "unicode-bidi": "normal embed isolate bidi-override isolate-override plaintext",
    "writing-mode": "horizontal-tb vertical-rl vertical-lr sideways-rl sideways-lr lr-tb rl-tb tb-rl lr rl tb",
    "dominant-baseline": "auto alphabetic hanging ideographic mathematical central middle text-after-edge text-before-edge",
    "alignment-baseline": "baseline before-edge text-before-edge middle central after-edge text-after-edge ideographic alphabetic hanging mathematical",
    "text-anchor": "start middle end",
    "fill-rule": "nonzero evenodd",
    "clip-rule": "nonzero evenodd",
    "stroke-linecap": "butt round square",
    "stroke-linejoin": "miter miter-clip round bevel arcs",
    "vector-effect": "none non-scaling-stroke non-scaling-size non-rotation fixed-position",
    "mask-type": "luminance alpha",
    spreadmethod: "pad reflect repeat",
    lengthadjust: "spacing spacingandglyphs",
    side: "left right leftover rightover",
    spacing: "auto exact",
    zoomandpan: "disable magnify",
    calcmode: "discrete linear paced spline",
    restart: "always whennotactive never",
    additive: "replace sum",
    accumulate: "none sum",
    attributetype: "css xml auto",
    edgemode: "duplicate wrap none",
    operator: "over in out atop xor arithmetic dilate erode",
    mode: "normal multiply screen darken lighten overlay soft-light hard-light color-dodge color-burn difference exclusion hue saturation color luminosity",
    stitchtiles: "stitch nostitch",
    xchannelselector: "r g b a",
    ychannelselector: "r g b a",
    markerunits: "strokewidth userspaceonuse",
    "color-interpolation": "auto srgb linearrgb",
    "color-interpolation-filters": "auto srgb linearrgb",
    "color-rendering": "auto optimizespeed optimizequality",
    "shape-rendering": "auto optimizespeed crispedges geometricprecision",
    "text-rendering": "auto optimizespeed optimizelegibility geometricprecision",
    "image-rendering": "auto smooth high-quality crisp-edges pixelated optimizespeed optimizequality",
    "pointer-events": "visiblepainted visiblefill visiblestroke visible painted fill stroke all none bounding-box",
    gradientunits: "userspaceonuse objectboundingbox",
    maskunits: "userspaceonuse objectboundingbox",
    maskcontentunits: "userspaceonuse objectboundingbox",
    filterunits: "userspaceonuse objectboundingbox",
    clippathunits: "userspaceonuse objectboundingbox",
    patternunits: "userspaceonuse objectboundingbox",
    patterncontentunits: "userspaceonuse objectboundingbox",
    primitiveunits: "userspaceonuse objectboundingbox",
    mathvariant: "normal bold italic bold-italic double-struck bold-fraktur script bold-script fraktur sans-serif bold-sans-serif sans-serif-italic sans-serif-bold-italic monospace initial tailed looped stretched",
    linebreak: "auto newline nobreak goodbreak badbreak",
    indentalign: "left center right auto id",
    indentalignfirst: "left center right auto id",
    indentalignlast: "left center right auto id",
    linebreakstyle: "before after infix",
    location: "e w ne nw se sw n s",
    longdivstyle: "lefttop stackedrightright stackedleftlinetop righttop left left-right right right-left",
    "xml:space": "default preserve",
    "xlink:show": "new replace embed other none",
    "xlink:actuate": "onload onrequest other none",
    "xlink:type": "simple extended locator arc resource title none",
    baseprofile: "none full basic tiny",
    "arabic-form": "initial medial terminal isolated",
    orientation: "h v"
  };
  if (singleSets[name]) return singleSets[name].split(" ").indexOf(lv) === -1;
  return false;
}
function judgeAttrEnumName(name) {
  name = (name || "").toLowerCase();
  if (name.indexOf("aria-") === 0) return true;
  return ["visibility", "display", "color", "fill", "flood-color",
    "lighting-color", "stop-color", "mathcolor", "mathbackground", "opacity",
    "fill-opacity", "font-size", "type", "target", "formtarget", "tabindex",
    "form", "method", "command", "preserveaspectratio", "orient", "refx",
    "refy", "font-weight", "font-stretch", "letter-spacing", "word-spacing",
    "kerning", "baseline-shift", "mathsize", "linethickness",
    "font-size-adjust", "enable-background", "rel", "role", "sandbox",
    "blocking", "controlslist", "notation", "columnalign", "rowalign",
    "charalign", "groupalign", "stackalign", "denomalign", "numalign",
    "columnlines", "rowlines", "crossout", "paint-order", "autocomplete",
    "dir", "draggable", "contenteditable", "spellcheck", "translate",
    "autocapitalize", "autocorrect", "enterkeyhint", "inputmode", "loading",
    "decoding", "fetchpriority", "crossorigin", "preload", "referrerpolicy",
    "formmethod", "enctype", "formenctype", "kind", "shape", "scope", "wrap",
    "popovertargetaction", "closedby", "shadowrootmode",
    "virtualkeyboardpolicy", "writingsuggestions", "capture", "hidden",
    "popover", "align", "valign", "clear", "scrolling", "frameborder",
    "rules", "frame", "valuetype", "http-equiv", "overflow", "cursor",
    "font-style", "font-variant", "direction", "unicode-bidi", "writing-mode",
    "dominant-baseline", "alignment-baseline", "text-anchor", "fill-rule",
    "clip-rule", "stroke-linecap", "stroke-linejoin", "vector-effect",
    "mask-type", "spreadmethod", "lengthadjust", "side", "spacing",
    "zoomandpan", "calcmode", "restart", "additive", "accumulate",
    "attributetype", "edgemode", "operator", "mode", "stitchtiles",
    "xchannelselector", "ychannelselector", "markerunits",
    "color-interpolation", "color-interpolation-filters", "color-rendering",
    "shape-rendering", "text-rendering", "image-rendering", "pointer-events",
    "gradientunits", "maskunits", "maskcontentunits", "filterunits",
    "clippathunits", "patternunits", "patterncontentunits", "primitiveunits",
    "mathvariant", "linebreak", "indentalign", "indentalignfirst",
    "indentalignlast", "linebreakstyle", "location", "longdivstyle",
    "xml:space", "xlink:show", "xlink:actuate", "xlink:type", "baseprofile",
    "arabic-form", "orientation"].indexOf(name) !== -1;
}
function judgeJsUnknownAttr(src, hiddenClassNames) {
  judgeKnownHtmlAttr("id");
  var result = { ids: {}, classes: {}, generic: false };
  var docIds = {}, m;
  var idRe = /\bid\s*=\s*["']([^"']+)["']/g;
  while ((m = idRe.exec(src)) !== null) docIds[m[1]] = true;
  var varIds = {}, varClasses = {};
  var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))(?=\s*(?:;|\n|,|\)|$))/g;
  while ((m = varRe.exec(src)) !== null) {
    if (m[2] || m[3]) varIds[m[1]] = m[2] || m[3];
    if (m[4] || m[5]) varClasses[m[1]] = m[4] || m[5];
  }
  var aliasRe = /\b([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*(?:;|\n|,)/g;
  while ((m = aliasRe.exec(src)) !== null) {
    if (varIds[m[2]]) varIds[m[1]] = varIds[m[2]];
    else if (docIds[m[2]]) varIds[m[1]] = m[2];
    if (varClasses[m[2]]) varClasses[m[1]] = varClasses[m[2]];
  }
  function splitTop(expr, sep) {
    var parts = [], cur = "", depth = 0, quote = "";
    for (var i = 0; i < expr.length; i++) {
      var ch = expr.charAt(i);
      if (quote) {
        cur += ch;
        if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
      if ("([{".indexOf(ch) !== -1) depth += 1;
      if (")]}".indexOf(ch) !== -1) depth -= 1;
      if (depth === 0 && ch === sep) { parts.push(cur); cur = ""; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }
  var stringVars = {}, arrayVars = {}, objectVars = {};
  function unquote(tok) {
    tok = tok.trim();
    var q = tok.charAt(0);
    if ((q !== '"' && q !== "'" && q !== "`") || tok.length < 2
      || tok.charAt(tok.length - 1) !== q) return null;
    var body = tok.slice(1, -1), out = "";
    for (var i = 0; i < body.length; i++) {
      var ch = body.charAt(i);
      if (q === "`" && ch === "$" && body.charAt(i + 1) === "{") {
        var end = body.indexOf("}", i + 2);
        if (end === -1) return null;
        var inner = evalStringExpr(body.slice(i + 2, end));
        if (inner === null) return null;
        out += inner;
        i = end;
        continue;
      }
      if (ch === "\\" && i + 1 < body.length) {
        var n = body.charAt(i + 1);
        if (n === "x") { out += String.fromCharCode(parseInt(body.substr(i + 2, 2), 16) || 0); i += 3; }
        else if (n === "u" && body.charAt(i + 2) === "{") {
          var ue = body.indexOf("}", i + 3);
          if (ue === -1) return null;
          out += String.fromCharCode(parseInt(body.slice(i + 3, ue), 16) || 0);
          i = ue;
        } else if (n === "u") { out += String.fromCharCode(parseInt(body.substr(i + 2, 4), 16) || 0); i += 5; }
        else if (n === "n") { out += "\n"; i += 1; }
        else if (n === "t") { out += "\t"; i += 1; }
        else { out += n; i += 1; }
        continue;
      }
      out += ch;
    }
    return out;
  }
  function evalStringExpr(expr) {
    if (typeof expr !== "string") return null;
    expr = expr.trim();
    if (!expr || expr.length > 400) return null;
    if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
      var inner = evalStringExpr(expr.slice(1, -1));
      if (inner !== null) return inner;
    }
    var parts = splitTop(expr, "+");
    if (parts.length > 1) {
      var joined = "";
      for (var p = 0; p < parts.length; p++) {
        var pv = evalStringExpr(parts[p]);
        if (pv === null) return null;
        joined += pv;
      }
      return joined;
    }
    var lit = unquote(expr);
    if (lit !== null) return lit;
    if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
      return Object.prototype.hasOwnProperty.call(stringVars, expr)
        ? stringVars[expr] : null;
    }
    var mm = /^([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])$/.exec(expr);
    if (mm && objectVars[mm[1]]) {
      var key = mm[2] || evalStringExpr(mm[3]);
      if (key !== null && Object.prototype.hasOwnProperty.call(objectVars[mm[1]], key)) {
        return objectVars[mm[1]][key];
      }
      return null;
    }
    mm = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
    if (mm && arrayVars[mm[1]]) return arrayVars[mm[1]][Number(mm[2])] || null;
    mm = /^(\[[\s\S]*\]|[A-Za-z_$][\w$]*)\s*\.\s*join\(\s*([^)]*)\)$/.exec(expr);
    if (mm) {
      var arr = null;
      if (mm[1].charAt(0) === "[") {
        arr = splitTop(mm[1].slice(1, -1), ",").map(evalStringExpr);
      } else arr = arrayVars[mm[1]] || null;
      var sep = mm[2].trim() ? evalStringExpr(mm[2]) : ",";
      if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
      return arr.join(sep);
    }
    mm = /^String\.fromCharCode\(([\d\s,]+)\)$/.exec(expr);
    if (mm) {
      return mm[1].split(",").map(function (n) {
        return String.fromCharCode(Number(n));
      }).join("");
    }
    mm = /^(?:atob|decodeURIComponent|unescape|String)\(([\s\S]+)\)$/.exec(expr);
    if (mm) {
      var arg = evalStringExpr(mm[1]);
      if (arg === null) return null;
      try {
        if (expr.indexOf("atob") === 0) return atob(arg);
        if (expr.indexOf("decodeURIComponent") === 0) return decodeURIComponent(arg);
        if (expr.indexOf("unescape") === 0) return unescape(arg);
        return arg;
      } catch (e) { return null; }
    }
    mm = /^([\s\S]+)\.\s*(slice|substring|substr)\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/.exec(expr);
    if (mm) {
      var base = evalStringExpr(mm[1]);
      if (base === null) return null;
      var a1 = Number(mm[3]), a2 = mm[4] === undefined ? undefined : Number(mm[4]);
      return base[mm[2]](a1, a2);
    }
    mm = /^([\s\S]+)\.\s*replace\(\s*([^,]+),\s*([^)]+)\)$/.exec(expr);
    if (mm) {
      var rb = evalStringExpr(mm[1]), rf = evalStringExpr(mm[2]), rt = evalStringExpr(mm[3]);
      if (rb === null || rf === null || rt === null) return null;
      return rb.replace(rf, rt);
    }
    mm = /^([\s\S]+)\.\s*(toLowerCase|toUpperCase|trim)\(\)$/.exec(expr);
    if (mm) {
      var tb = evalStringExpr(mm[1]);
      return tb === null ? null : tb[mm[2]]();
    }
    mm = /^([\s\S]+)\.\s*concat\(([\s\S]+)\)$/.exec(expr);
    if (mm) {
      var cb = evalStringExpr(mm[1]);
      if (cb === null) return null;
      var cargs = splitTop(mm[2], ",");
      for (var c = 0; c < cargs.length; c++) {
        var cv = evalStringExpr(cargs[c]);
        if (cv === null) return null;
        cb += cv;
      }
      return cb;
    }
    return null;
  }
  var assignScan = /\b([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])\s*([^;\n<]+)/g;
  while ((m = assignScan.exec(src)) !== null) {
    var rhs = m[3].trim();
    if (m[2] === "+=") {
      var add = evalStringExpr(rhs);
      if (add !== null && stringVars[m[1]] !== undefined) stringVars[m[1]] += add;
      else delete stringVars[m[1]];
      continue;
    }
    if (rhs.charAt(0) === "[" && rhs.charAt(rhs.length - 1) === "]") {
      var items = splitTop(rhs.slice(1, -1), ",").map(evalStringExpr);
      if (items.indexOf(null) === -1) arrayVars[m[1]] = items;
      else delete arrayVars[m[1]];
    }
    if (rhs.charAt(0) === "{" && rhs.charAt(rhs.length - 1) === "}") {
      var obj = {}, okObj = true;
      splitTop(rhs.slice(1, -1), ",").forEach(function (pair) {
        var kv = splitTop(pair, ":");
        if (kv.length !== 2) { okObj = false; return; }
        var kk = kv[0].trim().replace(/^['"]|['"]$/g, "");
        var vv = evalStringExpr(kv[1]);
        if (vv === null) { okObj = false; return; }
        obj[kk] = vv;
      });
      if (okObj) objectVars[m[1]] = obj; else delete objectVars[m[1]];
    }
    var sval = evalStringExpr(rhs);
    if (sval !== null) stringVars[m[1]] = sval;
    else delete stringVars[m[1]];
  }
  function receiverTarget(receiver) {
    if (typeof receiver !== "string") return null;
    var tail = receiver.slice(-200);
    var gm = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
    if (gm) return { id: gm[1] || gm[2] };
    gm = /(?:querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
    if (gm) return { cls: gm[1] || gm[2] };
    if (/\bdocument\s*\.\s*(?:body|documentElement|head)\s*$/.test(tail)) {
      return { generic: true };
    }
    var vm = /([A-Za-z_$][\w$]*)\s*(?:\[[^\]]*\])?\s*$/.exec(tail.trim());
    if (!vm) return { generic: true };
    if (varIds[vm[1]]) return { id: varIds[vm[1]] };
    if (varClasses[vm[1]]) return { cls: varClasses[vm[1]] };
    if (docIds[vm[1]]) return { id: vm[1] };
    return { varName: vm[1] };
  }
  function mark(target) {
    if (!target || target.generic || target.varName) result.generic = true;
    else if (target.id) result.ids[target.id] = true;
    else if (target.cls) result.classes[target.cls] = true;
    else result.generic = true;
  }
  function declsBad(decls) {
    return judgeDeclsUnknown(decls) || judgeDeclHidden(decls)
      || judgeDeclsBadVar(decls);
  }
  function attrBad(name, valueExpr) {
    if (name === null) return true;
    name = name.toLowerCase();
    if (!judgeKnownHtmlAttr(name)) return true;
    if (name === "hidden" || name === "popover") return true;
    if (name === "style") {
      var sv = valueExpr === undefined ? "" : evalStringExpr(valueExpr);
      return sv === null || declsBad(judgeParseDecls(sv));
    }
    if (name === "class") {
      var cv = valueExpr === undefined ? "" : evalStringExpr(valueExpr);
      if (cv === null) return true;
      return cv.split(/\s+/).some(function (c) {
        return hiddenClassNames && hiddenClassNames[c];
      });
    }
    if (name === "type" && valueExpr !== undefined) {
      var tv = evalStringExpr(valueExpr);
      if (tv !== null && tv.trim().toLowerCase() === "hidden") return true;
    }
    if (judgeAttrEnumName(name)) {
      if (valueExpr === undefined) return judgeAttrEnumBad(null, name, "");
      var ev = evalStringExpr(valueExpr);
      return ev !== null && judgeAttrEnumBad(null, name, ev);
    }
    return false;
  }
  function callArgs(openIndex) {
    var depth = 0, quote = "";
    for (var i = openIndex; i < src.length; i++) {
      var ch = src.charAt(i);
      if (quote) {
        if (ch === "\\") i += 1;
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
      if ("([{".indexOf(ch) !== -1) depth += 1;
      if (")]}".indexOf(ch) !== -1) {
        depth -= 1;
        if (depth === 0) {
          return splitTop(src.slice(openIndex + 1, i), ",");
        }
      }
    }
    return null;
  }
  var fnDefs = [];
  var fnRe = /(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function\s*)?)\s*\(([^)]*)\)\s*(=>)?\s*(\{)?/g;
  while ((m = fnRe.exec(src)) !== null) {
    var fname = m[1] || m[2];
    var params = m[3].split(",").map(function (s) {
      return s.trim().split("=")[0].trim();
    }).filter(Boolean);
    var bodyStart = fnRe.lastIndex, bodyEnd;
    if (m[5]) {
      var depth = 1, pos = bodyStart;
      while (pos < src.length && depth > 0) {
        if (src.charAt(pos) === "{") depth += 1;
        if (src.charAt(pos) === "}") depth -= 1;
        pos += 1;
      }
      bodyEnd = pos - 1;
    } else {
      var semi = src.indexOf(";", bodyStart);
      var nl = src.indexOf("\n", bodyStart);
      bodyEnd = semi === -1 ? (nl === -1 ? src.length : nl)
        : (nl === -1 ? semi : Math.min(semi, nl));
    }
    fnDefs.push({ name: fname, params: params,
      start: bodyStart, end: bodyEnd,
      body: src.slice(bodyStart, bodyEnd) });
  }
  function fnAt(index) {
    var found = null;
    fnDefs.forEach(function (fn) {
      if (index >= fn.start && index <= fn.end) found = fn;
    });
    return found;
  }
  var uses = [];
  var attrCallRe = /([^\n;{}>]{0,200}?)\.\s*(setAttribute|toggleAttribute|setAttributeNS|setAttributeNode|setNamedItem)\s*\(/g;
  while ((m = attrCallRe.exec(src)) !== null) {
    var method = m[2];
    var args = callArgs(m.index + m[0].length - 1);
    if (!args) continue;
    var target = receiverTarget(m[1]);
    if (method === "setAttributeNode" || method === "setNamedItem") {
      mark(target);
      continue;
    }
    var nameIdx = method === "setAttributeNS" ? 1 : 0;
    var nameExpr = args[nameIdx];
    var valueExpr = args[nameIdx + 1];
    if (method === "toggleAttribute" && valueExpr !== undefined
      && valueExpr.trim() === "false") continue;
    var fn = fnAt(m.index);
    var recvVar = target && target.varName;
    var nameVar = nameExpr && /^[A-Za-z_$][\w$]*$/.test(nameExpr.trim())
      ? nameExpr.trim() : null;
    if (fn && ((recvVar && fn.params.indexOf(recvVar) !== -1)
      || (nameVar && fn.params.indexOf(nameVar) !== -1))) {
      uses.push({ fn: fn, target: target,
        elemParam: recvVar ? fn.params.indexOf(recvVar) : -1,
        nameParam: nameVar ? fn.params.indexOf(nameVar) : -1,
        nameExpr: nameExpr, valueExpr: valueExpr });
      continue;
    }
    if (attrBad(nameExpr === undefined ? null : evalStringExpr(nameExpr),
      valueExpr)) mark(target);
  }
  var knownProps = {};
  ("textContent innerHTML outerHTML innerText className classList style "
  + "dataset hidden id title lang dir tabIndex accessKey draggable "
  + "contentEditable spellCheck translate inert popover value checked "
  + "selected disabled readOnly required placeholder name type src href alt "
  + "width height open controls autoplay loop muted volume currentTime "
  + "playbackRate poster preload crossOrigin referrerPolicy loading "
  + "decoding fetchPriority slot part nonce role ariaHidden enterKeyHint "
  + "inputMode autocapitalize autocorrect virtualKeyboardPolicy "
  + "writingSuggestions popoverTargetAction closedBy command "
  + "ariaExpanded ariaChecked ariaPressed ariaSelected ariaCurrent "
  + "ariaHasPopup ariaInvalid ariaLive ariaOrientation ariaSort "
  + "ariaAutoComplete ariaModal ariaReadOnly ariaRequired ariaBusy "
  + "ariaAtomic ariaDisabled ariaGrabbed ariaMultiLine "
  + "ariaMultiSelectable").split(/\s+/)
    .forEach(function (p) { knownProps[p] = true; });
  function propBad(prop, valueExpr) {
    if (prop === null) return true;
    if (/^on[a-z]+$/.test(prop)) {
      return !(judgeKnownHtmlAttr.set && judgeKnownHtmlAttr.events
        && judgeKnownHtmlAttr.events[prop.slice(2)]);
    }
    if (prop === "hidden" || prop === "popover") {
      return !(valueExpr !== undefined && valueExpr.trim() === "false");
    }
    if (prop === "className") return attrBad("class", valueExpr);
    if (prop === "style") return attrBad("style", valueExpr);
    if (prop === "type") return attrBad("type", valueExpr);
    var enumProps = { dir: "dir", draggable: "draggable",
      contentEditable: "contenteditable", spellCheck: "spellcheck",
      translate: "translate", autocapitalize: "autocapitalize",
      autocorrect: "autocorrect", enterKeyHint: "enterkeyhint",
      inputMode: "inputmode", loading: "loading", decoding: "decoding",
      fetchPriority: "fetchpriority", referrerPolicy: "referrerpolicy",
      crossOrigin: "crossorigin", preload: "preload", role: "role",
      virtualKeyboardPolicy: "virtualkeyboardpolicy",
      writingSuggestions: "writingsuggestions",
      popoverTargetAction: "popovertargetaction", closedBy: "closedby",
      command: "command", ariaHidden: "aria-hidden",
      ariaExpanded: "aria-expanded", ariaChecked: "aria-checked",
      ariaPressed: "aria-pressed", ariaSelected: "aria-selected",
      ariaCurrent: "aria-current", ariaHasPopup: "aria-haspopup",
      ariaInvalid: "aria-invalid", ariaLive: "aria-live",
      ariaOrientation: "aria-orientation", ariaSort: "aria-sort",
      ariaAutoComplete: "aria-autocomplete", ariaModal: "aria-modal",
      ariaReadOnly: "aria-readonly", ariaRequired: "aria-required",
      ariaBusy: "aria-busy", ariaAtomic: "aria-atomic",
      ariaDisabled: "aria-disabled", ariaGrabbed: "aria-grabbed",
      ariaMultiLine: "aria-multiline",
      ariaMultiSelectable: "aria-multiselectable" };
    if (enumProps[prop]) {
      if (valueExpr === undefined) return false;
      var pv = valueExpr.trim();
      if (pv === "true" || pv === "false" || pv === "null") return false;
      var dm = /^\{[^}]*\bvalue\s*:\s*([^,}]+)/.exec(pv);
      if (dm) pv = dm[1].trim();
      var ps = evalStringExpr(pv);
      if (ps === null) return false;
      if (prop === "contentEditable" && ps.toLowerCase() === "inherit") return false;
      return judgeAttrEnumBad(null, enumProps[prop], ps);
    }
    return !knownProps[prop];
  }
  var computedRe = /([^\n;{}>]{0,200}?)\[\s*([^\]]{1,160})\]\s*(\+?=)(?![=>])/g;
  while ((m = computedRe.exec(src)) !== null) {
    var ctarget = receiverTarget(m[1]);
    if (!ctarget || (!ctarget.id && !ctarget.cls)) {
      var cfn = fnAt(m.index);
      var crecVar = ctarget && ctarget.varName;
      var cnameVar = /^[A-Za-z_$][\w$]*$/.test(m[2].trim())
        ? m[2].trim() : null;
      if (cfn && crecVar && cfn.params.indexOf(crecVar) !== -1) {
        var restC = src.slice(computedRe.lastIndex);
        var semiC = restC.search(/[;\n]/);
        uses.push({ fn: cfn, target: ctarget,
          elemParam: cfn.params.indexOf(crecVar),
          nameParam: cnameVar ? cfn.params.indexOf(cnameVar) : -1,
          nameExpr: m[2], valueExpr: semiC === -1 ? restC : restC.slice(0, semiC),
          prop: true });
      }
      continue;
    }
    var rest = src.slice(computedRe.lastIndex);
    var semi = rest.search(/[;\n]/);
    var cvalue = semi === -1 ? rest : rest.slice(0, semi);
    if (propBad(evalStringExpr(m[2]), cvalue)) mark(ctarget);
  }
  var directRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*\.\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])/g;
  while ((m = directRe.exec(src)) !== null) {
    var dtarget = (m[1] || m[2]) ? { id: m[1] || m[2] }
      : varIds[m[3]] ? { id: varIds[m[3]] }
      : varClasses[m[3]] ? { cls: varClasses[m[3]] }
      : docIds[m[3]] ? { id: m[3] } : null;
    if (!dtarget) {
      var dfn = fnAt(m.index);
      var frest = src.slice(directRe.lastIndex);
      var fsemi = frest.search(/[;\n]/);
      var fvalue = fsemi === -1 ? frest : frest.slice(0, fsemi);
      if (dfn && m[3] && dfn.params.indexOf(m[3]) !== -1
        && propBad(m[4], fvalue)) {
        uses.push({ fn: dfn, target: { varName: m[3] },
          elemParam: dfn.params.indexOf(m[3]), nameParam: -1,
          nameExpr: JSON.stringify(m[4]), valueExpr: fvalue, prop: true });
      }
      continue;
    }
    var drest = src.slice(directRe.lastIndex);
    var dsemi = drest.search(/[;\n]/);
    var dvalue = dsemi === -1 ? drest : drest.slice(0, dsemi);
    if (propBad(m[4], dvalue)) mark(dtarget);
  }
  var assignRe = /(?:Object\.assign|Reflect\.set|Object\.defineProperty)\s*\(/g;
  while ((m = assignRe.exec(src)) !== null) {
    var aargs = callArgs(m.index + m[0].length - 1);
    if (!aargs || !aargs.length) continue;
    var atarget = receiverTarget(aargs[0]);
    if (!atarget || (!atarget.id && !atarget.cls)) continue;
    if (/Object\.assign/.test(m[0])) {
      var objText = (aargs[1] || "").trim();
      if (objText.charAt(0) !== "{") { mark(atarget); continue; }
      var pairs = splitTop(objText.slice(1, -1), ",");
      var any = false;
      pairs.forEach(function (pair) {
        var km2 = /^\s*(\[[^\]]+\]|'[^']*'|"[^"]*"|[A-Za-z_$][\w$]*)\s*:\s*([\s\S]*)$/.exec(pair);
        if (!km2) return;
        any = true;
        var kkey = km2[1].trim();
        var kprop = kkey.charAt(0) === "["
          ? evalStringExpr(kkey.slice(1, -1))
          : kkey.replace(/^[\'"]|[\'"]$/g, "");
        if (propBad(kprop, km2[2])) mark(atarget);
      });
      if (!any) mark(atarget);
    } else if (propBad(aargs[1] === undefined ? null
      : evalStringExpr(aargs[1]), aargs[2])) {
      mark(atarget);
    }
  }
  uses.forEach(function (use) {
    var callRe = new RegExp("\\b" + use.fn.name.replace(/\$/g, "\\$")
      + "\\s*\\(", "g");
    var call;
    while ((call = callRe.exec(src)) !== null) {
      if (/function\s*$/.test(src.slice(Math.max(0, call.index - 12), call.index))) continue;
      if (call.index >= use.fn.start && call.index <= use.fn.end) continue;
      var cargs = callArgs(call.index + call[0].length - 1);
      if (!cargs) continue;
      var target = use.target;
      if (use.elemParam >= 0) {
        target = cargs[use.elemParam] !== undefined
          ? receiverTarget(cargs[use.elemParam]) : { generic: true };
      }
      var name = use.nameParam >= 0
        ? (cargs[use.nameParam] !== undefined
          ? evalStringExpr(cargs[use.nameParam]) : null)
        : evalStringExpr(use.nameExpr);
      var bad = use.prop ? propBad(name, use.valueExpr)
        : attrBad(name, use.valueExpr);
      if (bad) mark(target);
    }
  });
  if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(src)
    && /['"`][^'"`]{0,300}\bsetAttribute\b/.test(src)) {
    result.generic = true;
  }
  return result;
}
function judgeSplitTop(text, delim) {
  var parts = [], depth = 0, quote = "", start = 0;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (quote) { if (ch === quote && text.charAt(i - 1) !== "\\") quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === "(" || ch === "[") depth += 1;
    if (ch === ")" || ch === "]") depth -= 1;
    if (depth === 0 && text.startsWith(delim, i)
      && (delim === "," || (/\s/.test(text.charAt(i - 1) || " ")
        && /\s/.test(text.charAt(i + delim.length) || " ")))) {
      parts.push(text.slice(start, i));
      i += delim.length - 1;
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}
function judgeInvertCond(cond) { return cond === 0 ? 2 : cond === 2 ? 0 : 1; }
function judgeLengthPx(value) {
  var m = /^(-?[\d.]+)(px|em|rem|in|cm|mm|pt|pc|q)?$/.exec((value || "").trim());
  if (!m) return null;
  var n = parseFloat(m[1]);
  var factor = { px: 1, em: 16, rem: 16, "in": 96, cm: 37.8, mm: 3.78,
    pt: 1.333, pc: 16, q: 0.945 }[m[2] || "px"];
  return n * factor;
}
function judgeSizeCond(kind, mode, value) {
  var px = judgeLengthPx(value);
  if (px === null) return 1;
  if (kind === "width") {
    if (mode === "min") return px <= 240 ? 0 : px <= 2560 ? 1 : 2;
    if (mode === "max") return px >= 1600 ? 0 : px >= 200 ? 1 : 2;
    return px >= 200 && px <= 2560 ? 1 : 2;
  }
  if (mode === "min") return px <= 320 ? 0 : px <= 1600 ? 1 : 2;
  if (mode === "max") return px >= 1200 ? 0 : px >= 240 ? 1 : 2;
  return px >= 240 && px <= 1600 ? 1 : 2;
}
function judgeFeatureCond(expr) {
  var range = /^([\w-]+)\s*(<=|>=|<|>|=)\s*(\S+)$/.exec(expr);
  var range2 = /^(-?[\d.]+[a-z%]*)\s*(<=|>=|<|>|=)\s*([\w-]+)(?:\s*(<=|>=|<|>|=)\s*(\S+))?$/.exec(expr);
  function sizeKind(name) {
    if (/width|inline-size/.test(name)) return "width";
    if (/height|block-size/.test(name)) return "height";
    return null;
  }
  function opMode(op, flipped) {
    if (op === "=") return "exact";
    var isMin = (op === ">=" || op === ">");
    return (isMin !== flipped) ? "min" : "max";
  }
  if (range && sizeKind(range[1])) {
    return judgeSizeCond(sizeKind(range[1]), opMode(range[2], false), range[3]);
  }
  if (range2 && sizeKind(range2[3])) {
    var cond = judgeSizeCond(sizeKind(range2[3]), opMode(range2[2], true), range2[1]);
    if (range2[4]) {
      cond = Math.max(cond,
        judgeSizeCond(sizeKind(range2[3]), opMode(range2[4], false), range2[5]));
    }
    return cond;
  }
  var m = /^([\w-]+)(?:\s*:\s*(.+))?$/.exec(expr);
  if (!m) return 2;
  var name = m[1], value = (m[2] || "").trim();
  var sizeM = /^(min-|max-)?(width|height|device-width|device-height|inline-size|block-size)$/.exec(name);
  if (sizeM) {
    if (!value) return 0;
    return judgeSizeCond(sizeKind(name),
      sizeM[1] === "min-" ? "min" : sizeM[1] === "max-" ? "max" : "exact", value);
  }
  var enums = {
    "orientation": ["portrait", "landscape"],
    "prefers-color-scheme": ["light", "dark"],
    "prefers-contrast": ["more", "less", "custom", "no-preference"],
    "prefers-reduced-motion": ["reduce", "no-preference"],
    "prefers-reduced-transparency": ["reduce", "no-preference"],
    "prefers-reduced-data": ["reduce", "no-preference"],
    "forced-colors": ["active", "none"],
    "inverted-colors": ["inverted", "none"],
    "hover": ["hover", "none"], "any-hover": ["hover", "none"],
    "pointer": ["fine", "coarse", "none"],
    "any-pointer": ["fine", "coarse", "none"],
    "display-mode": ["browser", "fullscreen", "minimal-ui", "standalone",
      "window-controls-overlay", "picture-in-picture"],
    "color-gamut": ["srgb", "p3", "rec2020"],
    "dynamic-range": ["standard", "high"],
    "video-dynamic-range": ["standard", "high"],
    "update": ["none", "slow", "fast"],
    "overflow-block": ["none", "scroll", "optional-paged", "paged"],
    "overflow-inline": ["none", "scroll"],
    "environment-blending": ["opaque", "additive", "subtractive"],
    "nav-controls": ["none", "back"],
    "device-posture": ["continuous", "folded"]
  };
  if (enums[name]) {
    if (!value) return 1;
    return enums[name].indexOf(value) !== -1 ? 1 : 2;
  }
  if (/^(min-|max-)?(aspect-ratio|device-aspect-ratio)$/.test(name)) {
    return /^[\d.]+\s*(\/\s*[\d.]+)?$/.test(value) ? 1 : 2;
  }
  if (/^(min-|max-)?resolution$/.test(name)) {
    var res = /^([\d.]+)(dppx|dpi|dpcm|x)$/.exec(value);
    if (!res) return 2;
    var dppx = parseFloat(res[1]) * (res[2] === "dpi" ? 1 / 96
      : res[2] === "dpcm" ? 2.54 / 96 : 1);
    if (name.indexOf("min-") === 0 && dppx <= 1) return 0;
    return 1;
  }
  if (name === "scripting") {
    return value === "enabled" ? 0 : value === "initial-only" ? 1 : 2;
  }
  if (name === "color" || name === "color-index") {
    return !value || parseFloat(value) >= 1 ? 0 : 2;
  }
  if (name === "monochrome") return value === "0" ? 0 : 2;
  if (name === "grid") return value === "0" ? 0 : 2;
  if (name === "scan") return 2;
  if (name === "horizontal-viewport-segments"
    || name === "vertical-viewport-segments") {
    return value === "1" ? 0 : /^[\d]+$/.test(value) ? 1 : 2;
  }
  return 1;
}
function judgeSupportsCond(expr) {
  if (/^selector\(/.test(expr)) {
    var pseudos = expr.match(/::?[a-z-]+/g) || [];
    var known = [":hover", ":focus", ":active", ":visited", ":link", ":target",
      ":checked", ":disabled", ":enabled", ":first-child", ":last-child",
      ":nth-child", ":nth-of-type", ":first-of-type", ":last-of-type",
      ":only-child", ":only-of-type", ":empty", ":root", ":has", ":not",
      ":is", ":where", ":focus-within", ":focus-visible", ":required",
      ":optional", ":valid", ":invalid", ":read-only", ":placeholder-shown",
      ":default", ":indeterminate", ":in-range", ":out-of-range", ":scope",
      "::before", "::after", "::first-line", "::first-letter", "::marker",
      "::placeholder", "::selection", ":any-link", ":autofill", ":defined",
      ":dir", ":fullscreen", ":host", ":lang", ":modal", ":nth-last-child",
      ":nth-last-of-type", ":popover-open", ":target-within", ":user-invalid",
      ":user-valid", "::backdrop", "::file-selector-button", "::grammar-error",
      "::spelling-error", "::target-text"];
    return pseudos.every(function (p) { return known.indexOf(p) !== -1; }) ? 0 : 1;
  }
  if (/^font-(tech|format)\(/.test(expr)) return 1;
  if (/^[a-z-]+\(/.test(expr)) return 1;
  var m = /^(--[\w-]+|-?[a-z][\w-]*)\s*:\s*(.+)$/.exec(expr);
  if (!m) return 2;
  var prop = m[1].replace(/^-(webkit|moz|ms|o)-/, "");
  var value = m[2].trim();
  var enums = {
    "display": ["none", "block", "inline", "inline-block", "flex", "inline-flex",
      "grid", "inline-grid", "contents", "flow-root", "table", "table-row",
      "table-cell", "list-item", "run-in", "inline-table", "table-caption",
      "table-column", "table-column-group", "table-header-group",
      "table-footer-group", "table-row-group", "ruby", "ruby-base",
      "ruby-text", "ruby-base-container", "ruby-text-container", "masonry",
      "box", "inline-box", "flexbox", "inline-flexbox"],
    "visibility": ["visible", "hidden", "collapse"],
    "position": ["static", "relative", "absolute", "fixed", "sticky", "running"],
    "overflow": ["visible", "hidden", "scroll", "auto", "clip", "overlay", "paged-x", "paged-y"],
    "overflow-x": ["visible", "hidden", "scroll", "auto", "clip", "overlay"],
    "overflow-y": ["visible", "hidden", "scroll", "auto", "clip", "overlay"],
    "content-visibility": ["visible", "hidden", "auto"],
    "pointer-events": ["auto", "none", "visiblepainted", "visiblefill",
      "visiblestroke", "visible", "painted", "fill", "stroke", "all",
      "bounding-box"],
    "user-select": ["auto", "none", "text", "all", "contain"],
    "object-fit": ["fill", "contain", "cover", "none", "scale-down"],
    "container-type": ["normal", "size", "inline-size", "scroll-state"],
    "color-scheme": ["normal", "light", "dark", "light dark", "dark light",
      "only light", "only dark"]
  };
  if (prop.indexOf("--") === 0) return 0;
  if (["inherit", "initial", "unset", "revert", "revert-layer"].indexOf(value) !== -1) {
    return (enums[prop] || judgeKnownCssProp(prop)) ? 0 : 1;
  }
  if (value.indexOf("var(--") !== -1) return 1;
  value = value.replace(/^-(webkit|moz|ms|o)-/, "");
  if (enums[prop]) {
    if (enums[prop].indexOf(value) !== -1) return 0;
    if (prop === "display" && value.split(/\s+/).every(function (w) {
      return ["block", "inline", "flow", "flow-root", "flex", "grid",
        "list-item", "table", "ruby"].indexOf(w) !== -1;
    })) return 0;
    return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value) ? 1 : 2;
  }
  if (!judgeKnownCssProp(prop)) return 1;
  if (/^-?[\d.]+(px|em|rem|%|vh|vw|vmin|vmax|ch|ex|fr|s|ms|deg)?$/.test(value)
    || /^#[0-9a-f]{3,8}$/.test(value)
    || /^(rgb|rgba|hsl|hsla|calc|min|max|clamp|color-mix|linear-gradient|radial-gradient|url)\(/.test(value)) {
    return 0;
  }
  if (/^[a-z][\w-]*\(/.test(value)) return 1;
    if (/^-?[\d.]+[a-z%]+$/.test(value)) return 1;
    return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value) ? 1 : 2;
}
function judgeCondExpr(expr, mode) {
  expr = expr.trim().toLowerCase();
  if (/^not[\s(]/.test(expr)) {
    return judgeInvertCond(judgeCondExpr(expr.slice(3), mode));
  }
  var ors = judgeSplitTop(expr, "or");
  if (ors.length > 1) {
    return Math.min.apply(null, ors.map(function (part) {
      return judgeCondExpr(part, mode);
    }));
  }
  var ands = judgeSplitTop(expr, "and");
  if (ands.length > 1) {
    return Math.max.apply(null, ands.map(function (part) {
      return judgeCondExpr(part, mode);
    }));
  }
  if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
    var depth = 0, wraps = true;
    for (var i = 0; i < expr.length; i++) {
      if (expr.charAt(i) === "(") depth += 1;
      if (expr.charAt(i) === ")") depth -= 1;
      if (depth === 0 && i < expr.length - 1) { wraps = false; break; }
    }
    if (wraps) return judgeCondExpr(expr.slice(1, -1), mode);
  }
  if (mode === "supports") return judgeSupportsCond(expr);
  if (mode === "container" && /^[a-z-]+\(/.test(expr)) return 1;
  if (mode === "media" && /^[a-z-]+\(/.test(expr)) return 1;
  return judgeFeatureCond(expr);
}
function judgeMediaCond(query) {
  var branches = judgeSplitTop(query.trim().toLowerCase(), ",");
  return Math.min.apply(null, branches.map(function (branch) {
    branch = branch.trim();
    if (/^not[\s(]/.test(branch)) {
      return judgeInvertCond(judgeMediaCond(branch.slice(3)));
    }
    branch = branch.replace(/^only\s+/, "");
    if (!branch) return 2;
    if (branch.charAt(0) === "(") return judgeCondExpr(branch, "media");
    var m = /^([a-z-]+)\s*(.*)$/.exec(branch);
    if (!m) return 2;
    var typeCond = (m[1] === "screen" || m[1] === "all") ? 0
      : ["print", "speech", "braille", "embossed", "tty"].indexOf(m[1]) !== -1
        ? 2 : 1;
    var rest = m[2].trim().replace(/^and\s+/, "");
    if (!rest) return typeCond;
    return Math.max(typeCond, judgeCondExpr(rest, "media"));
  }));
}
function judgeAtRuleCond(prelude) {
  var m = /^@([\w-]+)\s*([\s\S]*)$/.exec(prelude.trim());
  if (!m) return 2;
  var name = m[1].toLowerCase(), rest = m[2].trim();
  if (name === "media") return judgeMediaCond(rest);
  if (name === "supports") return judgeCondExpr(rest, "supports");
  if (name === "container") {
    var start = rest.search(/\(|style\(|scroll-state\(/);
    if (start === -1) return 1;
    return judgeCondExpr(rest.slice(start), "container");
  }
  if (name === "layer") return 0;
  if (name === "scope") return 1;
  if (["charset", "counter-style", "font-face", "font-feature-values",
    "font-palette-values", "keyframes", "namespace", "page", "position-try",
    "property", "starting-style", "view-transition"].indexOf(
      name.replace(/^-(webkit|moz|ms|o)-/, "")) !== -1) return 2;
  return 1;
}
function judgeParseCss(css, cond, group, parentSel, rules, state) {
  var i = 0, declText = "";
  function flushDecls() {
    if (parentSel && declText.indexOf(":") !== -1) {
      var sel = parentSel.trim();
      var checkedRule = /:checked\b/.test(sel);
      if (sel && sel !== ":scope" && sel !== "&" && sel.indexOf("&") === -1
        && (checkedRule
          || !/:(hover|focus|active|visited|link|target|disabled|enabled|focus-within|focus-visible)\b/.test(sel))) {
        var spec = (sel.match(/#/g) || []).length * 100
          + (sel.match(/\./g) || []).length * 10
          + (sel.match(/:[a-z-]+/g) || []).length * 10
          + (sel.match(/(^|[\s>+~])[a-zA-Z]/g) || []).length;
        var ruleCond = cond, ruleGroup = group;
        if (checkedRule && cond === 0) {
          ruleCond = 1;
          ruleGroup = ++state.groupSeq;
        }
        rules.push({ selector: sel, decls: judgeParseDecls(declText),
          order: state.order++, spec: spec, cond: ruleCond, group: ruleGroup });
      }
    }
    declText = "";
  }
  while (i < css.length) {
    var start = i, depth = 0, quote = "", found = "";
    while (i < css.length) {
      var ch = css.charAt(i);
      if (quote) { if (ch === quote && css.charAt(i - 1) !== "\\") quote = ""; i++; continue; }
      if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
      if (ch === "(" || ch === "[") depth += 1;
      if (ch === ")" || ch === "]") depth -= 1;
      if (depth === 0 && (ch === "{" || ch === ";" || ch === "}")) { found = ch; break; }
      i++;
    }
    var prelude = css.slice(start, i).trim();
    if (found !== "{") {
      if (prelude) declText += prelude + ";";
      i++;
      continue;
    }
    var braceDepth = 1, j = i + 1;
    quote = "";
    while (j < css.length && braceDepth > 0) {
      var c2 = css.charAt(j);
      if (quote) { if (c2 === quote && css.charAt(j - 1) !== "\\") quote = ""; j++; continue; }
      if (c2 === '"' || c2 === "'") { quote = c2; j++; continue; }
      if (c2 === "{") braceDepth += 1;
      if (c2 === "}") braceDepth -= 1;
      j++;
    }
    var block = css.slice(i + 1, j - 1);
    flushDecls();
    if (prelude.charAt(0) === "@") {
      var cond2 = Math.max(cond, judgeAtRuleCond(prelude));
      if (cond2 < 2) {
        var group2 = cond2 === 1 && cond === 0 ? ++state.groupSeq : group;
        judgeParseCss(block, cond2, group2, parentSel, rules, state);
      }
    } else if (prelude) {
      judgeSplitTop(prelude, ",").forEach(function (sel) {
        sel = sel.trim();
        if (!sel) return;
        var combined = !parentSel ? sel
          : sel.indexOf("&") !== -1 ? sel.split("&").join(parentSel)
          : parentSel + " " + sel;
        judgeParseCss(block, cond, group, combined, rules, state);
      });
    }
    i = j;
  }
  flushDecls();
}
function judgeDecodeDataCss(href) {
  var m = /^data:([^,]*),([\s\S]*)$/i.exec(href);
  if (!m) return null;
  var meta = m[1].toLowerCase().split(";");
  var mime = meta[0].trim();
  if (mime && mime !== "text/css") return null;
  var data = m[2];
  try {
    if (meta.indexOf("base64") !== -1) {
      var bin = atob(data.replace(/\s/g, ""));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder("utf-8").decode(bytes);
    }
    return decodeURIComponent(data);
  } catch (e) { return null; }
}
function judgeExternalCss(href) {
  var url = String(href || "").trim();
  if (!url || url.charAt(0) === "#") return { kind: "ignore" };
  if (/^javascript:/i.test(url)) return { kind: "ignore" };
  var host = /^(?:https?:)?\/\/([^/?#:]+)/i.exec(url);
  if (host && host[1].toLowerCase() === "fonts.googleapis.com") {
    return { kind: "ignore" };
  }
  if (/^data:/i.test(url)) {
    var css = judgeDecodeDataCss(url);
    return css === null ? { kind: "unknown" } : { kind: "css", css: css };
  }
  return { kind: "unknown" };
}
function judgeApplyExternalCss(href, cond, rules, state, depth) {
  if (cond >= 2) return;
  var ext = judgeExternalCss(href);
  if (ext.kind === "ignore") return;
  if (ext.kind === "unknown" || depth >= 3) {
    rules.externalUnknown = true;
    return;
  }
  var css = judgeCssImports(ext.css.replace(/\/\*[\s\S]*?\*\//g, ""),
    cond, rules, state, depth + 1);
  var group = cond === 1 ? ++state.groupSeq : 0;
  judgeParseCss(css, cond, group, null, rules, state);
}
function judgeCssImports(css, cond, rules, state, depth) {
  var out = "", stack = [], boundary = -1, copied = 0;
  var paren = 0, quote = "", i = 0;
  while (i < css.length) {
    var ch = css.charAt(i);
    if (quote) {
      if (ch === quote && css.charAt(i - 1) !== "\\") quote = "";
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
    if (ch === "(") { paren++; i++; continue; }
    if (ch === ")") { paren = Math.max(0, paren - 1); i++; continue; }
    if (paren === 0 && ch === "@"
      && /^@import(?![\w-])/i.test(css.slice(i, i + 8))) {
      var j = i, innerQuote = "", innerParen = 0;
      while (j < css.length) {
        var c2 = css.charAt(j);
        if (innerQuote) {
          if (c2 === innerQuote && css.charAt(j - 1) !== "\\") innerQuote = "";
          j++;
          continue;
        }
        if (c2 === '"' || c2 === "'") { innerQuote = c2; j++; continue; }
        if (c2 === "(") innerParen++;
        if (c2 === ")") innerParen = Math.max(0, innerParen - 1);
        if (innerParen === 0 && (c2 === ";" || c2 === "}")) break;
        j++;
      }
      var statement = css.slice(i, j);
      var m = /^@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([\s\S]*?))\s*\)|"([^"]*)"|'([^']*)')\s*([\s\S]*)$/i
        .exec(statement);
      if (m) {
        var href = m[1] || m[2] || (m[3] || "").trim() || m[4] || m[5] || "";
        var tail = String(m[6] || ""), supportsCond = 0, media = "";
        for (var ti = 0; ti < tail.length; ti++) {
          var sup = /^supports\s*\(/i.exec(tail.slice(ti));
          if (!sup || (ti > 0 && /[\w-]/.test(tail.charAt(ti - 1)))) {
            media += tail.charAt(ti);
            continue;
          }
          var sDepth = 1, sQuote = "", sEnd = ti + sup[0].length;
          while (sEnd < tail.length && sDepth > 0) {
            var sc = tail.charAt(sEnd);
            if (sQuote) {
              if (sc === sQuote && tail.charAt(sEnd - 1) !== "\\") sQuote = "";
            } else if (sc === '"' || sc === "'") sQuote = sc;
            else if (sc === "(") sDepth += 1;
            else if (sc === ")") sDepth -= 1;
            sEnd++;
          }
          if (sDepth > 0) {
            supportsCond = Math.max(supportsCond, 1);
            media += " ";
            break;
          }
          var inner = tail.slice(ti + sup[0].length, sEnd - 1).trim();
          supportsCond = Math.max(supportsCond,
            inner ? judgeCondExpr(inner, "supports") : 1);
          media += " ";
          ti = sEnd - 1;
        }
        media = media.replace(/\blayer(?:\s+[\w-]+)?\b/gi, " ").trim();
        var enclosing = stack.reduce(function (acc, value) {
          return Math.max(acc, value);
        }, cond);
        var cond2 = Math.max(enclosing, supportsCond,
          media ? judgeMediaCond(media) : 0);
        judgeApplyExternalCss(href, cond2, rules, state, depth);
        out += css.slice(copied, i);
        i = css.charAt(j) === ";" ? j + 1 : j;
        copied = i;
        boundary = i - 1;
        continue;
      }
    }
    if (paren === 0 && ch === "{") {
      var prelude = css.slice(boundary + 1, i).trim();
      stack.push(prelude.charAt(0) === "@" ? judgeAtRuleCond(prelude) : 0);
      boundary = i;
    } else if (paren === 0 && ch === "}") {
      stack.pop();
      boundary = i;
    } else if (paren === 0 && ch === ";") {
      boundary = i;
    }
    i++;
  }
  return out + css.slice(copied);
}
function judgeJsLinkCss(src, links, rules, state) {
  var scripts = [];
  var sm, scriptRe = /<script[^>]*>([\s\S]*?)<\/script\s*>/gi;
  while ((sm = scriptRe.exec(src)) !== null) scripts.push(sm[1]);
  var handlerRe = /\bon\w+\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  while ((sm = handlerRe.exec(src)) !== null) scripts.push(sm[1] || sm[2] || "");
  var js = scripts.length ? scripts.join("\n;\n") : src;
  if (!links.length && !/<link|createElement\(\s*['"]link['"]/i.test(js)) {
    return;
  }
  function splitTop(expr, sep) {
    var parts = [], cur = "", depth = 0, quote = "";
    for (var i = 0; i < expr.length; i++) {
      var ch = expr.charAt(i);
      if (quote) {
        cur += ch;
        if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
      if ("([{".indexOf(ch) !== -1) depth += 1;
      if (")]}".indexOf(ch) !== -1) depth -= 1;
      if (ch === sep && depth === 0) { parts.push(cur); cur = ""; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }
  function unquote(text) {
    return text.replace(/\\(x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|.)/g,
      function (whole, esc) {
        if (esc.charAt(0) === "x") return String.fromCharCode(parseInt(esc.slice(1), 16));
        if (esc.charAt(0) === "u") {
          return String.fromCodePoint(parseInt(esc.replace(/[u{}]/g, ""), 16));
        }
        return { n: "\n", t: "\t", r: "\r" }[esc] || esc;
      });
  }
  var stringVars = {}, arrayVars = {}, objectVars = {};
  function evalExpr(expr, depth) {
    if (expr === undefined || expr === null || (depth || 0) > 8) return null;
    expr = String(expr).trim().replace(/;$/, "").trim();
    if (!expr) return null;
    var parts = splitTop(expr, "+");
    if (parts.length > 1) {
      if (parts.some(function (part) {
        return /^""$|^''$/.test(part.trim());
      })) return null;
      var joined = "";
      for (var i = 0; i < parts.length; i++) {
        var piece = evalExpr(parts[i], (depth || 0) + 1);
        if (piece === null) return null;
        joined += piece;
      }
      return joined;
    }
    var m = /^"((?:[^"\\]|\\.)*)"$/.exec(expr) || /^'((?:[^'\\]|\\.)*)'$/.exec(expr);
    if (m) return unquote(m[1]);
    m = /^`([\s\S]*)`$/.exec(expr);
    if (m) {
      var bad = false;
      var out = m[1].replace(/\$\{([^}]*)\}/g, function (whole, inner) {
        var value = evalExpr(inner, (depth || 0) + 1);
        if (value === null) { bad = true; return ""; }
        return value;
      });
      return bad ? null : unquote(out);
    }
    if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
      return Object.prototype.hasOwnProperty.call(stringVars, expr)
        ? stringVars[expr] : null;
    }
    m = /^([A-Za-z_$][\w$]*)\s*\.\s*([A-Za-z_$][\w$]*)$/.exec(expr);
    if (m && objectVars[m[1]]
      && Object.prototype.hasOwnProperty.call(objectVars[m[1]], m[2])) {
      return objectVars[m[1]][m[2]];
    }
    m = /^\(\s*([\s\S]*)\s*\)$/.exec(expr);
    if (m) return evalExpr(m[1], (depth || 0) + 1);
    m = /^(?:String\s*\.\s*)?fromCharCode\s*\(([\s\S]*)\)$/.exec(expr);
    if (m) {
      var codes = splitTop(m[1], ",").map(function (part) {
        return parseInt(part.trim(), 10);
      });
      return codes.some(isNaN) ? null : String.fromCharCode.apply(null, codes);
    }
    m = /^(atob|decodeURIComponent|unescape)\s*\(([\s\S]*)\)$/.exec(expr);
    if (m) {
      var innerValue = evalExpr(m[2], (depth || 0) + 1);
      if (innerValue === null) return null;
      try {
        return m[1] === "atob" ? atob(innerValue)
          : m[1] === "unescape" ? unescape(innerValue)
          : decodeURIComponent(innerValue);
      } catch (e) { return null; }
    }
    m = /^([\s\S]+)\.\s*(join|slice|replace|concat)\s*\(([\s\S]*)\)$/.exec(expr);
    if (m) {
      var args = m[3].trim() ? splitTop(m[3], ",") : [];
      if (m[2] === "join") {
        var arr = null;
        var baseName = m[1].trim();
        if (/^\[[\s\S]*\]$/.test(baseName)) {
          arr = splitTop(baseName.slice(1, -1), ",").map(function (part) {
            return evalExpr(part, (depth || 0) + 1);
          });
        } else if (arrayVars[baseName]) arr = arrayVars[baseName];
        var sep = args.length ? evalExpr(args[0], (depth || 0) + 1) : ",";
        if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
        return arr.join(sep);
      }
      var base = evalExpr(m[1], (depth || 0) + 1);
      if (base === null) return null;
      if (m[2] === "concat") {
        var rest = args.map(function (part) {
          return evalExpr(part, (depth || 0) + 1);
        });
        return rest.indexOf(null) !== -1 ? null : base + rest.join("");
      }
      if (m[2] === "slice") {
        var nums = args.map(function (part) { return parseInt(part, 10); });
        return nums.some(isNaN) ? null : base.slice(nums[0], nums[1]);
      }
      var from = evalExpr(args[0], (depth || 0) + 1);
      var to = evalExpr(args[1], (depth || 0) + 1);
      return from === null || to === null ? null : base.split(from).join(to);
    }
    m = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
    if (m && arrayVars[m[1]]) return arrayVars[m[1]][Number(m[2])] || null;
    return null;
  }
  var assignRe = /(?:^|[;\n{}])\s*(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?!=)\s*([^;\n]+)/g;
  var am;
  while ((am = assignRe.exec(js)) !== null) {
    var name = am[1], rhs = am[3].trim();
    if (/^\[[\s\S]*\]$/.test(rhs) && am[2] === "=") {
      var items = splitTop(rhs.slice(1, -1), ",").map(function (part) {
        return evalExpr(part);
      });
      if (items.indexOf(null) === -1) arrayVars[name] = items;
      else delete arrayVars[name];
      delete stringVars[name];
      continue;
    }
    if (/^\{[\s\S]*\}$/.test(rhs) && am[2] === "=") {
      var obj = {}, ok = true;
      splitTop(rhs.slice(1, -1), ",").forEach(function (entry) {
        var kv = splitTop(entry, ":");
        if (kv.length < 2) { ok = false; return; }
        var key = kv[0].trim().replace(/^["']|["']$/g, "");
        var value = evalExpr(kv.slice(1).join(":"));
        if (value === null) ok = false; else obj[key] = value;
      });
      if (ok) objectVars[name] = obj; else delete objectVars[name];
      delete stringVars[name];
      continue;
    }
    var value2 = evalExpr(rhs);
    if (am[2] === "+=") {
      if (value2 !== null && stringVars[name] !== undefined) {
        stringVars[name] += value2;
      } else delete stringVars[name];
    } else if (value2 !== null) stringVars[name] = value2;
    else delete stringVars[name];
  }
  var linkById = {};
  links.forEach(function (link, idx) { if (link.id) linkById[link.id] = idx; });
  var elementVars = {};
  var elemRe = /\b([A-Za-z_$][\w$]*)\s*=\s*([^;\n]+)/g;
  while ((am = elemRe.exec(js)) !== null) {
    var target = resolveReceiver(am[2], true);
    if (target) elementVars[am[1]] = target;
    else if (/^[A-Za-z_$][\w$]*$/.test(am[2].trim())
      && elementVars[am[2].trim()]) {
      elementVars[am[1]] = elementVars[am[2].trim()];
    }
  }
  function resolveReceiver(receiver, assigning) {
    var text = String(receiver || "").trim();
    var m = /getElementById\(\s*['"]([^'"]+)['"]\s*\)/.exec(text)
      || /querySelector(?:All)?\(\s*['"]#([\w-]+)['"]\s*\)/.exec(text);
    if (m) {
      return Object.prototype.hasOwnProperty.call(linkById, m[1])
        ? { kind: "link", index: linkById[m[1]] } : { kind: "other" };
    }
    if (/createElement\(\s*['"]link['"]\s*\)/i.test(text)) {
      return { kind: "created" };
    }
    if (/querySelector(?:All)?\(\s*['"][^'"]*\blink\b[^'"]*['"]\s*\)/.test(text)
      || /getElementsByTagName\(\s*['"]link['"]\s*\)/i.test(text)
      || /\bdocument\s*\.\s*links\b/.test(text)) {
      return { kind: "generic" };
    }
    var idm = /([A-Za-z_$][\w$]*)\s*$/.exec(text);
    if (!idm) return null;
    if (elementVars[idm[1]]) return elementVars[idm[1]];
    if (Object.prototype.hasOwnProperty.call(linkById, idm[1])) {
      return { kind: "link", index: linkById[idm[1]] };
    }
    return assigning ? null : { kind: "unknown" };
  }
  var hasStylesheetLink = links.some(function (link) {
    return link.rel.indexOf("stylesheet") !== -1;
  });
  var jsHref = {}, jsRelStylesheet = {}, jsMediaCond = {};
  function applyHref(target, value) {
    if (target.kind === "other") return;
    if (target.kind === "unknown") {
      if (!hasStylesheetLink && !/stylesheet/i.test(js)) return;
      if (value === null) { rules.externalUnknown = true; return; }
      judgeApplyExternalCss(value, 0, rules, state, 0);
      return;
    }
    if (target.kind === "created" || target.kind === "generic") {
      if (value === null) { rules.externalUnknown = true; return; }
      judgeApplyExternalCss(value, 0, rules, state, 0);
      return;
    }
    var link = links[target.index];
    jsHref[target.index] = value;
    var isSheet = link.rel.indexOf("stylesheet") !== -1
      || jsRelStylesheet[target.index];
    if (!isSheet) return;
    var cond = jsMediaCond[target.index] !== undefined
      ? jsMediaCond[target.index]
      : link.media ? judgeMediaCond(link.media) : 0;
    if (cond >= 2) return;
    if (value === null) { rules.externalUnknown = true; return; }
    judgeApplyExternalCss(value, cond, rules, state, 0);
  }
  function applyRel(target, value) {
    if (target.kind === "other" || target.kind === "created") return;
    if (target.kind === "generic" || target.kind === "unknown") {
      if (value !== null && /stylesheet/i.test(value)) {
        links.forEach(function (link, idx) {
          applyHref({ kind: "link", index: idx },
            jsHref[idx] !== undefined ? jsHref[idx] : link.href || "");
        });
      } else if (value === null && links.some(function (link) {
        return link.href && judgeExternalCss(link.href).kind === "unknown";
      })) rules.externalUnknown = true;
      return;
    }
    if (value !== null && /stylesheet/i.test(value)) {
      jsRelStylesheet[target.index] = true;
      var link = links[target.index];
      applyHref(target,
        jsHref[target.index] !== undefined ? jsHref[target.index] : link.href || "");
    } else if (value === null) {
      var href = jsHref[target.index] !== undefined
        ? jsHref[target.index] : links[target.index].href;
      if (href === null || (href && judgeExternalCss(href).kind === "unknown")) {
        rules.externalUnknown = true;
      }
    }
  }
  function applyMedia(target, value) {
    if (target.kind !== "link") {
      if (value === null || judgeMediaCond(value) < 2) {
        links.forEach(function (link, idx) {
          if (link.rel.indexOf("stylesheet") !== -1 && link.href
            && judgeExternalCss(link.href).kind === "unknown") {
            rules.externalUnknown = true;
          }
        });
      }
      return;
    }
    var cond = value === null ? 0 : judgeMediaCond(value);
    jsMediaCond[target.index] = cond;
    var link = links[target.index];
    if (cond < 2 && (link.rel.indexOf("stylesheet") !== -1
      || jsRelStylesheet[target.index])) {
      applyHref(target,
        jsHref[target.index] !== undefined ? jsHref[target.index] : link.href || "");
    }
  }
  function applyProp(target, prop, value) {
    if (prop === "href") applyHref(target, value);
    else if (prop === "rel") applyRel(target, value);
    else if (prop === "media") applyMedia(target, value);
    else if (prop === null && target.kind !== "other"
      && (hasStylesheetLink || target.kind !== "unknown")) {
      rules.externalUnknown = true;
    }
  }
  var ops = [];
  var propRe = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\([^()]*(?:\([^()]*\))?[^()]*\)|\s*\[[^\]]*\])*?)\s*(?:\.\s*(href|rel|media)\b|\[\s*([^\]]+)\])\s*(\+?=)(?!=)\s*([^;\n]+)/g;
  while ((am = propRe.exec(js)) !== null) {
    ops.push({ at: am.index, receiver: am[1], prop: am[2] || null,
      propExpr: am[3] || null, plus: am[4] === "+=", valueExpr: am[5] });
  }
  var attrRe2 = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\([^()]*(?:\([^()]*\))?[^()]*\)|\s*\[[^\]]*\])*?)\s*\.\s*(setAttribute|toggleAttribute)\s*\(([\s\S]*?)\)\s*(?:;|\n|$)/g;
  while ((am = attrRe2.exec(js)) !== null) {
    var attrArgs = splitTop(am[3], ",");
    if (attrArgs.length >= 2) {
      ops.push({ at: am.index, receiver: am[1], prop: null,
        propExpr: attrArgs[0], plus: false,
        valueExpr: attrArgs.slice(1).join(",") });
    }
  }
  var reflectRe = /Reflect\s*\.\s*set\s*\(([\s\S]*?)\)\s*(?:;|\n|$)/g;
  while ((am = reflectRe.exec(js)) !== null) {
    var reflectArgs = splitTop(am[1], ",");
    if (reflectArgs.length >= 3) {
      ops.push({ at: am.index, receiver: reflectArgs[0], prop: null,
        propExpr: reflectArgs[1], plus: false,
        valueExpr: reflectArgs.slice(2).join(",") });
    }
  }
  var assignObjRe = /Object\s*\.\s*assign\s*\(([^,]+),\s*\{([\s\S]*?)\}\s*\)/g;
  while ((am = assignObjRe.exec(js)) !== null) {
    splitTop(am[2], ",").forEach(function (entry) {
      var kv = splitTop(entry, ":");
      if (kv.length < 2) return;
      var key = kv[0].trim();
      var computed = /^\[([\s\S]*)\]$/.exec(key);
      ops.push({ at: am.index, receiver: am[1],
        prop: computed ? null : key.replace(/^["']|["']$/g, ""),
        propExpr: computed ? computed[1] : null, plus: false,
        valueExpr: kv.slice(1).join(":") });
    });
  }
  var defineRe = /Object\s*\.\s*defineProperty\s*\(([^,]+),\s*([^,]+),\s*\{[\s\S]*?\bvalue\s*:\s*([^}]+)\}/g;
  while ((am = defineRe.exec(js)) !== null) {
    ops.push({ at: am.index, receiver: am[1], prop: null,
      propExpr: am[2], plus: false, valueExpr: am[3] });
  }
  ops.sort(function (a, b) { return a.at - b.at; });
  ops.forEach(function (op) {
    var target = resolveReceiver(op.receiver, false);
    if (!target) return;
    var prop = op.prop;
    if (!prop && op.propExpr !== null) {
      var propValue = evalExpr(op.propExpr);
      prop = propValue === null ? null : propValue.toLowerCase();
    }
    var value = evalExpr(op.valueExpr);
    if (op.plus && prop === "href" && target.kind === "link") {
      var base = jsHref[target.index] !== undefined
        ? jsHref[target.index] : links[target.index].href || "";
      value = base !== null && value !== null ? base + value : null;
    } else if (op.plus) value = null;
    applyProp(target, prop, value);
  });
  var linkHtmlRe = scripts.length ? /<link\b[^>]{0,300}/gi : /$^/g;
  while ((am = linkHtmlRe.exec(js)) !== null) {
    var snippet = am[0];
    if (/fonts\.googleapis\.com/i.test(snippet)) continue;
    if (/stylesheet/i.test(snippet) || /\brel\b/i.test(snippet)
      || /stylesheet/i.test(js)) {
      if (!/href\s*=\s*["']data:/i.test(snippet)) {
        rules.externalUnknown = true;
      }
    }
  }
}
function judgeCssRules(src) {
  var rules = [], links = [], m;
  var state = { order: 0, groupSeq: 0 };
  var tokenRe = /<style[^>]*>([\s\S]*?)<\/style\s*>|<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
  while ((m = tokenRe.exec(src)) !== null) {
    if (m[1] !== undefined) {
      var css = judgeCssImports(m[1].replace(/\/\*[\s\S]*?\*\//g, ""),
        0, rules, state, 0);
      judgeParseCss(css, 0, 0, null, rules, state);
    } else {
      var attrs = {}, am;
      var attrRe = /([a-zA-Z][\w:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
      var attrText = m[0].slice(5, -1);
      while ((am = attrRe.exec(attrText)) !== null) {
        attrs[am[1].toLowerCase()] = am[2] !== undefined ? am[2]
          : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : "";
      }
      var rel = (attrs.rel || "").toLowerCase().split(/\s+/);
      links.push({ id: attrs.id || "", rel: rel,
        href: attrs.href || "", media: attrs.media || "" });
      if (rel.indexOf("stylesheet") === -1) continue;
      var cond = attrs.media ? judgeMediaCond(attrs.media) : 0;
      judgeApplyExternalCss(attrs.href || "", cond, rules, state, 0);
    }
  }
  judgeJsLinkCss(src, links, rules, state);
  if (/createElement\(\s*['"]link['"]\s*\)/i.test(src)
      && /stylesheet/i.test(src)) rules.externalUnknown = true;
  if (/adoptedStyleSheets|new\s+CSSStyleSheet\s*\(/.test(src)) {
    rules.externalUnknown = true;
  }
  if (/\.(?:insertRule|replaceSync|replace)\s*\(\s*[^'"\s)]/.test(src)
      && /styleSheets|CSSStyleSheet|insertRule/.test(src)) {
    rules.externalUnknown = true;
  }
  rules.forEach(function (rule) { rule.parsed = judgeSplitSelector(rule.selector); });
  return rules;
}
function judgeJsCheckedState(src, rules) {
  var state = { ids: {}, typeIds: {}, generic: false, typeGeneric: false,
    dynamic: false };
  var checkedIds = {}, checkedClasses = {}, hasCheckedRule = false;
  var hasOptionChecked = false;
  rules.forEach(function (rule) {
    if (!/:checked\b/.test(rule.selector)) return;
    hasCheckedRule = true;
    if (/\boption\b[^,]*:checked/.test(rule.selector)) hasOptionChecked = true;
    (rule.selector.match(/#([\w-]+)/g) || []).forEach(function (s) {
      checkedIds[s.slice(1)] = true;
    });
    rule.parsed.compounds.forEach(function (compound) {
      if (!/:checked\b/.test(compound)) return;
      (compound.match(/\.([\w-]+)/g) || []).forEach(function (s) {
        checkedClasses[s.slice(1)] = true;
      });
    });
  });
  if (!hasCheckedRule) return state;
  var varIds = {}, m;
  var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))/g;
  while ((m = varRe.exec(src)) !== null) varIds[m[1]] = m[2] || m[3];
  function receiverId(receiver) {
    var gm = /getElementById\(\s*['"]([^'"]+)['"]\s*\)?/.exec(receiver)
      || /querySelector\(\s*['"]#([\w-]+)['"]\s*\)?/.exec(receiver);
    if (gm) return gm[1];
    var vm = /([A-Za-z_$][\w$]*)\s*$/.exec(receiver.trim());
    if (!vm) return null;
    return varIds[vm[1]] || (checkedIds[vm[1]] ? vm[1] : null);
  }
  function mark(receiver, kind) {
    var id = receiverId(receiver);
    if (kind === "type") {
      if (id) state.typeIds[id] = true; else state.typeGeneric = true;
    } else if (id) state.ids[id] = true;
    else state.generic = true;
  }
  var stringVars = {}, arrayVars = {}, objectVars = {};
  function splitTop(expr, sep) {
    var parts = [], cur = "", depth = 0, quote = "";
    for (var i = 0; i < expr.length; i++) {
      var ch = expr.charAt(i);
      if (quote) {
        cur += ch;
        if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
      if ("([{".indexOf(ch) !== -1) depth += 1;
      if (")]}".indexOf(ch) !== -1) depth -= 1;
      if (depth === 0 && ch === sep) { parts.push(cur); cur = ""; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }
  function unquote(tok) {
    tok = tok.trim();
    var q = tok.charAt(0);
    if ((q !== '"' && q !== "'" && q !== "`") || tok.length < 2
      || tok.charAt(tok.length - 1) !== q) return null;
    var body = tok.slice(1, -1), out = "";
    for (var i = 0; i < body.length; i++) {
      var ch = body.charAt(i);
      if (q === "`" && ch === "$" && body.charAt(i + 1) === "{") {
        var end = body.indexOf("}", i + 2);
        if (end === -1) return null;
        var inner = evalStringExpr(body.slice(i + 2, end));
        if (inner === null) return null;
        out += inner;
        i = end;
        continue;
      }
      if (ch === "\\" && i + 1 < body.length) {
        var n = body.charAt(i + 1);
        if (n === "x") { out += String.fromCharCode(parseInt(body.substr(i + 2, 2), 16) || 0); i += 3; }
        else if (n === "u" && body.charAt(i + 2) === "{") {
          var ue = body.indexOf("}", i + 3);
          if (ue === -1) return null;
          out += String.fromCharCode(parseInt(body.slice(i + 3, ue), 16) || 0);
          i = ue;
        } else if (n === "u") { out += String.fromCharCode(parseInt(body.substr(i + 2, 4), 16) || 0); i += 5; }
        else if (n === "n") { out += "\n"; i += 1; }
        else if (n === "t") { out += "\t"; i += 1; }
        else { out += n; i += 1; }
        continue;
      }
      out += ch;
    }
    return out;
  }
  function evalStringExpr(expr) {
    if (typeof expr !== "string") return null;
    expr = expr.trim();
    if (!expr || expr.length > 400) return null;
    if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
      var inner = evalStringExpr(expr.slice(1, -1));
      if (inner !== null) return inner;
    }
    var parts = splitTop(expr, "+");
    if (parts.length > 1) {
      var joined = "";
      for (var p = 0; p < parts.length; p++) {
        var pv = evalStringExpr(parts[p]);
        if (pv === null) return null;
        joined += pv;
      }
      return joined;
    }
    var lit = unquote(expr);
    if (lit !== null) return lit;
    if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
      return Object.prototype.hasOwnProperty.call(stringVars, expr)
        ? stringVars[expr] : null;
    }
    var mm = /^([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])$/.exec(expr);
    if (mm && objectVars[mm[1]]) {
      var key = mm[2] || evalStringExpr(mm[3]);
      if (key !== null && Object.prototype.hasOwnProperty.call(objectVars[mm[1]], key)) {
        return objectVars[mm[1]][key];
      }
      return null;
    }
    mm = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
    if (mm && arrayVars[mm[1]]) return arrayVars[mm[1]][Number(mm[2])] || null;
    mm = /^(\[[\s\S]*\]|[A-Za-z_$][\w$]*)\s*\.\s*join\(\s*([^)]*)\)$/.exec(expr);
    if (mm) {
      var arr = null;
      if (mm[1].charAt(0) === "[") {
        arr = splitTop(mm[1].slice(1, -1), ",").map(evalStringExpr);
      } else arr = arrayVars[mm[1]] || null;
      var sep = mm[2].trim() ? evalStringExpr(mm[2]) : ",";
      if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
      return arr.join(sep);
    }
    mm = /^String\.fromCharCode\(([\d\s,]+)\)$/.exec(expr);
    if (mm) {
      return mm[1].split(",").map(function (n) {
        return String.fromCharCode(Number(n));
      }).join("");
    }
    mm = /^(?:atob|decodeURIComponent|unescape|String)\(([\s\S]+)\)$/.exec(expr);
    if (mm) {
      var arg = evalStringExpr(mm[1]);
      if (arg === null) return null;
      try {
        if (expr.indexOf("atob") === 0) return atob(arg);
        if (expr.indexOf("decodeURIComponent") === 0) return decodeURIComponent(arg);
        if (expr.indexOf("unescape") === 0) return unescape(arg);
        return arg;
      } catch (e) { return null; }
    }
    mm = /^([\s\S]+)\.\s*(slice|substring|substr)\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/.exec(expr);
    if (mm) {
      var base = evalStringExpr(mm[1]);
      if (base === null) return null;
      var a1 = Number(mm[3]), a2 = mm[4] === undefined ? undefined : Number(mm[4]);
      return base[mm[2]](a1, a2);
    }
    mm = /^([\s\S]+)\.\s*replace\(\s*([^,]+),\s*([^)]+)\)$/.exec(expr);
    if (mm) {
      var rb = evalStringExpr(mm[1]), rf = evalStringExpr(mm[2]), rt = evalStringExpr(mm[3]);
      if (rb === null || rf === null || rt === null) return null;
      return rb.replace(rf, rt);
    }
    mm = /^([\s\S]+)\.\s*(toLowerCase|toUpperCase|trim)\(\)$/.exec(expr);
    if (mm) {
      var tb = evalStringExpr(mm[1]);
      return tb === null ? null : tb[mm[2]]();
    }
    mm = /^([\s\S]+)\.\s*concat\(([\s\S]+)\)$/.exec(expr);
    if (mm) {
      var cb = evalStringExpr(mm[1]);
      if (cb === null) return null;
      var cargs = splitTop(mm[2], ",");
      for (var c = 0; c < cargs.length; c++) {
        var cv = evalStringExpr(cargs[c]);
        if (cv === null) return null;
        cb += cv;
      }
      return cb;
    }
    return null;
  }
  var assignScan = /\b([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])\s*([^;\n<]+)/g;
  while ((m = assignScan.exec(src)) !== null) {
    var rhs = m[3].trim();
    if (m[2] === "+=") {
      var add = evalStringExpr(rhs);
      if (add !== null && stringVars[m[1]] !== undefined) stringVars[m[1]] += add;
      else delete stringVars[m[1]];
      continue;
    }
    if (rhs.charAt(0) === "[" && rhs.charAt(rhs.length - 1) === "]") {
      var items = splitTop(rhs.slice(1, -1), ",").map(evalStringExpr);
      if (items.indexOf(null) === -1) arrayVars[m[1]] = items;
      else delete arrayVars[m[1]];
    }
    if (rhs.charAt(0) === "{" && rhs.charAt(rhs.length - 1) === "}") {
      var obj = {}, okObj = true;
      splitTop(rhs.slice(1, -1), ",").forEach(function (pair) {
        var kv = splitTop(pair, ":");
        if (kv.length !== 2) { okObj = false; return; }
        var kk = kv[0].trim().replace(/^['"]|['"]$/g, "");
        var vv = evalStringExpr(kv[1]);
        if (vv === null) { okObj = false; return; }
        obj[kk] = vv;
      });
      if (okObj) objectVars[m[1]] = obj; else delete objectVars[m[1]];
    }
    var sval = evalStringExpr(rhs);
    if (sval !== null) stringVars[m[1]] = sval;
    else delete stringVars[m[1]];
    if (/^[A-Za-z_$][\w$]*$/.test(rhs) && varIds[rhs]) varIds[m[1]] = varIds[rhs];
    else if (/^[A-Za-z_$][\w$]*$/.test(rhs) && checkedIds[rhs]) varIds[m[1]] = rhs;
  }
  var destrRe = /\[\s*([A-Za-z_$][\w$]*)\s*\]\s*=\s*\[\s*([A-Za-z_$][\w$]*)\s*\]/g;
  while ((m = destrRe.exec(src)) !== null) {
    if (varIds[m[2]]) varIds[m[1]] = varIds[m[2]];
    else if (checkedIds[m[2]]) varIds[m[1]] = m[2];
  }
  function sensitiveProp(prop) {
    return prop === "checked" || prop === "defaultChecked"
      || prop === "selected" || prop === "disabled" || prop === "type"
      || prop === "selectedIndex";
  }
  function markProp(receiver, prop, method) {
    if (!sensitiveProp(prop)) return;
    if (prop === "selectedIndex") {
      if (hasOptionChecked) state.generic = true;
      return;
    }
    if (prop === "disabled" && method === "setAttribute") return;
    mark(receiver, prop === "type" ? "type" : "checked");
  }
  var manipRe = /([^\n;{}]{0,120}?)\s*(?:\.\s*(checked|defaultChecked|selected|disabled|type|selectedIndex)\s*=(?!=)|\[\s*['"](checked|defaultChecked|selected|disabled|type)['"]\s*\]\s*=(?!=)|\.\s*(setAttribute|removeAttribute|toggleAttribute)\(\s*['"](checked|selected|disabled|type)['"])/g;
  while ((m = manipRe.exec(src)) !== null) {
    var prop = m[2] || m[3] || m[5];
    var rest = src.slice(m.index + m[0].length, m.index + m[0].length + 48);
    if (prop === "selectedIndex") {
      if (hasOptionChecked) state.generic = true;
      continue;
    }
    if (prop === "type") {
      var typeVal = /^\s*(?:,\s*)?['"]([\w-]+)['"]/.exec(rest);
      if (!typeVal || typeVal[1] === "checkbox" || typeVal[1] === "radio") {
        mark(m[1], "type");
      }
      continue;
    }
    if (prop === "disabled") {
      if (m[4] === "setAttribute") continue;
      if (!m[4] && /^\s*true\b/.test(rest)) continue;
      mark(m[1], "checked");
      continue;
    }
    mark(m[1], "checked");
  }
  var assignRe = /Object\.assign\s*\(([^,]{0,80}),\s*\{[^}]{0,160}\b(checked|selected|disabled|type)\s*:/g;
  while ((m = assignRe.exec(src)) !== null) {
    mark(m[1], m[2] === "type" ? "type" : "checked");
  }
  var reflectRe = /(?:Reflect\.set|Object\.defineProperty)\s*\(([^,]{0,80}),\s*['"](checked|selected|disabled|type)['"]/g;
  while ((m = reflectRe.exec(src)) !== null) {
    mark(m[1], m[2] === "type" ? "type" : "checked");
  }
  var computedRe = /([^\n;{}]{0,120}?)\[\s*([^\]]{1,120})\]\s*=(?![=>])/g;
  while ((m = computedRe.exec(src)) !== null) {
    var cprop = evalStringExpr(m[2]);
    if (cprop !== null) markProp(m[1], cprop, null);
    else if (receiverId(m[1]) && checkedIds[receiverId(m[1])]) {
      state.ids[receiverId(m[1])] = true;
    }
  }
  var attrExprRe = /([^\n;{}]{0,120}?)\.\s*(setAttribute|removeAttribute|toggleAttribute)\(\s*([^,)]{1,120})/g;
  while ((m = attrExprRe.exec(src)) !== null) {
    var aprop = evalStringExpr(m[3]);
    if (aprop !== null) markProp(m[1], aprop, m[2]);
    else if (receiverId(m[1]) && checkedIds[receiverId(m[1])]) {
      state.ids[receiverId(m[1])] = true;
    }
  }
  var reflectExprRe = /(?:Reflect\.set|Object\.defineProperty)\s*\(([^,]{0,80}),\s*([^,)]{1,120})/g;
  while ((m = reflectExprRe.exec(src)) !== null) {
    var rprop = evalStringExpr(m[2]);
    if (rprop !== null) markProp(m[1], rprop, null);
  }
  var assignComputedRe = /Object\.assign\s*\(([^,]{0,80}),\s*\{\s*\[\s*([^\]]{1,120})\]\s*:/g;
  while ((m = assignComputedRe.exec(src)) !== null) {
    var asprop = evalStringExpr(m[2]);
    if (asprop !== null) markProp(m[1], asprop, null);
  }
  if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(src)
    && /['"`][^'"`]{0,200}\b(?:checked|selected|disabled)\b/.test(src)) {
    state.generic = true;
  }
  var fnDefs = [];
  var fnRe = /(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function\s*)?)\s*\(([^)]*)\)\s*(?:=>\s*)?\{/g;
  while ((m = fnRe.exec(src)) !== null) {
    var fname = m[1] || m[2];
    var params = m[3].split(",").map(function (s) {
      return s.trim().split("=")[0].trim();
    }).filter(Boolean);
    var depth = 1, pos = fnRe.lastIndex;
    while (pos < src.length && depth > 0) {
      if (src.charAt(pos) === "{") depth += 1;
      if (src.charAt(pos) === "}") depth -= 1;
      pos += 1;
    }
    fnDefs.push({ name: fname, params: params,
      body: src.slice(fnRe.lastIndex, pos - 1) });
  }
  fnDefs.forEach(function (fn) {
    var uses = [];
    fn.params.forEach(function (param, pi) {
      var esc = param.replace(/\$/g, "\\$");
      var directRe = new RegExp("\\b" + esc
        + "\\s*\\.\\s*(checked|defaultChecked|selected|disabled|type)\\s*=(?!=)");
      var dm = directRe.exec(fn.body);
      if (dm) uses.push({ elemParam: pi, propParam: -1, prop: dm[1] });
      var attrParamRe = new RegExp("([A-Za-z_$][\\w$]*)\\s*\\.\\s*"
        + "(?:setAttribute|removeAttribute|toggleAttribute)\\(\\s*" + esc + "\\b");
      var am = attrParamRe.exec(fn.body);
      if (am) {
        var elemIdx = fn.params.indexOf(am[1]);
        uses.push({ elemParam: elemIdx, propParam: pi, prop: null });
      }
      var compParamRe = new RegExp("([A-Za-z_$][\\w$]*)\\s*\\[\\s*" + esc + "\\s*\\]\\s*=(?!=)");
      var cm = compParamRe.exec(fn.body);
      if (cm) {
        uses.push({ elemParam: fn.params.indexOf(cm[1]), propParam: pi, prop: null });
      }
      var reflectParamRe = new RegExp("(?:Reflect\\.set|Object\\.defineProperty)"
        + "\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*,\\s*" + esc + "\\b");
      var rm = reflectParamRe.exec(fn.body);
      if (rm) {
        uses.push({ elemParam: fn.params.indexOf(rm[1]), propParam: pi, prop: null });
      }
    });
    if (!uses.length) return;
    var callRe = new RegExp("\\b" + fn.name.replace(/\$/g, "\\$")
      + "\\s*\\(([^()]{0,200})\\)", "g");
    var call;
    while ((call = callRe.exec(src)) !== null) {
      if (/function\s*$/.test(src.slice(Math.max(0, call.index - 12), call.index))) continue;
      var args = splitTop(call[1], ",");
      uses.forEach(function (use) {
        var prop = use.prop;
        if (use.propParam >= 0) {
          prop = args[use.propParam] !== undefined
            ? evalStringExpr(args[use.propParam]) : null;
          if (prop === null) {
            if (args[use.propParam] !== undefined
              && /^[A-Za-z_$][\w$]*$/.test(args[use.propParam].trim())) {
              state.generic = true;
            }
            return;
          }
        }
        if (!sensitiveProp(prop)) return;
        var elemArg = use.elemParam >= 0 ? args[use.elemParam] : undefined;
        if (elemArg !== undefined) markProp(elemArg, prop, null);
        else state.generic = true;
      });
    }
  });
  if (/dispatchEvent\s*\([^)]{0,80}['"]click['"]/.test(src)) {
    state.generic = true;
  }
  if (/createElement\(\s*['"]input['"]\s*\)/.test(src)
    || /\b(?:cloneNode|importNode)\s*\(/.test(src) || /\bnew Option\s*\(/.test(src)
    || /(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)[\s\S]{0,400}?(?:type\s*=\s*\\?['"]?(?:checkbox|radio)\b|<option\b)/i.test(src)) {
    state.dynamic = true;
  }
  var moveRe = /\.\s*(?:appendChild|insertBefore|append|prepend|before|after|replaceWith|insertAdjacentElement|cloneNode)\s*\(([^)]{0,160})\)/g;
  while ((m = moveRe.exec(src)) !== null) {
    var argId = receiverId(m[1].replace(/[\s\S]*?([A-Za-z_$][\w$]*)\s*$/, "$1"));
    var directId = receiverId(m[1]);
    if ((argId && checkedIds[argId]) || (directId && checkedIds[directId])) {
      state.dynamic = true;
    }
  }
  var idSetRe = /(?:\.\s*id\s*=\s*|\.\s*setAttribute\(\s*['"]id['"]\s*,\s*)['"]([\w-]+)['"]/g;
  while ((m = idSetRe.exec(src)) !== null) {
    if (checkedIds[m[1]]) state.dynamic = true;
  }
  var classAddRe = /classList\s*\.\s*(?:add|toggle)\(\s*['"]([\w-]+)['"]/g;
  while ((m = classAddRe.exec(src)) !== null) {
    if (checkedClasses[m[1]]) state.dynamic = true;
  }
  return state;
}
function judgeCheckable(el, jsChecked) {
  if (el.tag === "option") return true;
  if (el.tag !== "input") return false;
  var type = (el.attrs.type || "").toLowerCase();
  if (type === "checkbox" || type === "radio") return true;
  return !!(jsChecked && (jsChecked.typeGeneric
    || (el.id && jsChecked.typeIds[el.id])));
}
function judgeCheckedReachable(el, wantChecked, jsChecked) {
  if (!judgeCheckable(el, jsChecked)) return false;
  if (jsChecked && (jsChecked.generic || (el.id && jsChecked.ids[el.id]))) {
    return true;
  }
  var fixed = Object.prototype.hasOwnProperty.call(el.attrs, "disabled");
  if (!fixed) return true;
  var isChecked = Object.prototype.hasOwnProperty.call(el.attrs, "checked")
    || Object.prototype.hasOwnProperty.call(el.attrs, "selected");
  return isChecked === wantChecked;
}
function judgeMatchCompound(compound, el, docCheckable, jsChecked) {
  var rest = "", i = 0;
  while (i < compound.length) {
    if (compound.charAt(i) === ":") {
      var pm = /^::?[a-zA-Z-]+/.exec(compound.slice(i));
      if (pm) {
        var name = pm[0].replace(/^::?/, "").toLowerCase();
        i += pm[0].length;
        var arg = null;
        if (compound.charAt(i) === "(") {
          var depth = 0, start = i;
          while (i < compound.length) {
            if (compound.charAt(i) === "(") depth += 1;
            if (compound.charAt(i) === ")") depth -= 1;
            i += 1;
            if (depth === 0) break;
          }
          arg = compound.slice(start + 1, i - 1);
        }
        if (name === "checked") {
          if (!judgeCheckedReachable(el, true, jsChecked)) return false;
        } else if (name === "not" && arg !== null && /:checked\b/.test(arg)) {
          if (!judgeCheckedReachable(el, false, jsChecked)) return false;
        } else if (name === "has" && arg !== null && /:checked\b/.test(arg)) {
          if (!docCheckable) return false;
        } else if ((name === "is" || name === "where") && arg !== null
          && /:checked\b/.test(arg)
          && !/:(hover|focus|active|visited|link|target|disabled|enabled)\b/.test(arg)) {
          if (!judgeCheckedReachable(el, true, jsChecked)) return false;
        }
        continue;
      }
    }
    rest += compound.charAt(i);
    i += 1;
  }
  var tagM = /^([a-zA-Z][\w-]*|\*)/.exec(rest);
  if (tagM && tagM[1] !== "*" && tagM[1].toLowerCase() !== el.tag) return false;
  var idM = /#([\w-]+)/.exec(rest);
  if (idM && idM[1] !== el.id) return false;
  var classMs = rest.match(/\.([\w-]+)/g) || [];
  for (var k = 0; k < classMs.length; k++) {
    if (el.classes.indexOf(classMs[k].slice(1)) === -1) return false;
  }
  var attrMs = rest.match(/\[([\w-]+)(?:\s*[*^$|~]?=\s*["']?([^"'\]]*)["']?)?\]/g) || [];
  for (var a = 0; a < attrMs.length; a++) {
    var am = /\[([\w-]+)(?:\s*[*^$|~]?=\s*["']?([^"'\]]*)["']?)?\]/.exec(attrMs[a]);
    var attrName = am[1].toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(el.attrs, attrName)) return false;
    if (am[2] !== undefined && el.attrs[attrName] !== am[2]) return false;
  }
  return true;
}
function judgeSplitSelector(selector) {
  var compounds = [], combinators = [], cur = "", depth = 0, quote = "";
  function pushCur() {
    if (cur.trim()) compounds.push(cur.trim());
    cur = "";
  }
  for (var i = 0; i < selector.length; i++) {
    var ch = selector.charAt(i);
    if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === "(" || ch === "[") depth += 1;
    if (ch === ")" || ch === "]") depth -= 1;
    if (depth === 0 && (ch === ">" || ch === "+" || ch === "~")) {
      pushCur();
      combinators.push(ch);
      continue;
    }
    if (depth === 0 && /\s/.test(ch)) {
      var had = cur.trim().length > 0;
      pushCur();
      var rest = selector.slice(i).replace(/^\s+/, "");
      if (had && rest && ">+~".indexOf(rest.charAt(0)) === -1
        && compounds.length === combinators.length + 1) {
        combinators.push(" ");
      }
      continue;
    }
    cur += ch;
  }
  pushCur();
  return { compounds: compounds, combinators: combinators };
}
function judgeMatchSelector(rule, ctx, docCheckable, jsChecked) {
  var parsed = rule.parsed || judgeSplitSelector(rule.selector);
  var compounds = parsed.compounds, combinators = parsed.combinators;
  if (!compounds.length || combinators.length !== compounds.length - 1) return false;
  function matchFrom(idx, node) {
    if (!judgeMatchCompound(compounds[idx], node.el, docCheckable, jsChecked)) return false;
    if (idx === 0) return true;
    var comb = combinators[idx - 1];
    var a, sib;
    if (comb === ">") {
      if (!node.ancestors.length) return false;
      a = node.ancestors[node.ancestors.length - 1];
      return matchFrom(idx - 1, { el: a.el,
        ancestors: node.ancestors.slice(0, -1), prevSiblings: a.prevSiblings });
    }
    if (comb === " ") {
      for (var k = node.ancestors.length - 1; k >= 0; k--) {
        a = node.ancestors[k];
        if (matchFrom(idx - 1, { el: a.el,
          ancestors: node.ancestors.slice(0, k), prevSiblings: a.prevSiblings })) {
          return true;
        }
      }
      return false;
    }
    var prevCount = node.prevCount === undefined
      ? node.prevSiblings.length : node.prevCount;
    if (comb === "+") {
      if (!prevCount) return false;
      sib = node.prevSiblings[prevCount - 1];
      return matchFrom(idx - 1, { el: sib, ancestors: node.ancestors,
        prevSiblings: node.prevSiblings, prevCount: prevCount - 1 });
    }
    for (var s = prevCount - 1; s >= 0; s--) {
      sib = node.prevSiblings[s];
      if (matchFrom(idx - 1, { el: sib, ancestors: node.ancestors,
        prevSiblings: node.prevSiblings, prevCount: s })) return true;
    }
    return false;
  }
  return matchFrom(compounds.length - 1, ctx);
}
function judgeDeclHidden(decls, customs) {
  if (!customs) customs = judgeMergeCustoms({}, decls);
  function vals(prop) { return judgeResolvedValues(decls, prop, customs); }
  function unknown(prop) {
    return !!decls[prop] && vals(prop).some(function (v) {
      return v === JUDGE_UNKNOWN_VALUE || (v !== null && /\battr\(/.test(v));
    });
  }
  function any(prop, test) {
    return vals(prop).some(function (v) { return v !== null && test(v); });
  }
  if (any("display", function (v) { return v === "none"; })) return true;
  if (any("visibility", function (v) {
    return v === "hidden" || v === "collapse";
  })) return true;
  if (any("opacity", function (v) { return parseFloat(v) === 0; })) return true;
  if (any("font-size", function (v) {
    return /^0(px|em|rem|%|pt)?$/.test(v);
  })) return true;
  if (any("font", function (v) {
    return /(^|\s)0(px|em|rem|%|pt)?(\s|\/|$)/.test(v);
  })) return true;
  if (any("color", function (v) {
    return v === "transparent"
      || /^rgba\([^)]*,\s*0(\.0+)?%?\s*\)$/.test(v)
      || /\b(?:rgb|rgba|hsl|hsla)\([^)]*\/\s*0(\.0+)?%?\s*\)$/.test(v);
  })) return true;
  var zeroOrUnknown = function (prop) {
    return vals(prop).some(function (v) {
      return v === JUDGE_UNKNOWN_VALUE || (v !== null && /^0(px|%)?$/.test(v));
    });
  };
  if (decls.width && decls.height
    && zeroOrUnknown("width") && zeroOrUnknown("height")) return true;
  var positioned = vals("position").some(function (v) {
    return v === JUDGE_UNKNOWN_VALUE
      || ["absolute", "fixed", "relative", "sticky"].indexOf(v) !== -1;
  });
  var offscreen = ["left", "top", "text-indent"].some(function (prop) {
    return !!decls[prop] && vals(prop).some(function (v) {
      return v === JUDGE_UNKNOWN_VALUE || (v !== null && parseFloat(v) <= -999);
    });
  });
  if (decls.position && positioned && offscreen) return true;
  if (any("transform", function (v) {
    return /scale[xy]?\(\s*0\s*\)/.test(v);
  })) return true;
  if (any("scale", function (v) { return parseFloat(v) === 0; })) return true;
  if (any("clip-path", function (v) { return /inset\(\s*100%/.test(v); })) {
    return true;
  }
  if (any("content-visibility", function (v) { return v === "hidden"; })) {
    return true;
  }
  var heightZero = ["height", "max-height"].some(function (prop) {
    return !!decls[prop] && zeroOrUnknown(prop);
  });
  var overflowHidden = !!decls.overflow && vals("overflow").some(function (v) {
    return v === JUDGE_UNKNOWN_VALUE || v === "hidden";
  });
  if (heightZero && overflowHidden) return true;
  return ["display", "visibility", "content-visibility", "opacity",
    "font-size", "font", "color", "transform", "scale", "clip-path"]
    .some(unknown);
}
function judgeStripHidden(src) {
  var rules = judgeCssRules(src);
  var propertyDefaults = judgePropertyDefaults(src);
  var jsCustoms = judgeJsCustomProps(src);
  var globalCustoms = judgeGlobalCustoms(src, rules, propertyDefaults);
  judgeAddCustomMap(globalCustoms, jsCustoms.global);
  var hiddenClassNames = {};
  rules.forEach(function (rule) {
    var ruleCustoms = judgeMergeCustoms(globalCustoms, rule.decls);
    if (judgeDeclHidden(rule.decls, ruleCustoms)
      || judgeDeclsUnknown(rule.decls, ruleCustoms)) {
      (rule.selector.match(/\.([\w-]+)/g) || []).forEach(function (c) {
        hiddenClassNames[c.slice(1)] = true;
      });
    }
  });
  var jsChecked = judgeJsCheckedState(src, rules);
  var jsUnknownStyle = judgeJsUnknownStyle(src);
  var jsUnknownAttr = judgeJsUnknownAttr(src, hiddenClassNames);
  var dynamicTargets = [];
  if (jsChecked.dynamic) {
    rules.forEach(function (rule) {
      if (rule.cond === 2 || !/:checked\b/.test(rule.selector)
        || !judgeDeclHidden(rule.decls,
          judgeMergeCustoms(globalCustoms, rule.decls))) return;
      var compounds = rule.parsed.compounds;
      dynamicTargets.push({ compound: compounds[compounds.length - 1],
        decls: rule.decls });
    });
  }
  var jsHiddenIds = {}, jsShownIds = {}, jsHiddenClasses = {};
  var jsHiddenTags = {}, jsGenericHide = false, jsDetailsClosed = false;
  var m;
  var targetRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*\.\s*(?:style\s*\.\s*(display|visibility|opacity)\s*=\s*['"]([^'"]*)['"]|hidden\s*=\s*(true|false)|classList\s*\.\s*(add|remove|toggle)\(\s*['"]([^'"]+)['"]|setAttribute\(\s*['"]hidden['"]|removeAttribute\(\s*['"]hidden['"])/g;
  while ((m = targetRe.exec(src)) !== null) {
    var id = m[1] || m[2] || m[3];
    if (!id || id === "document" || id === "window") continue;
    if (m[4]) {
      var isHide = (m[4] === "display" && m[5] === "none")
        || (m[4] === "visibility" && m[5] === "hidden")
        || (m[4] === "opacity" && parseFloat(m[5]) === 0);
      if (isHide) jsHiddenIds[id] = true; else jsShownIds[id] = true;
    } else if (m[6]) {
      if (m[6] === "true") jsHiddenIds[id] = true; else jsShownIds[id] = true;
    } else if (m[7]) {
      if (m[7] === "add" && hiddenClassNames[m[8]]) jsHiddenIds[id] = true;
      if (m[7] === "remove" && hiddenClassNames[m[8]]) jsShownIds[id] = true;
      if (m[7] === "toggle") jsShownIds[id] = true;
    } else if (m[0].indexOf("setAttribute") !== -1) {
      jsHiddenIds[id] = true;
    } else {
      jsShownIds[id] = true;
    }
  }
  var classHideRe = /(?:getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\)|querySelectorAll\(\s*['"]\.([\w-]+)['"]\s*\))[\s\S]{0,240}?style\s*\.\s*display\s*=\s*['"]none['"]/g;
  while ((m = classHideRe.exec(src)) !== null) {
    jsHiddenClasses[m[1] || m[2]] = true;
  }
  var bulkRe = /(?:querySelectorAll|getElementsByClassName|getElementsByTagName)\(\s*['"]([^'"]+)['"]\s*\)[\s\S]{0,400}?(?:\.hidden\s*=\s*true|style\s*\.\s*(?:display\s*=\s*['"]none['"]|visibility\s*=\s*['"]hidden['"]|opacity\s*=\s*['"]?0)|classList\s*\.\s*(?:add|toggle)\(\s*(?:['"]([\w-]+)['"]|[^)'"])|setAttribute\(\s*['"]hidden['"]|\[\s*[^\]]+\]\s*=)/g;
  while ((m = bulkRe.exec(src)) !== null) {
    var sel = m[1].trim();
    if (m[2] && !hiddenClassNames[m[2]]) continue;
    if (/^\.[\w-]+$/.test(sel)) jsHiddenClasses[sel.slice(1)] = true;
    else if (/^[a-zA-Z][\w-]*$/.test(sel)) jsHiddenTags[sel.toLowerCase()] = true;
    else jsGenericHide = true;
  }
  var bulkVarRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:querySelectorAll|getElementsByClassName|getElementsByTagName)\(\s*['"]([^'"]+)['"]\s*\)/g;
  var bulkVars = {};
  while ((m = bulkVarRe.exec(src)) !== null) bulkVars[m[1]] = m[2].trim();
  Object.keys(bulkVars).forEach(function (v) {
    var useRe = new RegExp("\\b" + v + "\\b[\\s\\S]{0,400}?(?:\\.hidden\\s*=\\s*true|style\\s*\\.\\s*display\\s*=\\s*['\"]none['\"]|classList\\s*\\.\\s*(?:add|toggle)\\(\\s*(?:['\"]([\\w-]+)['\"]|[^)'\"])|setAttribute\\(\\s*['\"]hidden['\"]|\\[\\s*[^\\]]+\\]\\s*=)");
    var um = useRe.exec(src);
    if (!um || (um[1] && !hiddenClassNames[um[1]])) return;
    var sel2 = bulkVars[v];
    if (/^\.[\w-]+$/.test(sel2)) jsHiddenClasses[sel2.slice(1)] = true;
    else if (/^[a-zA-Z][\w-]*$/.test(sel2)) jsHiddenTags[sel2.toLowerCase()] = true;
    else jsGenericHide = true;
  });
  var runtimeClassRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*(?:\?\.)?\s*\.\s*classList\s*\.\s*(?:add|toggle)\(\s*(?![\'"])/g;
  while ((m = runtimeClassRe.exec(src)) !== null) {
    var rid = m[1] || m[2] || m[3];
    if (rid && rid !== "document" && rid !== "window") jsHiddenIds[rid] = true;
  }
  if (/classList\s*\.\s*(?:add|toggle)\(\s*(?![\'"])/.test(src)
    && !Object.keys(jsHiddenIds).length) jsGenericHide = true;
  var proxyRe = /new\s+Proxy\(\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|([A-Za-z_$][\w$]*))[\s\S]{0,200}?\)\s*(?:\.\s*hidden\s*=\s*true|\.\s*style\s*\.\s*display\s*=\s*['"]none['"]|\[\s*[^\]]+\]\s*=)/g;
  while ((m = proxyRe.exec(src)) !== null) {
    var pid = m[1] || m[2] || m[3];
    if (pid) jsHiddenIds[pid] = true;
  }
  var withRe = /\bwith\s*\(\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|([A-Za-z_$][\w$]*))\s*\)\s*\{[\s\S]{0,300}?(?:\bhidden\s*=\s*true|style\s*\.\s*display\s*=\s*['"]none['"])/g;
  while ((m = withRe.exec(src)) !== null) {
    var wid = m[1] || m[2] || m[3];
    if (wid) jsHiddenIds[wid] = true;
  }
  var destRe = /\{\s*style\s*(?::\s*([A-Za-z_$][\w$]*))?\s*\}\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))/g;
  while ((m = destRe.exec(src)) !== null) {
    var sv = m[1] || "style", did = m[2] || m[3];
    var useStyleRe = new RegExp("\\b" + sv + "\\s*\\.\\s*(?:display\\s*=\\s*['\"]none['\"]|visibility\\s*=\\s*['\"]hidden['\"]|opacity\\s*=\\s*['\"]?0|setProperty\\(\\s*['\"](?:display|visibility)['\"]\\s*,\\s*['\"](?:none|hidden)['\"])");
    if (useStyleRe.test(src)) jsHiddenIds[did] = true;
  }
  if (/removeAttribute\(\s*['"]open['"]\s*\)|\.open\s*=\s*false/.test(src)) {
    jsDetailsClosed = true;
  }
  var voidTags = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1,
    input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
  var tagRe = /<\/?[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>/g;
  var docCheckable = /<input\b[^>]*\btype\s*=\s*["']?(checkbox|radio)\b/i.test(src)
    || /<option\b/i.test(src) || jsChecked.dynamic || jsChecked.generic
    || jsChecked.typeGeneric || Object.keys(jsChecked.typeIds).length > 0;
  var out = "", last = 0, stack = [], rootChildren = [];
  function skipping() {
    return stack.length > 0 && stack[stack.length - 1].skip;
  }
  while ((m = tagRe.exec(src)) !== null) {
    if (!skipping()) out += src.slice(last, m.index);
    last = m.index + m[0].length;
    var raw = m[0];
    var nameM = /^<\/?\s*([a-zA-Z][\w-]*)/.exec(raw);
    var tag = nameM[1].toLowerCase();
    var afterName = raw.charAt(nameM[0].length);
    if (raw.charAt(1) !== "/" && afterName && !/[\s/>]/.test(afterName)) {
      if (!skipping()) out += raw;
      continue;
    }
    if (raw.charAt(1) === "/") {
      var foundAt = -1;
      for (var s = stack.length - 1; s >= 0; s--) {
        if (stack[s].tag === tag) { foundAt = s; break; }
      }
      var wasSkipping = skipping();
      if (foundAt >= 0) stack.length = foundAt;
      if (!wasSkipping && !skipping()) out += raw;
      continue;
    }
    var attrs = {};
    var attrRe = /([a-zA-Z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
    var attrText = raw.slice(nameM[0].length, -1), am;
    while ((am = attrRe.exec(attrText)) !== null) {
      attrs[am[1].toLowerCase()] = am[2] !== undefined ? am[2]
        : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : "";
    }
    var el = { tag: tag, id: attrs.id || "",
      classes: (attrs["class"] || "").split(/\s+/).filter(Boolean), attrs: attrs };
    var parent = stack[stack.length - 1];
    var prevSiblings = parent ? parent.childrenEls.slice() : rootChildren.slice();
    if (parent) parent.childrenEls.push(el); else rootChildren.push(el);
    var hidden = false;
    if (tag === "template" || tag === "noscript") hidden = true;
    if ((tag === "script" || tag === "style") && attrs.type
      && judgeAttrEnumBad(tag, "type", attrs.type)) hidden = true;
    if (rules.externalUnknown && tag !== "script" && tag !== "style" && tag !== "link") hidden = true;
    if (tag === "input" && (attrs.type || "").toLowerCase() === "hidden") hidden = true;
    if (parent && parent.suppressChildren && tag !== "summary"
      && !parent.inSummary) hidden = true;
    if (jsUnknownStyle.generic && tag !== "script" && tag !== "style"
      && tag !== "link") hidden = true;
    if (el.id && jsUnknownStyle.ids[el.id] && tag !== "script"
      && tag !== "style") hidden = true;
    if (jsUnknownAttr.generic && tag !== "script" && tag !== "style"
      && tag !== "link") hidden = true;
    if (el.id && jsUnknownAttr.ids[el.id] && tag !== "script"
      && tag !== "style") hidden = true;
    if (el.classes.some(function (c) { return jsUnknownAttr.classes[c]; })
      && tag !== "script" && tag !== "style") hidden = true;
    var inheritedCustoms = parent && parent.customs
      ? judgeCloneCustoms(parent.customs) : judgeCloneCustoms(globalCustoms);
    Object.keys(propertyDefaults.nonInherit).forEach(function (name) {
      if (propertyDefaults.defaults[name]) {
        inheritedCustoms[name] = propertyDefaults.defaults[name].slice();
      } else {
        delete inheritedCustoms[name];
      }
    });
    var frameCustoms = inheritedCustoms;
    if (!hidden && tag !== "script" && tag !== "style") {
      var decls = {};
      var matched = rules.filter(function (rule) {
        return judgeMatchSelector(rule,
          { el: el, ancestors: stack, prevSiblings: prevSiblings },
          docCheckable, jsChecked);
      }).sort(function (a, b) {
        return a.spec - b.spec || a.order - b.order;
      });
      matched.filter(function (rule) { return !rule.cond; })
        .forEach(function (rule) {
          Object.keys(rule.decls).forEach(function (prop) {
            decls[prop] = rule.decls[prop];
          });
        });
      var inlineProps = {};
      if (attrs.style) {
        var inline = judgeParseDecls(attrs.style);
        Object.keys(inline).forEach(function (prop) {
          inlineProps[prop] = true;
          if (!(decls[prop] && decls[prop].important && !inline[prop].important)) {
            decls[prop] = inline[prop];
          }
        });
      }
      var customs = judgeMergeCustoms(inheritedCustoms, decls);
      matched.filter(function (rule) { return rule.cond === 1; })
        .forEach(function (rule) {
          customs = judgeMergeCustoms(customs, rule.decls, true);
        });
      if (el.id && jsCustoms.ids[el.id]) {
        judgeAddCustomMap(customs, jsCustoms.ids[el.id]);
      }
      el.classes.forEach(function (c) {
        if (jsCustoms.classes[c]) judgeAddCustomMap(customs, jsCustoms.classes[c]);
      });
      judgeAddCustomMap(customs, jsCustoms.generic);
      frameCustoms = customs;
      if (judgeDeclHidden(decls, customs)
        || judgeDeclsUnknown(decls, customs)) hidden = true;
      if (!hidden) {
        var condGroups = {};
        matched.filter(function (rule) { return rule.cond === 1; })
          .forEach(function (rule) {
            (condGroups[rule.group] = condGroups[rule.group] || []).push(rule);
          });
        Object.keys(condGroups).forEach(function (groupKey) {
          if (hidden) return;
          var condDecls = {};
          Object.keys(decls).forEach(function (prop) {
            condDecls[prop] = decls[prop];
          });
          condGroups[groupKey].forEach(function (rule) {
            Object.keys(rule.decls).forEach(function (prop) {
              if (inlineProps[prop] && !rule.decls[prop].important) return;
              if (condDecls[prop] && condDecls[prop].important
                && !rule.decls[prop].important) return;
              condDecls[prop] = rule.decls[prop];
            });
          });
          var condCustoms = judgeMergeCustoms(customs, condDecls, true);
          if (judgeDeclHidden(condDecls, condCustoms)
            || judgeDeclsUnknown(condDecls, condCustoms)) {
            hidden = true;
          }
        });
      }
      if (Object.prototype.hasOwnProperty.call(attrs, "hidden")
        && !(decls.display && judgeResolvedValues(decls, "display", customs)
          .every(function (v) {
            return v !== null && v !== JUDGE_UNKNOWN_VALUE && v !== "none";
          }))) hidden = true;
      if (Object.keys(attrs).some(function (a) {
        return !judgeKnownHtmlAttr(a) || judgeAttrEnumBad(tag, a, attrs[a]);
      })) hidden = true;
      if (Object.prototype.hasOwnProperty.call(attrs, "popover")) hidden = true;
      if (tag === "dialog"
        && !Object.prototype.hasOwnProperty.call(attrs, "open")) hidden = true;
      if (el.id && jsHiddenIds[el.id] && !jsShownIds[el.id]) hidden = true;
        if (jsGenericHide || jsHiddenTags[tag]) hidden = true;
        if (tag === "details" && jsDetailsClosed) hidden = true;
        if (el.classes.some(function (c) { return jsHiddenClasses[c]; })) hidden = true;
      dynamicTargets.forEach(function (target) {
        if (hidden) return;
        if (!judgeMatchCompound(target.compound, el, true, jsChecked)) return;
        var inlineDecls = attrs.style ? judgeParseDecls(attrs.style) : {};
        if (inlineDecls.display
          && judgeResolvedValues(inlineDecls, "display", customs)
            .every(function (v) {
              return v !== null && v !== JUDGE_UNKNOWN_VALUE && v !== "none";
            })
          && !(target.decls.display && target.decls.display.important)) return;
        hidden = true;
      });
    }
    if (voidTags[tag]) {
      if (!hidden && !skipping()) out += raw;
      continue;
    }
    var frame = { tag: tag, el: el, prevSiblings: prevSiblings, childrenEls: [],
      customs: frameCustoms,
      skip: hidden || skipping(),
      suppressChildren: tag === "details"
        && !Object.prototype.hasOwnProperty.call(attrs, "open"),
      inSummary: !!(parent && (parent.inSummary
        || (parent.suppressChildren && tag === "summary"))) };
    if (frame.suppressChildren && parent && parent.inSummary) {
      frame.suppressChildren = false;
    }
    stack.push(frame);
    if (!frame.skip) out += raw;
  }
  if (!skipping()) out += src.slice(last);
  return out;
}
export function judgeNormalize(code, course) {
  var src = stripComments(code, course);
  src = judgeBlankSuspiciousStrings(src, course);
  if (course !== "web") {
    var lines = src.split("\n"), kept = [], deadIndent = -1;
    lines.forEach(function (line) {
      var indent = line.length - line.replace(/^\s+/, "").length;
      if (deadIndent >= 0 && line.trim() && indent > deadIndent) return;
      deadIndent = -1;
      if (/^\s*if\s+False\s*:/.test(line)) { deadIndent = indent; return; }
      kept.push(line);
    });
    src = kept.join("\n");
  } else {
    src = src.replace(/if\s*\(\s*false\s*\)\s*\{[^}]*\}/g, "");
    src = judgeStripHidden(src);
    src = src.replace(/(href\s*=\s*["'])data:[^"']*(["'])/gi, "$1$2")
      .replace(/(@import\s+(?:url\(\s*)?["'])data:[^"']*(["'])/gi, "$1$2");
  }
  return src;
}
export function migrateOwnPatch(collection, fields, claims) {
  const f = fields || {};
  const patch = {};
  for (const [key, current] of [["tenantId", claims.tenantId], ["schoolId", claims.schoolId]]) {
    const existing = f[key];
    if (existing === undefined
      || (typeof existing.stringValue === "string" && existing.stringValue === "")) {
      patch[key] = current;
    } else if (existing.stringValue !== current) {
      return null;
    }
  }
  if (collection !== "works" && collection !== "submissions"
    && f.classIds === undefined) {
    patch.classIds = claims.classIds;
  }
  return patch;
}
async function writeAudit(env, accessToken, event, claims, detail) {
  try {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    await fsWrite(env, accessToken, "auditLogs/" + id, {
      event, uid: claims.sub || "", role: claims.role || "",
      schoolId: claims.schoolId || "", tenantId: claims.tenantId || "",
      detail: String(detail || "").slice(0, 200), createdAt: new Date().toISOString()
    }, true);
  } catch (e) { console.error("audit write failed", event); }
}
async function handleJudge(pathname, request, body, env, origin) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ ok: false, error: "invalid-token" }, 401, origin);
  const claims = await verifyIdToken(auth.slice(7), requireEnv(env, "GAKUCODE_PROJECT_ID"));
  if (claims.gakucodeContract !== true || !ALLOWED_ROLES.includes(claims.role)
    || !isValidId(claims.tenantId || "") || !isValidId(claims.schoolId || "")
    || !Array.isArray(claims.classIds) || claims.classIds.length > MAX_CLASS_IDS
    || claims.classIds.some((id) => !isValidId(id))) {
    return json({ ok: false, error: "no-contract" }, 403, origin);
  }
  if (await isRevoked(env, claims.sub, claims.tenantId)) {
    return json({ ok: false, error: "no-contract" }, 403, origin);
  }
  const uidLimit = pathname.startsWith("/teacher/") ? 60 : 120;
  if (!checkRateLimit(pathname.split("/")[1] + ":uid:" + claims.sub, uidLimit)) {
    return json({ ok: false, error: "rate-limited" }, 429, origin);
  }
  if (pathname === "/session/refresh") {
    const boardProjectId = requireEnv(env, "GAKUBOARD_PROJECT_ID");
    const boardToken = await getServiceAccountToken(env);
    const profile = await readProfile(env, boardToken, boardProjectId, claims.sub);
    if (!profile || !(await isContracted(env, boardToken, boardProjectId, profile))
      || await isRevoked(env, claims.sub, profile.tenantId)
      || !ALLOWED_ROLES.includes(profile.role)) {
      console.warn("session refresh denied", profile ? profile.tenantId : "no-profile");
      return json({ ok: false, error: "no-contract", message: "GakuCode の契約が有効ではありません。" }, 403, origin);
    }
    const customClaims = fitCustomClaims({
      tenantId: profile.tenantId, schoolId: profile.schoolId,
      classIds: profile.classIds,
      classNames: await readClassNames(env, boardToken, boardProjectId, profile),
      role: profile.role, gakucodeContract: true,
      email: cleanEmail(profile.email), name: cleanName(profile.displayName)
    });
    const customToken = await mintCustomToken(env, claims.sub, customClaims);
    return json({ ok: true, customToken, claims: customClaims }, 200, origin);
  }
  const accessToken = await getCodeServiceAccountToken(env);
  if (pathname.startsWith("/teacher/")) {
    return await handleTeacher(pathname, body, claims, env, accessToken, origin);
  }
  const nowIso = new Date().toISOString();
  const base = { uid: claims.sub, schoolId: claims.schoolId, tenantId: claims.tenantId,
    classIds: claims.classIds };
  if (pathname === "/judge/migrate-own") {
    let patched = 0;
    let skipped = 0;
    for (const collection of ["progress", "quizResults", "typingResults", "works", "submissions"]) {
      const docs = await fsQueryCode(env, accessToken, collection, "uid", claims.sub, 200);
      for (const doc of docs) {
        const patch = migrateOwnPatch(collection, doc.fields, claims);
        if (patch === null) { skipped += 1; continue; }
        if (Object.keys(patch).length) {
          await fsWrite(env, accessToken,
            collection + "/" + doc.name.split("/").pop(), patch);
          patched += 1;
        }
      }
    }
    return json({ ok: true, patched, skipped }, 200, origin);
  }
  if (pathname === "/judge/progress" || pathname === "/judge/quiz") {
    const lesson = LESSON_CHECKS[body.lessonId];
    if (!lesson) return json({ ok: false, error: "invalid-lesson" }, 400, origin);
    if (pathname === "/judge/progress") {
      if (typeof body.code !== "string" || body.code.length > 20000) {
        return json({ ok: false, error: "invalid-code" }, 400, origin);
      }
      const passed = new RegExp(lesson.check).test(
        judgeNormalize(body.code, lesson.course === "python" ? "python" : "web"));
      if (!passed) return json({ ok: false, error: "not-cleared" }, 422, origin);
      await fsWrite(env, accessToken, "progress/" + claims.sub + "_" + body.lessonId,
        { ...base, course: lesson.course, lessonId: body.lessonId, done: true, updatedAt: nowIso });
      return json({ ok: true, done: true }, 200, origin);
    }
    if (!Number.isInteger(body.answerIndex) || body.answerIndex < 0 || body.answerIndex > 10) {
      return json({ ok: false, error: "invalid-answer" }, 400, origin);
    }
    const existing = await fsGetCode(env, accessToken, "quizResults/" + claims.sub + "_" + body.lessonId);
    if (existing) {
      const correct = !!(existing.fields && existing.fields.correct && existing.fields.correct.booleanValue);
      return json({ ok: true, correct, lessonId: body.lessonId }, 200, origin);
    }
    const correct = body.answerIndex === lesson.answerIndex;
    try {
      await fsWrite(env, accessToken, "quizResults/" + claims.sub + "_" + body.lessonId,
        { ...base, lessonId: body.lessonId, course: lesson.course, correct, updatedAt: nowIso }, true);
    } catch (e) {
      if (!e || e.code !== "already-exists") throw e;
      const first = await fsGetCode(env, accessToken, "quizResults/" + claims.sub + "_" + body.lessonId);
      if (!first) throw e;
      const firstCorrect = !!(first && first.fields && first.fields.correct
        && first.fields.correct.booleanValue);
      return json({ ok: true, correct: firstCorrect, lessonId: body.lessonId }, 200, origin);
    }
    return json({ ok: true, correct, lessonId: body.lessonId }, 200, origin);
  }
  const r = body;
  const ints = ["total", "correct", "miss", "accuracy", "speed"];
  if (ints.some((k) => !Number.isInteger(r[k]) || r[k] < 0 || r[k] > 100000)
    || r.correct + r.miss !== r.total || r.accuracy > 100 || r.speed > 2000
    || !["S", "A", "B", "C", "D", "E"].includes(r.rank)) {
    return json({ ok: false, error: "invalid-typing" }, 400, origin);
  }
  if (r.speed !== r.total || r.total > 1000) {
    return json({ ok: false, error: "invalid-typing" }, 400, origin);
  }
  const score = r.speed * r.accuracy;
  const rankOk = r.total === 0 ? (r.accuracy === 0 && r.speed === 0 && r.rank === "E")
    : r.speed > 0 && Math.abs(r.accuracy * r.total - r.correct * 100) <= r.total
      && (r.rank === "S" ? score >= 21950 : r.rank === "A" ? score >= 16950 && score < 21950
        : r.rank === "B" ? score >= 11950 && score < 16950
        : r.rank === "C" ? score >= 7950 && score < 11950
        : r.rank === "D" ? score >= 4450 && score < 7950 : score < 4450);
  if (!rankOk) return json({ ok: false, error: "invalid-typing" }, 400, origin);
  const docs = await fsQueryCode(env, accessToken, "typingResults", "uid", claims.sub, 200);
  const times = docs.map((d) => (d.fields.createdAt || {}).stringValue || "").sort();
  if (times.length && Date.now() - Date.parse(times[times.length - 1]) < 55000) {
    return json({ ok: false, error: "too-frequent" }, 429, origin);
  }
  const docId = claims.sub + "_" + Date.now();
  await fsWrite(env, accessToken, "typingResults/" + docId,
    { ...base, total: r.total, correct: r.correct, miss: r.miss,
      accuracy: r.accuracy, speed: r.speed, rank: r.rank, createdAt: nowIso });
  const sorted = docs.slice().sort((a, b) =>
    String((b.fields.createdAt || {}).stringValue || "").localeCompare(
      String((a.fields.createdAt || {}).stringValue || "")));
  for (const extra of sorted.slice(49)) await fsDeleteCode(env, accessToken, extra.name);
  return json({ ok: true }, 200, origin);
}

function fsDecode(v) {
  if (!v || typeof v !== "object") return null;
  if (typeof v.stringValue === "string") return v.stringValue;
  if (typeof v.booleanValue === "boolean") return v.booleanValue;
  if (typeof v.integerValue === "string") return Number(v.integerValue);
  if (typeof v.doubleValue === "number") return v.doubleValue;
  if (typeof v.timestampValue === "string") return v.timestampValue;
  if (v.arrayValue && Array.isArray(v.arrayValue.values)) return v.arrayValue.values.map(fsDecode);
  if ("nullValue" in v) return null;
  return null;
}
function docRow(doc, fields) {
  const f = doc.fields || {};
  const row = { id: String(doc.name || "").split("/").pop() };
  for (const k of fields) if (f[k] !== undefined) row[k] = fsDecode(f[k]);
  return row;
}
async function handleTeacher(pathname, body, claims, env, accessToken, origin) {
  const isAdmin = claims.role === "school_admin" || claims.role === "tenant_admin";
  if (claims.role !== "teacher" && !isAdmin) {
    return json({ ok: false, error: "forbidden" }, 403, origin);
  }
  const inScope = (row) => row.schoolId === claims.schoolId
    && row.tenantId === claims.tenantId
    && (isAdmin || (Array.isArray(row.classIds)
      && row.classIds.some((c) => claims.classIds.includes(c))));
  if (pathname.startsWith("/teacher/assignment-")) {
    return await handleAssignment(pathname, body, claims, env, accessToken, origin, isAdmin);
  }
  if (pathname === "/teacher/overview") {
    const progressResult = await fsQueryAllCode(env, accessToken, "progress", "schoolId", claims.schoolId, 5000, 20000);
    const profileResult = await fsQueryAllCode(env, accessToken, "profiles", "schoolId", claims.schoolId, 1000, 5000);
    const progress = progressResult.docs
      .map((d) => docRow(d, ["uid", "schoolId", "tenantId", "classIds", "course", "lessonId", "done", "updatedAt", "createdAt"]))
      .filter(inScope);
    const profiles = profileResult.docs
      .map((d) => docRow(d, ["schoolId", "tenantId", "classIds", "role", "displayName"]))
      .filter(inScope)
      .map((r) => ({ ...r, uid: r.id }));
    return json({ ok: true, progress, profiles,
      truncated: { progress: progressResult.truncated, profiles: profileResult.truncated },
      limits: { progress: 20000, profiles: 5000 } }, 200, origin);
  }
  if (pathname === "/teacher/deleted-submissions") {
    const result = await fsQueryAllCode(env, accessToken, "submissions", "schoolId", claims.schoolId, 1000, 5000);
    const scoped = result.docs
      .map((d) => docRow(d, ["assignmentId", "uid", "schoolId", "tenantId", "classId",
        "assignmentTitle", "status", "code", "teacherComment", "updatedAt"]))
      .filter((r) => r.schoolId === claims.schoolId && r.tenantId === claims.tenantId
        && typeof r.assignmentId === "string" && isValidId(r.assignmentId)
        && (isAdmin || (typeof r.classId === "string" && claims.classIds.includes(r.classId))))
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    const assignmentIds = [...new Set(scoped.map((r) => r.assignmentId))];
    const checkedIds = assignmentIds.slice(0, 200);
    const existing = new Set();
    for (const assignmentId of checkedIds) {
      if (await fsGetCode(env, accessToken, "assignments/" + assignmentId)) existing.add(assignmentId);
    }
    const orphans = scoped.filter((r) => checkedIds.includes(r.assignmentId) && !existing.has(r.assignmentId));
    const rows = orphans.slice(0, 500);
    return json({ ok: true, rows,
      truncated: result.truncated || assignmentIds.length > checkedIds.length || orphans.length > rows.length },
      200, origin);
  }
  const targetUid = body && typeof body.uid === "string" ? body.uid : "";
  if (!isValidId(targetUid)) return json({ ok: false, error: "invalid-request" }, 400, origin);
  const profileDoc = await fsGetCode(env, accessToken, "profiles/" + targetUid);
  if (!profileDoc) return json({ ok: false, error: "forbidden" }, 403, origin);
  const profile = docRow(profileDoc, ["schoolId", "tenantId", "classIds", "role"]);
  if (!inScope(profile)) return json({ ok: false, error: "forbidden" }, 403, origin);
  const docs = await fsQueryCode(env, accessToken, "typingResults", "uid", targetUid, 200);
  const rows = docs
    .map((d) => docRow(d, ["uid", "schoolId", "tenantId", "classIds", "total", "correct", "miss", "accuracy", "speed", "rank", "createdAt"]))
    .filter((r) => r.uid === targetUid && r.schoolId === claims.schoolId && r.tenantId === claims.tenantId)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, 50);
  return json({ ok: true, rows }, 200, origin);
}


export function validateAssignmentInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const classId = typeof body.classId === "string" ? body.classId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const course = body.course;
  const lessonFrom = body.lessonFrom == null ? null : body.lessonFrom;
  const lessonTo = body.lessonTo == null ? null : body.lessonTo;
  const dueDate = typeof body.dueDate === "string" ? body.dueDate : "";
  if (!isValidId(classId) || !title || title.length > 200
    || (course !== "web" && course !== "python")
    || (lessonFrom !== null && (!Number.isInteger(lessonFrom) || lessonFrom < 1 || lessonFrom > 100))
    || (lessonTo !== null && (!Number.isInteger(lessonTo) || lessonTo < 1 || lessonTo > 100))
    || (lessonFrom !== null && lessonTo !== null && lessonFrom > lessonTo)
    || (dueDate !== "" && !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(dueDate))) return null;
  if (dueDate) {
    const d = new Date(dueDate + "T00:00:00Z");
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== dueDate) return null;
  }
  return { classId, title, course, lessonFrom, lessonTo, dueDate };
}
async function classExists(env, claims, classId) {
  const boardProjectId = requireEnv(env, "GAKUBOARD_PROJECT_ID");
  const boardToken = await getServiceAccountToken(env);
  const doc = await firestoreGet(boardToken, boardProjectId,
    (env.CLASS_COLLECTION || "classes") + "/" + classId);
  if (!doc) return false;
  const f = doc.fields || {};
  return fieldString(f, "schoolId") === claims.schoolId
    && fieldString(f, "tenantId") === claims.tenantId;
}
async function handleAssignment(pathname, body, claims, env, accessToken, origin, isAdmin) {
  const nowIso = new Date().toISOString();
  if (pathname === "/teacher/assignment-create") {
    const input = validateAssignmentInput(body);
    if (!input) return json({ ok: false, error: "invalid-assignment" }, 400, origin);
    if (!isAdmin && !claims.classIds.includes(input.classId)) {
      return json({ ok: false, error: "forbidden" }, 403, origin);
    }
    if (!(await classExists(env, claims, input.classId))) {
      console.warn("assignment to nonexistent class denied", claims.schoolId);
      return json({ ok: false, error: "class-not-found", message: "クラスが見つかりません。" }, 403, origin);
    }
    const record = { schoolId: claims.schoolId, tenantId: claims.tenantId,
      ...input, createdBy: claims.sub, createdAt: nowIso };
    for (let attempt = 0; attempt < 3; attempt++) {
      const id = Array.from(crypto.getRandomValues(new Uint8Array(20)),
        (b) => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[b % 62]).join("");
      try {
        await fsWrite(env, accessToken, "assignments/" + id, record, true);
        await writeAudit(env, accessToken, "assignment-create", claims, id);
        return json({ ok: true, assignment: { id, ...record } }, 200, origin);
      } catch (e) { if (!e || e.code !== "already-exists") throw e; }
    }
    return json({ ok: false, error: "server-error" }, 500, origin);
  }
  const assignmentId = body && typeof body.id === "string" ? body.id : "";
  if (!isValidId(assignmentId)) return json({ ok: false, error: "invalid-request" }, 400, origin);
  const existingDoc = await fsGetCode(env, accessToken, "assignments/" + assignmentId);
  if (!existingDoc) return json({ ok: false, error: "not-found" }, 404, origin);
  const existing = docRow(existingDoc,
    ["schoolId", "tenantId", "classId", "title", "course", "lessonFrom", "lessonTo", "dueDate", "createdBy", "createdAt"]);
  if (existing.schoolId !== claims.schoolId || existing.tenantId !== claims.tenantId
    || (!isAdmin && !claims.classIds.includes(existing.classId))) {
    return json({ ok: false, error: "forbidden" }, 403, origin);
  }
  if (pathname === "/teacher/assignment-update") {
    const input = validateAssignmentInput({ ...body, classId: existing.classId });
    if (!input) return json({ ok: false, error: "invalid-assignment" }, 400, origin);
    if (input.dueDate && input.dueDate !== existing.dueDate) {
      const dueEnd = Date.parse(input.dueDate + "T14:59:59Z");
      if (Date.now() > dueEnd) return json({ ok: false, error: "invalid-assignment" }, 400, origin);
    }
    const patch = { title: input.title, course: input.course,
      lessonFrom: input.lessonFrom, lessonTo: input.lessonTo,
      dueDate: input.dueDate, updatedAt: nowIso };
    await fsWrite(env, accessToken, "assignments/" + assignmentId, patch);
    await writeAudit(env, accessToken, "assignment-update", claims, assignmentId);
    return json({ ok: true, assignment: { id: assignmentId, ...existing, ...patch } }, 200, origin);
  }
  const subs = await fsQueryCode(env, accessToken, "submissions", "assignmentId", assignmentId, 1001);
  if (subs.length > 1000) {
    return json({ ok: false, error: "too-many-submissions",
      message: "提出が多すぎるため削除できません。管理者に確認してください。" }, 409, origin);
  }
  for (const doc of subs) {
    const row = docRow(doc, ["schoolId", "tenantId", "classId", "assignmentTitle"]);
    if (row.schoolId !== claims.schoolId || row.tenantId !== claims.tenantId) continue;
    if (row.classId !== existing.classId || row.assignmentTitle !== existing.title) {
      await fsWrite(env, accessToken,
        "submissions/" + String(doc.name).split("/").pop(),
        { classId: existing.classId || "", assignmentTitle: existing.title || "" });
    }
  }
  await fsDeleteCode(env, accessToken, existingDoc.name);
  await writeAudit(env, accessToken, "assignment-delete", claims, assignmentId);
  return json({ ok: true }, 200, origin);
}
export class LaunchGuard {
  constructor(state) { this.state = state; }
  async fetch() {
    const used = await this.state.storage.get("used");
    if (used) return new Response("used", { status: 403 });
    await this.state.storage.put("used", Date.now());
    await this.state.storage.setAlarm(Date.now() + 600 * 1000);
    return new Response("ok");
  }
  async alarm() { await this.state.storage.deleteAll(); }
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

function requireEnv(env, name) {
  if (!env[name]) throw codedError("config-missing", "unavailable");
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
  if (typeof text !== "string" || !/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) {
    throw new Error("invalid base64url");
  }
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function base64UrlDecodeText(text) {
  return new TextDecoder().decode(base64UrlDecodeBytes(text));
}
