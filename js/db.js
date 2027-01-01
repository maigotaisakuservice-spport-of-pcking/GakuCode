(function () {
  var PROGRESS_KEY = "gakucode-progress-v1";
  var WORKS_KEY = "gakucode-works-v1";
  var TYPING_KEY = "gakucode-typing-v1";
  var QUIZ_KEY = "gakucode-quiz-v1";
  var ASSIGN_KEY = "gakucode-assignments-v1";
  var SUBMIT_KEY = "gakucode-submissions-v1";

  var progressCache = {};

  function loadLocal(key) {
    try { return JSON.parse(localStorage.getItem(key)) || (key === PROGRESS_KEY ? {} : []); }
    catch (e) { return key === PROGRESS_KEY ? {} : []; }
  }
  function saveLocal(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
  }
  function session() {
    return window.GakuCodeAuth ? window.GakuCodeAuth.getSession() : null;
  }
  function isProduction() {
    var s = session();
    return !!(window.GakuCodeAuth && window.GakuCodeAuth.configured && s && !s.demo);
  }
  function claims() { var s = session(); return (s && s.claims) || {}; }
  function uid() { var s = session(); return s ? s.uid : "demo-user"; }
  function schoolId() { return claims().schoolId || ""; }
  function courseOf(lessonId) { return lessonId.indexOf("py-") === 0 ? "python" : "web"; }
  function nowIso() { return new Date().toISOString(); }
  function firestore() { return window.GakuCodeAuth.getFirestore(); }

  function getProgress() { return progressCache; }
  function isDone(lessonId) { return !!(progressCache[lessonId] && progressCache[lessonId].done); }

  function loadProgress() {
    if (!isProduction()) {
      progressCache = loadLocal(PROGRESS_KEY);
      return Promise.resolve(progressCache);
    }
    return firestore().then(function (db) {
      return db.collection("progress").where("uid", "==", uid()).get();
    }).then(function (snap) {
      var map = {};
      snap.forEach(function (doc) {
        var d = doc.data();
        map[d.lessonId] = { done: !!d.done, at: d.updatedAt || d.createdAt || "" };
      });
      progressCache = map;
      return progressCache;
    });
  }

  function setLessonDone(lessonId) {
    var before = progressCache[lessonId];
    progressCache[lessonId] = { done: true, at: nowIso() };
    if (!isProduction()) {
      saveLocal(PROGRESS_KEY, progressCache);
      return Promise.resolve(progressCache);
    }
    return firestore().then(function (db) {
      return db.collection("progress").doc(uid() + "_" + lessonId).set({
        uid: uid(),
        schoolId: schoolId(),
        tenantId: claims().tenantId || "",
        course: courseOf(lessonId),
        lessonId: lessonId,
        done: true,
        updatedAt: nowIso()
      }, { merge: true });
    }).then(function () { return progressCache; }).catch(function (e) {
      if (before) progressCache[lessonId] = before; else delete progressCache[lessonId];
      throw e;
    });
  }

  function listSchoolProgress() {
    if (!isProduction()) return Promise.resolve(null);
    return firestore().then(function (db) {
      return db.collection("progress").where("schoolId", "==", schoolId()).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { rows.push(doc.data()); });
      return rows;
    });
  }

  function saveWork(work) {
    var record = {
      uid: uid(),
      schoolId: schoolId(),
      title: work.title || "無題の作品",
      course: work.course || "web",
      lessonId: work.lessonId || "",
      code: work.code || "",
      visibility: work.visibility || "private",
      updatedAt: nowIso()
    };
    if (!isProduction()) {
      var works = loadLocal(WORKS_KEY);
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
      saveLocal(WORKS_KEY, works);
      return Promise.resolve(record);
    }
    return firestore().then(function (db) {
      if (work.id) {
        return db.collection("works").doc(work.id).set(record, { merge: true })
          .then(function () { record.id = work.id; return record; });
      }
      record.createdAt = record.updatedAt;
      return db.collection("works").add(record).then(function (ref) {
        record.id = ref.id;
        return record;
      });
    });
  }

  function listWorks() {
    if (!isProduction()) return Promise.resolve(loadLocal(WORKS_KEY));
    return firestore().then(function (db) {
      return db.collection("works").where("uid", "==", uid()).get();
    }).then(function (snap) {
      var works = [];
      snap.forEach(function (doc) {
        var d = doc.data(); d.id = doc.id; works.push(d);
      });
      works.sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
      return works;
    });
  }

  function deleteWork(id) {
    if (!isProduction()) {
      saveLocal(WORKS_KEY, loadLocal(WORKS_KEY).filter(function (w) { return w.id !== id; }));
      return Promise.resolve();
    }
    return firestore().then(function (db) { return db.collection("works").doc(id).delete(); });
  }

  function saveTypingResult(result) {
    var record = {
      uid: uid(), schoolId: schoolId(),
      total: result.total, correct: result.correct, miss: result.miss,
      accuracy: result.accuracy, speed: result.speed, rank: result.rank,
      createdAt: nowIso()
    };
    if (!isProduction()) {
      var rows = loadLocal(TYPING_KEY); rows.unshift(record); saveLocal(TYPING_KEY, rows.slice(0, 50));
      return Promise.resolve(record);
    }
    return firestore().then(function (db) {
      return db.collection("typingResults").doc(uid() + "_" + Date.now()).set(record);
    }).then(function () { return record; });
  }

  function listTypingResults() {
    if (!isProduction()) return Promise.resolve(loadLocal(TYPING_KEY));
    return firestore().then(function (db) {
      return db.collection("typingResults").where("uid", "==", uid()).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { rows.push(doc.data()); });
      rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return rows;
    });
  }

  function saveQuizResult(result) {
    var record = {
      uid: uid(), schoolId: schoolId(),
      lessonId: result.lessonId, course: courseOf(result.lessonId),
      correct: !!result.correct, updatedAt: nowIso()
    };
    if (!isProduction()) {
      var rows = loadLocal(QUIZ_KEY).filter(function (r) { return r.lessonId !== record.lessonId; });
      rows.unshift(record); saveLocal(QUIZ_KEY, rows);
      return Promise.resolve(record);
    }
    return firestore().then(function (db) {
      return db.collection("quizResults").doc(uid() + "_" + record.lessonId).set(record, { merge: true });
    }).then(function () { return record; });
  }

  function createAssignment(assignment) {
    var record = {
      schoolId: schoolId(),
      tenantId: claims().tenantId || "",
      classId: assignment.classId || "",
      title: assignment.title || "",
      course: assignment.course || "web",
      lessonFrom: assignment.lessonFrom || null,
      lessonTo: assignment.lessonTo || null,
      dueDate: assignment.dueDate || "",
      createdBy: uid(),
      createdAt: nowIso()
    };
    if (!isProduction()) {
      var rows = loadLocal(ASSIGN_KEY);
      record.id = "local-" + Date.now();
      rows.unshift(record); saveLocal(ASSIGN_KEY, rows);
      return Promise.resolve(record);
    }
    return firestore().then(function (db) {
      return db.collection("assignments").add(record).then(function (ref) {
        record.id = ref.id;
        return record;
      });
    });
  }

  function listAssignments() {
    if (!isProduction()) return Promise.resolve(loadLocal(ASSIGN_KEY));
    return firestore().then(function (db) {
      return db.collection("assignments").where("schoolId", "==", schoolId()).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { var d = doc.data(); d.id = doc.id; rows.push(d); });
      rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return rows;
    });
  }

  function saveSubmission(submission) {
    var record = {
      assignmentId: submission.assignmentId,
      uid: uid(), schoolId: schoolId(),
      status: submission.status || "submitted",
      code: submission.code || "",
      updatedAt: nowIso()
    };
    if (!isProduction()) {
      var rows = loadLocal(SUBMIT_KEY).filter(function (r) { return r.assignmentId !== record.assignmentId; });
      rows.unshift(record); saveLocal(SUBMIT_KEY, rows);
      return Promise.resolve(record);
    }
    return firestore().then(function (db) {
      return db.collection("submissions").doc(record.assignmentId + "_" + uid())
        .set(record, { merge: true });
    }).then(function () { return record; });
  }

  function listSubmissions(assignmentId) {
    if (!isProduction()) {
      return Promise.resolve(loadLocal(SUBMIT_KEY).filter(function (r) {
        return !assignmentId || r.assignmentId === assignmentId;
      }));
    }
    return firestore().then(function (db) {
      var q = db.collection("submissions").where("schoolId", "==", schoolId());
      if (assignmentId) q = q.where("assignmentId", "==", assignmentId);
      return q.get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { rows.push(doc.data()); });
      return rows;
    });
  }

  function setTeacherComment(assignmentId, studentUid, comment) {
    if (!isProduction()) {
      var rows = loadLocal(SUBMIT_KEY);
      rows.forEach(function (r) {
        if (r.assignmentId === assignmentId) { r.teacherComment = comment; r.updatedAt = nowIso(); }
      });
      saveLocal(SUBMIT_KEY, rows);
      return Promise.resolve();
    }
    return firestore().then(function (db) {
      return db.collection("submissions").doc(assignmentId + "_" + studentUid)
        .set({ teacherComment: comment, updatedAt: nowIso() }, { merge: true });
    });
  }


  function listMySubmissions() {
    if (!isProduction()) return Promise.resolve(loadLocal(SUBMIT_KEY));
    return firestore().then(function (db) {
      return db.collection("submissions").where("uid", "==", uid()).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { rows.push(doc.data()); });
      return rows;
    });
  }

  function listTypingResultsFor(targetUid) {
    if (!isProduction()) return Promise.resolve([]);
    return firestore().then(function (db) {
      return db.collection("typingResults").where("uid", "==", targetUid).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { rows.push(doc.data()); });
      rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return rows;
    });
  }

  function listSchoolProfiles() {
    if (!isProduction()) return Promise.resolve([]);
    return firestore().then(function (db) {
      return db.collection("profiles").where("schoolId", "==", schoolId()).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) { var d = doc.data(); d.uid = doc.id; rows.push(d); });
      return rows;
    }).catch(function () { return []; });
  }

  window.GakuCodeDB = {
    isProduction: isProduction,
    getProgress: getProgress,
    isDone: isDone,
    loadProgress: loadProgress,
    setLessonDone: setLessonDone,
    listSchoolProgress: listSchoolProgress,
    saveWork: saveWork,
    listWorks: listWorks,
    deleteWork: deleteWork,
    saveTypingResult: saveTypingResult,
    listTypingResults: listTypingResults,
    saveQuizResult: saveQuizResult,
    createAssignment: createAssignment,
    listAssignments: listAssignments,
    saveSubmission: saveSubmission,
    listSubmissions: listSubmissions,
    listMySubmissions: listMySubmissions,
    listTypingResultsFor: listTypingResultsFor,
    listSchoolProfiles: listSchoolProfiles,
    setTeacherComment: setTeacherComment
  };
})();
