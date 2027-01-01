// 契約と所属を確認できない場合は発行しない。
import { LESSON_CHECKS } from "./lesson-checks.js";
const ALLOWED_ORIGIN = "https://gakucode.gakuboard.f5.si";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_BODY_BYTES = 32 * 1024;
const ALLOWED_ROLES = ["student", "teacher", "school_admin", "tenant_admin"];
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

let jwksCache = null;
let saTokenCache = null;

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
      if (pathname === "/judge/progress" || pathname === "/judge/quiz" || pathname === "/judge/typing"
        || pathname === "/judge/migrate-own"
        || pathname === "/teacher/overview" || pathname === "/teacher/student-typing") {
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
      const customClaims = {
        tenantId: profile.tenantId,
        schoolId: profile.schoolId,
        classIds: profile.classIds,
        role: profile.role,
        gakucodeContract: true,
        email: cleanEmail(claims.email) || cleanEmail(profile.email),
        name: cleanName(profile.displayName) || cleanName(claims.name)
      };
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

async function getJwk(kid) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const now = Date.now();
    if (!jwksCache || now - jwksCache.fetchedAt > 3600 * 1000) {
      const res = await fetch(JWKS_URL);
      if (!res.ok) throw codedError("jwks-error", "unavailable");
      const data = await res.json();
      jwksCache = { keys: Array.isArray(data.keys) ? data.keys : [], fetchedAt: now };
    }
    const jwk = jwksCache.keys.find((k) => k.kid === kid);
    if (jwk) return jwk;
    jwksCache = null;
  }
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
    || profile.classIds.length > 20
    || profile.classIds.some((id) => !isValidId(id))) {
    throw codedError("invalid-profile", "invalid");
  }
  return profile;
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
    scope: "https://www.googleapis.com/auth/datastore"
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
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
  const email = requireEnv(env, "GAKUCODE_SA_EMAIL");
  const privateKey = requireEnv(env, "GAKUCODE_SA_PRIVATE_KEY");
  const iat = Math.floor(Date.now() / 1000);
  const jwt = await signJwt(privateKey, {
    iss: email, sub: email,
    aud: "https://oauth2.googleapis.com/token",
    iat, exp: iat + 3600,
    scope: "https://www.googleapis.com/auth/datastore"
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "post",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt
    })
  });
  if (!res.ok) throw codedError("sa-error", "unavailable");
  const data = await res.json();
  return data.access_token;
}

function fsValue(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(fsValue) } };
  return { stringValue: String(v) };
}
async function fsWrite(env, accessToken, path, record) {
  const projectId = requireEnv(env, "GAKUCODE_PROJECT_ID");
  const fields = {};
  for (const [k, v] of Object.entries(record)) fields[k] = fsValue(v);
  const mask = Object.keys(record).map((k) => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
  const res = await fetch(
    "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId) +
      "/databases/(default)/documents/" + path.split("/").map(encodeURIComponent).join("/") + "?" + mask,
    { method: "PATCH", headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({ fields }) }
  );
  if (!res.ok) {
    console.error("firestore write failed", res.status, path.split("/")[0]);
    throw codedError("firestore-error", "unavailable");
  }
}
async function fsGetCode(env, accessToken, path) {
  return firestoreGet(accessToken, requireEnv(env, "GAKUCODE_PROJECT_ID"), path);
}
async function fsQueryCode(env, accessToken, collection, field, value, limit) {
  const projectId = requireEnv(env, "GAKUCODE_PROJECT_ID");
  const res = await fetch(
    "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId) +
      "/databases/(default)/documents:runQuery",
    { method: "POST", headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery: {
        from: [{ collectionId: collection }],
        where: { fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: fsValue(value) } },
        limit: limit || 200
      } }) }
  );
  if (!res.ok) throw codedError("firestore-error", "unavailable");
  const rows = await res.json();
  return rows.filter((r) => r.document).map((r) => r.document);
}
async function fsDeleteCode(env, accessToken, name) {
  const res = await fetch("https://firestore.googleapis.com/v1/" + name,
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
async function handleJudge(pathname, request, body, env, origin) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ ok: false, error: "invalid-token" }, 401, origin);
  const claims = await verifyIdToken(auth.slice(7), requireEnv(env, "GAKUCODE_PROJECT_ID"));
  if (claims.gakucodeContract !== true || !ALLOWED_ROLES.includes(claims.role)
    || !isValidId(claims.tenantId || "") || !isValidId(claims.schoolId || "")
    || !Array.isArray(claims.classIds) || claims.classIds.length > 20
    || claims.classIds.some((id) => !isValidId(id))) {
    return json({ ok: false, error: "no-contract" }, 403, origin);
  }
  if (await isRevoked(env, claims.sub, claims.tenantId)) {
    return json({ ok: false, error: "no-contract" }, 403, origin);
  }
  const accessToken = await getCodeServiceAccountToken(env);
  if (pathname === "/teacher/overview" || pathname === "/teacher/student-typing") {
    return await handleTeacher(pathname, body, claims, env, accessToken, origin);
  }
  const nowIso = new Date().toISOString();
  const base = { uid: claims.sub, schoolId: claims.schoolId, tenantId: claims.tenantId,
    classIds: claims.classIds };
  if (pathname === "/judge/migrate-own") {
    let patched = 0;
    for (const collection of ["progress", "quizResults", "typingResults", "works", "submissions"]) {
      const docs = await fsQueryCode(env, accessToken, collection, "uid", claims.sub, 200);
      for (const doc of docs) {
        const f = doc.fields || {};
        const patch = {};
        if (!f.tenantId || f.tenantId.stringValue !== claims.tenantId) patch.tenantId = claims.tenantId;
        if (!f.schoolId || f.schoolId.stringValue !== claims.schoolId) patch.schoolId = claims.schoolId;
        if (collection !== "works" && collection !== "submissions"
          && (!f.classIds || !f.classIds.arrayValue)) patch.classIds = claims.classIds;
        if (Object.keys(patch).length) {
          await fsWrite(env, accessToken,
            collection + "/" + doc.name.split("/").pop(), patch);
          patched += 1;
        }
      }
    }
    return json({ ok: true, patched }, 200, origin);
  }
  if (pathname === "/judge/progress" || pathname === "/judge/quiz") {
    const lesson = LESSON_CHECKS[body.lessonId];
    if (!lesson) return json({ ok: false, error: "invalid-lesson" }, 400, origin);
    if (pathname === "/judge/progress") {
      if (typeof body.code !== "string" || body.code.length > 20000) {
        return json({ ok: false, error: "invalid-code" }, 400, origin);
      }
      const passed = new RegExp(lesson.check).test(
        stripComments(body.code, lesson.course === "python" ? "python" : "web"));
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
    await fsWrite(env, accessToken, "quizResults/" + claims.sub + "_" + body.lessonId,
      { ...base, lessonId: body.lessonId, course: lesson.course, correct, updatedAt: nowIso });
    return json({ ok: true, correct, lessonId: body.lessonId }, 200, origin);
  }
  const r = body;
  const ints = ["total", "correct", "miss", "accuracy", "speed"];
  if (ints.some((k) => !Number.isInteger(r[k]) || r[k] < 0 || r[k] > 100000)
    || r.correct + r.miss !== r.total || r.accuracy > 100 || r.speed > 2000
    || !["S", "A", "B", "C", "D", "E"].includes(r.rank)) {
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
  if (pathname === "/teacher/overview") {
    const progressDocs = await fsQueryCode(env, accessToken, "progress", "schoolId", claims.schoolId, 5000);
    const profileDocs = await fsQueryCode(env, accessToken, "profiles", "schoolId", claims.schoolId, 1000);
    const progress = progressDocs
      .map((d) => docRow(d, ["uid", "schoolId", "tenantId", "classIds", "course", "lessonId", "done", "updatedAt", "createdAt"]))
      .filter(inScope);
    const profiles = profileDocs
      .map((d) => docRow(d, ["schoolId", "tenantId", "classIds", "role", "displayName"]))
      .filter(inScope)
      .map((r) => ({ ...r, uid: r.id }));
    return json({ ok: true, progress, profiles }, 200, origin);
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
