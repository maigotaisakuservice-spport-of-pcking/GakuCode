(function () {
  function isDemo() {
    var s = window.GakuCodeAuth ? window.GakuCodeAuth.getSession() : null;
    return !!window.GAKUCODE_DEMO || !!(s && s.demo);
  }
  function key(name) { return (isDemo() ? "demo-" : "") + "gakucode-" + name + "-v1"; }
  var progressCache = {};
  var quizCache = null;

  function defaultFor(k) { return k.indexOf("progress") !== -1 ? {} : []; }
  function loadLocal(k) {
    var raw;
    try { raw = localStorage.getItem(k); } catch (e) { return defaultFor(k); }
    if (!raw) return defaultFor(k);
    var parsed;
    try { parsed = JSON.parse(raw); } catch (e) { return defaultFor(k); }
    if (k.indexOf("progress") !== -1) {
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      var out = {};
      Object.keys(parsed).forEach(function (id) {
        var v = parsed[id];
        if (v && typeof v === "object") out[id] = { done: !!v.done, at: String(v.at || "") };
      });
      return out;
    }
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(function (r) { return r && typeof r === "object" && !Array.isArray(r); });
  }
  function saveLocal(k, data) {
    try { localStorage.setItem(k, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }
  function saveOrReject(k, data) {
    if (saveLocal(k, data)) return null;
    return Promise.reject(new Error("保存容量が不足しているため保存できませんでした。不要な作品を削除してください。"));
  }
  function session() { return window.GakuCodeAuth ? window.GakuCodeAuth.getSession() : null; }
  function isProduction() {
    var s = session();
    return !!(window.GakuCodeAuth && window.GakuCodeAuth.configured && s && !s.demo);
  }
  function claims() { var s = session(); return (s && s.claims) || {}; }
  function uid() { var s = session(); return s ? s.uid : "demo-user"; }
  function schoolId() { return claims().schoolId || ""; }
  function courseOf(lessonId) { return String(lessonId).indexOf("py-") === 0 ? "python" : "web"; }
  function nowIso() { return new Date().toISOString(); }
  function firestore() { return window.GakuCodeAuth.getFirestore(); }
  function judge(path, payload) {
    var cfg = window.GAKUCODE_CONFIG || {};
    return window.GakuCodeAuth.getIdToken().then(function (idToken) {
      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
      var opts = {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idToken },
        body: JSON.stringify(payload)
      };
      if (controller) opts.signal = controller.signal;
      return fetch(String(cfg.tokenExchangeUrl || "").replace(/\/$/, "") + path, opts)
        .then(function (res) { if (timer) clearTimeout(timer); return res; },
          function (e) {
            if (timer) clearTimeout(timer);
            if (e && e.name === "AbortError") {
              var err = new Error("保存がタイムアウトしました。通信を確認して再試行してください。");
              err.code = "timeout"; throw err;
            }
            throw e;
          });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data.ok) {
          var e = new Error(data.error === "not-cleared"
            ? "まだ途中です。ヒントを見て直してみましょう。"
            : (data.error === "too-frequent" || data.error === "rate-limited")
              ? "少し待ってからもう一度お試しください。"
            : "保存に失敗しました。ログイン状態と通信を確認してください。");
          e.code = data.error || "judge-failed";
          throw e;
        }
        return data;
      });
    });
  }
  function myClassIds() {
    var c = claims();
    return Array.isArray(c.classIds) ? c.classIds.filter(function (x) {
      return typeof x === "string";
    }) : [];
  }
  function rowsOf(snap) {
    var rows = [];
    snap.forEach(function (doc) { var d = doc.data(); d.id = doc.id; rows.push(d); });
    return rows;
  }
  function byDateDesc(field) {
    return function (a, b) { return String(b[field] || "").localeCompare(String(a[field] || "")); };
  }

  function getProgress() { return progressCache; }
  function isDone(lessonId) { return !!(progressCache[lessonId] && progressCache[lessonId].done); }
  var migratedOwn = false;
  function migrateOwn() {
    if (migratedOwn || !isProduction()) return Promise.resolve();
    migratedOwn = true;
    return judge("/judge/migrate-own", {}).catch(function () { migratedOwn = false; });
  }
  function loadProgress() {
    if (!isProduction()) {
      progressCache = loadLocal(key("progress"));
      return Promise.resolve(progressCache);
    }
    progressCache = {};
    return migrateOwn().then(function () { return firestore(); }).then(function (db) {
      return db.collection("progress").where("uid", "==", uid()).limit(200).get();
    }).then(function (snap) {
      var map = {};
      snap.forEach(function (doc) {
        var d = doc.data();
        if (d.lessonId) map[d.lessonId] = { done: !!d.done, at: d.updatedAt || d.createdAt || "" };
      });
      progressCache = map;
      return progressCache;
    });
  }
  function setLessonDone(lessonId, code) {
    var before = progressCache[lessonId];
    progressCache[lessonId] = { done: true, at: nowIso() };
    if (!isProduction()) {
      var rejected = saveOrReject(key("progress"), progressCache);
      if (rejected) {
        if (before) progressCache[lessonId] = before; else delete progressCache[lessonId];
        return rejected;
      }
      return Promise.resolve(progressCache);
    }
    return judge("/judge/progress", { lessonId: lessonId, code: String(code || "") })
      .then(function () { return progressCache; }).catch(function (e) {
      if (before) progressCache[lessonId] = before; else delete progressCache[lessonId];
      throw e;
    });
  }
  var teacherOverviewCache = null, teacherOverviewAt = 0;
  function teacherOverview() {
    if (!teacherOverviewCache || Date.now() - teacherOverviewAt > 10000) {
      teacherOverviewAt = Date.now();
      teacherOverviewCache = judge("/teacher/overview", {}).catch(function (e) {
        teacherOverviewCache = null;
        throw e;
      });
    }
    return teacherOverviewCache;
  }
  function listSchoolProgress() {
    if (!isProduction()) return Promise.resolve(null);
    return teacherOverview().then(function (data) {
      var rows = Array.isArray(data.progress) ? data.progress : [];
      rows.truncated = !!(data.truncated && data.truncated.progress);
      return rows;
    });
  }

  function saveWork(work) {
    var record = {
      uid: uid(), schoolId: schoolId(), tenantId: claims().tenantId || "",
      title: String(work.title || "無題の作品").slice(0, 200),
      course: work.course || "web", lessonId: work.lessonId || "",
      code: String(work.code || ""), visibility: work.visibility || "private",
      updatedAt: nowIso()
    };
    if (record.code.length > 100000) {
      return Promise.reject(new Error("作品が大きすぎます（最大100,000文字）。内容を減らしてください。"));
    }
    if (!isProduction()) {
      var works = loadLocal(key("works"));
      if (work.id) {
        var existing = works.filter(function (w) { return w.id === work.id; })[0];
        record.id = work.id;
        record.createdAt = (existing && existing.createdAt) || record.updatedAt;
        works = works.filter(function (w) { return w.id !== work.id; });
      } else {
        record.id = "local-" + Date.now();
        record.createdAt = record.updatedAt;
      }
      works.unshift(record);
      return saveOrReject(key("works"), works) || Promise.resolve(record);
    }
    return firestore().then(function (db) {
      if (work.id) {
        record.createdAt = work.createdAt || record.updatedAt;
        return db.collection("works").doc(work.id).set(record, { merge: true })
          .then(function () { record.id = work.id; return record; });
      }
      record.createdAt = record.updatedAt;
      return db.collection("works").add(record).then(function (ref) { record.id = ref.id; return record; });
    });
  }
  function listWorks() {
    if (!isProduction()) return Promise.resolve(loadLocal(key("works")).slice(0, 200));
    return firestore().then(function (db) {
      return db.collection("works").where("uid", "==", uid()).limit(1001).get();
    }).then(function (snap) {
      var all = rowsOf(snap).sort(byDateDesc("updatedAt"));
      var rows = all.slice(0, 200);
      rows.truncated = all.length > 200;
      return rows;
    });
  }
  function deleteWork(id) {
    if (!isProduction()) {
      return saveOrReject(key("works"),
        loadLocal(key("works")).filter(function (w) { return w.id !== id; })) || Promise.resolve();
    }
    return firestore().then(function (db) { return db.collection("works").doc(id).delete(); });
  }

  function saveTypingResult(result) {
    var record = {
      uid: uid(), schoolId: schoolId(), tenantId: claims().tenantId || "",
      classIds: myClassIds(),
      total: result.total, correct: result.correct, miss: result.miss,
      accuracy: result.accuracy, speed: result.speed, rank: result.rank,
      createdAt: nowIso()
    };
    if (!isProduction()) {
      var rows = loadLocal(key("typing")); rows.unshift(record);
      return saveOrReject(key("typing"), rows.slice(0, 50)) || Promise.resolve(record);
    }
    return judge("/judge/typing", {
      total: record.total, correct: record.correct, miss: record.miss,
      accuracy: record.accuracy, speed: record.speed, rank: record.rank
    }).then(function () { return record; });
  }
  function listTypingResults() { return listTypingResultsFor(uid()); }
  function listTypingResultsFor(targetUid) {
    if (!isProduction()) {
      if (targetUid && targetUid !== uid()) return Promise.resolve([]);
      return Promise.resolve(loadLocal(key("typing")).slice(0, 50));
    }
    if (targetUid !== uid()) {
      return judge("/teacher/student-typing", { uid: targetUid }).then(function (data) {
        return Array.isArray(data.rows) ? data.rows : [];
      });
    }
    return firestore().then(function (db) {
      return db.collection("typingResults").where("uid", "==", targetUid).limit(200).get();
    }).then(function (snap) { return rowsOf(snap).sort(byDateDesc("createdAt")).slice(0, 50); });
  }

  function loadQuizCache() {
    if (!quizCache) {
      quizCache = {};
      loadLocal(key("quiz")).forEach(function (r) { if (r.lessonId) quizCache[r.lessonId] = r; });
    }
    return quizCache;
  }
  function getQuizResult(lessonId) {
    if (!isProduction()) return Promise.resolve(loadQuizCache()[lessonId] || null);
    return firestore().then(function (db) {
      return db.collection("quizResults")
        .where("uid", "==", uid()).where("lessonId", "==", lessonId).limit(1).get();
    }).then(function (snap) {
      var rows = rowsOf(snap);
      return rows.length ? rows[0] : null;
    });
  }
  function saveQuizResult(result) {
    var record = {
      uid: uid(), schoolId: schoolId(), tenantId: claims().tenantId || "",
      classIds: myClassIds(), lessonId: result.lessonId,
      course: courseOf(result.lessonId), correct: !!result.correct, updatedAt: nowIso()
    };
    if (!isProduction()) {
      var cache = loadQuizCache();
      if (cache[record.lessonId]) return Promise.resolve(cache[record.lessonId]);
      var rows = loadLocal(key("quiz")).filter(function (r) { return r.lessonId !== record.lessonId; });
      rows.unshift(record);
      var rejected = saveOrReject(key("quiz"), rows.slice(0, 200));
      if (rejected) return rejected;
      cache[record.lessonId] = record;
      return Promise.resolve(record);
    }
    return judge("/judge/quiz", {
      lessonId: record.lessonId, answerIndex: result.answerIndex
    }).then(function (data) {
      record.correct = !!data.correct;
      return record;
    });
  }

  function assignmentRecord(assignment) {
    return {
      schoolId: schoolId(), tenantId: claims().tenantId || "",
      classId: String(assignment.classId || "").trim(),
      title: String(assignment.title || "").trim().slice(0, 200),
      course: assignment.course || "web",
      lessonFrom: assignment.lessonFrom || null, lessonTo: assignment.lessonTo || null,
      dueDate: assignment.dueDate || "", createdBy: uid(), createdAt: nowIso()
    };
  }
  function createAssignment(assignment) {
    var record = assignmentRecord(assignment);
    if (!isProduction()) {
      var rows = loadLocal(key("assignments"));
      record.id = "local-" + Date.now();
      rows.unshift(record);
      return saveOrReject(key("assignments"), rows.slice(0, 200)) || Promise.resolve(record);
    }
    return firestore().then(function (db) {
      return db.collection("assignments").add(record).then(function (ref) { record.id = ref.id; return record; });
    });
  }
  function updateAssignment(id, assignment) {
    var patch = assignmentRecord(assignment);
    delete patch.createdAt; delete patch.createdBy;
    patch.updatedAt = nowIso();
    if (!isProduction()) {
      var rows = loadLocal(key("assignments"));
      var found = false;
      rows = rows.map(function (r) {
        if (r.id !== id) return r;
        found = true;
        var merged = {}; Object.keys(r).forEach(function (k) { merged[k] = r[k]; });
        Object.keys(patch).forEach(function (k) { merged[k] = patch[k]; });
        return merged;
      });
      if (!found) return Promise.reject(new Error("課題が見つかりませんでした。"));
      return saveOrReject(key("assignments"), rows) || Promise.resolve({ id: id });
    }
    return firestore().then(function (db) {
      return db.collection("assignments").doc(id).set(patch, { merge: true });
    }).then(function () { return { id: id }; });
  }
  function deleteAssignment(id) {
    if (!isProduction()) {
      var assignment = loadLocal(key("assignments")).filter(function (r) { return r.id === id; })[0];
      if (assignment) {
        var subs = loadLocal(key("submissions")).map(function (r) {
          if (r.assignmentId !== id) return r;
          var copy = {}; Object.keys(r).forEach(function (k) { copy[k] = r[k]; });
          if (!copy.classId) copy.classId = assignment.classId || "";
          if (!copy.assignmentTitle) copy.assignmentTitle = assignment.title || "";
          return copy;
        });
        var subErr = saveOrReject(key("submissions"), subs);
        if (subErr) return subErr;
      }
      return saveOrReject(key("assignments"),
        loadLocal(key("assignments")).filter(function (r) { return r.id !== id; })) || Promise.resolve();
    }
    return firestore().then(function (db) {
      return db.collection("assignments").doc(id).get().then(function (snap) {
        if (!snap.exists) return null;
        var assignment = snap.data() || {};
        return db.collection("submissions")
          .where("assignmentId", "==", id)
          .where("schoolId", "==", schoolId())
          .where("tenantId", "==", claims().tenantId || "")
          .limit(1001).get().then(function (subSnap) {
            if (subSnap.size > 1000) {
              throw new Error("提出が多すぎるため削除できません。管理者に確認してください。");
            }
            var docs = [];
            subSnap.forEach(function (doc) {
              var d = doc.data() || {};
              if (d.classId !== assignment.classId || d.assignmentTitle !== assignment.title) {
                docs.push(doc);
              }
            });
            function commitChunk(start) {
              if (start >= docs.length) return Promise.resolve();
              var batch = db.batch();
              docs.slice(start, start + 400).forEach(function (doc) {
                batch.update(doc.ref, {
                  classId: assignment.classId || "",
                  assignmentTitle: assignment.title || ""
                });
              });
              return batch.commit().then(function () { return commitChunk(start + 400); });
            }
            return commitChunk(0);
          });
      }).then(function () { return db.collection("assignments").doc(id).delete(); });
    });
  }
  function listAssignments(options) {
    var classIds = (options && options.classIds) || null;
    if (!isProduction()) {
      var rows = loadLocal(key("assignments"));
      if (classIds && classIds.length) {
        rows = rows.filter(function (a) { return classIds.indexOf(a.classId) !== -1; });
      }
      return Promise.resolve(rows.slice(0, 200));
    }
    return firestore().then(function (db) {
      var role = claims().role;
      var queries = [];
      if (role === "school_admin" || role === "tenant_admin") {
        queries.push(db.collection("assignments").where("schoolId", "==", schoolId())
          .where("tenantId", "==", claims().tenantId || "").limit(501).get());
      } else {
        var ids = (classIds || []).slice(0, 30);
        for (var i = 0; i < ids.length; i += 10) {
          queries.push(db.collection("assignments")
            .where("classId", "in", ids.slice(i, i + 10))
            .where("schoolId", "==", schoolId())
            .where("tenantId", "==", claims().tenantId || "").limit(501).get());
        }
        if (role === "teacher") {
          queries.push(db.collection("assignments").where("createdBy", "==", uid())
            .where("schoolId", "==", schoolId())
            .where("tenantId", "==", claims().tenantId || "").limit(501).get());
        }
      }
      if (!queries.length) return [];
      return Promise.all(queries).then(function (snaps) {
        var seen = {}, rows = [];
        snaps.forEach(function (snap) {
          rowsOf(snap).forEach(function (r) {
            if (r.schoolId === schoolId() && !seen[r.id]) { seen[r.id] = 1; rows.push(r); }
          });
        });
        var sorted = rows.sort(byDateDesc("createdAt"));
        var out = sorted.slice(0, 200);
        out.truncated = sorted.length > 200;
        return out;
      });
    });
  }

  function saveSubmission(submission) {
    var code = String(submission.code || "");
    if (code.length > 100000) {
      return Promise.reject(new Error("提出内容が大きすぎます（最大100,000文字）。"));
    }
    var record = {
      assignmentId: submission.assignmentId, uid: uid(), schoolId: schoolId(),
      tenantId: claims().tenantId || "",
      classId: String(submission.classId || ""),
      assignmentTitle: String(submission.assignmentTitle || "").slice(0, 200),
      status: submission.status || "submitted", code: code, updatedAt: nowIso()
    };
    if (!isProduction()) {
      if (!record.classId || !record.assignmentTitle) {
        var localAssignment = loadLocal(key("assignments")).filter(function (r) {
          return r.id === record.assignmentId;
        })[0];
        if (localAssignment) {
          record.classId = record.classId || localAssignment.classId || "";
          record.assignmentTitle = record.assignmentTitle || localAssignment.title || "";
        }
      }
      var rows = loadLocal(key("submissions")).filter(function (r) {
        return !(r.assignmentId === record.assignmentId && r.uid === record.uid);
      });
      var prev = loadLocal(key("submissions")).filter(function (r) {
        return r.assignmentId === record.assignmentId && r.uid === record.uid;
      })[0];
      if (prev && prev.teacherComment) record.teacherComment = prev.teacherComment;
      rows.unshift(record);
      return saveOrReject(key("submissions"), rows.slice(0, 500)) || Promise.resolve(record);
    }
    return firestore().then(function (db) {
      var fill = (record.classId && record.assignmentTitle)
        ? Promise.resolve()
        : db.collection("assignments").doc(record.assignmentId).get().then(function (snap) {
            if (!snap.exists) throw new Error("課題が見つかりませんでした。");
            var assignment = snap.data() || {};
            record.classId = assignment.classId || "";
            record.assignmentTitle = String(assignment.title || "").slice(0, 200);
          });
      return fill.then(function () {
        return db.collection("submissions").doc(record.assignmentId + "_" + uid())
          .set(record, { merge: true });
      });
    }).then(function () { return record; });
  }
  function listSubmissions(assignmentId) {
    if (!isProduction()) {
      return Promise.resolve(loadLocal(key("submissions")).filter(function (r) {
        return !assignmentId || r.assignmentId === assignmentId;
      }).slice(0, 500));
    }
    return firestore().then(function (db) {
      var q = db.collection("submissions")
        .where("schoolId", "==", schoolId())
        .where("tenantId", "==", claims().tenantId || "");
      if (assignmentId) q = q.where("assignmentId", "==", assignmentId);
      return q.limit(501).get();
    }).then(function (snap) {
      var all = rowsOf(snap);
      var rows = all.slice(0, 500);
      rows.truncated = all.length > 500;
      return rows;
    });
  }
  function listDeletedSubmissions() {
    if (!isProduction()) {
      var active = {};
      loadLocal(key("assignments")).forEach(function (r) { active[r.id] = 1; });
      return Promise.resolve(loadLocal(key("submissions")).filter(function (r) {
        return !active[r.assignmentId];
      }).slice(0, 500));
    }
    return judge("/teacher/deleted-submissions", {}).then(function (data) {
      var rows = Array.isArray(data.rows) ? data.rows : [];
      rows.truncated = !!data.truncated;
      return rows;
    });
  }
  function listMySubmissions() {
    if (!isProduction()) {
      return Promise.resolve(loadLocal(key("submissions")).filter(function (r) {
        return r.uid === uid();
      }).slice(0, 200));
    }
    return firestore().then(function (db) {
      return db.collection("submissions").where("uid", "==", uid()).limit(200).get();
    }).then(rowsOf);
  }
  function setTeacherComment(assignmentId, studentUid, comment) {
    comment = String(comment || "").slice(0, 2000);
    if (!isProduction()) {
      var rows = loadLocal(key("submissions"));
      rows.forEach(function (r) {
        if (r.assignmentId === assignmentId && r.uid === studentUid) {
          r.teacherComment = comment; r.updatedAt = nowIso();
        }
      });
      return saveOrReject(key("submissions"), rows) || Promise.resolve();
    }
    return firestore().then(function (db) {
      return db.collection("submissions").doc(assignmentId + "_" + studentUid)
        .set({ teacherComment: comment, updatedAt: nowIso() }, { merge: true });
    });
  }
  function listSchoolProfiles() {
    if (!isProduction()) return Promise.resolve([]);
    return teacherOverview().then(function (data) {
      var rows = Array.isArray(data.profiles) ? data.profiles : [];
      rows.truncated = !!(data.truncated && data.truncated.profiles);
      return rows;
    }).catch(function () { return []; });
  }
  function ensureProfile() {
    if (!isProduction()) return Promise.resolve();
    var s = session(), c = claims();
    if (!c.role) return Promise.resolve();
    var displayName = String(s.displayName || "");
    var email = String(c.email || "");
    var record = {
      schoolId: schoolId(), tenantId: c.tenantId || "",
      role: c.role,
      classIds: myClassIds(),
      displayName: displayName.indexOf("enc:") === 0 ? "" : displayName.slice(0, 100),
      email: email.indexOf("enc:") === 0 ? "" : email.slice(0, 254),
      updatedAt: nowIso()
    };
    return firestore().then(function (db) {
      return db.collection("profiles").doc(uid()).set(record, { merge: true });
    }).catch(function () {});
  }
  function clearDemoData() {
    ["progress", "works", "typing", "quiz", "assignments", "submissions"].forEach(function (name) {
      try { localStorage.removeItem("demo-gakucode-" + name + "-v1"); } catch (e) {}
    });
    progressCache = {}; quizCache = null;
  }

  window.GakuCodeDB = {
    isProduction: isProduction, getProgress: getProgress, isDone: isDone,
    loadProgress: loadProgress, setLessonDone: setLessonDone,
    listSchoolProgress: listSchoolProgress,
    saveWork: saveWork, listWorks: listWorks, deleteWork: deleteWork,
    saveTypingResult: saveTypingResult, listTypingResults: listTypingResults,
    listTypingResultsFor: listTypingResultsFor,
    saveQuizResult: saveQuizResult, getQuizResult: getQuizResult,
    createAssignment: createAssignment, updateAssignment: updateAssignment,
    deleteAssignment: deleteAssignment, listAssignments: listAssignments,
    saveSubmission: saveSubmission, listSubmissions: listSubmissions,
    listDeletedSubmissions: listDeletedSubmissions,
    listMySubmissions: listMySubmissions, setTeacherComment: setTeacherComment,
    listSchoolProfiles: listSchoolProfiles, ensureProfile: ensureProfile,
    clearDemoData: clearDemoData
  };
})();
