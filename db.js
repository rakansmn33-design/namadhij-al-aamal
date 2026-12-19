/* قاعدة بيانات مشتركة واحدة للبرامج الثلاثة.
   تعمل محليًا بـ localStorage، وإذا مُلئت إعدادات مشروع Firebase الجديد
   في firebase-config.js تتزامن مع Firestore تلقائيًا دون كسر أي وظيفة. */
(function () {
  "use strict";
  var KEY = "portfolioDemoSharedDBv1";
  var GRADE_OPTIONS = [15, 14.5, 14, 13.5, 13, 12.5, 12, 11.5, 11];
  var firestore = null, syncTimer = null;

  function rng(seed) { var s = seed; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  function isoDaysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
  function uid(p) { return p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7); }

  function seed() {
    var r = rng(20261219);
    var complexes = [
      { id: "cx1", name: "مجمع النور القرآني" },
      { id: "cx2", name: "مجمع الهدى القرآني" },
      { id: "cx3", name: "مجمع الفرقان القرآني" }
    ];
    var circleNames = ["حلقة الإتقان", "حلقة التميز", "حلقة البراعم", "حلقة الحفاظ", "حلقة النجباء", "حلقة الأوائل", "حلقة الهمة", "حلقة الإحسان", "حلقة المتقنين", "حلقة الريان", "حلقة الفردوس", "حلقة الصفوة"];
    var teachers = ["أ. عبدالله الحربي", "أ. محمد الشمري", "أ. خالد العتيبي", "أ. سعد القحطاني", "أ. فهد الدوسري", "أ. ناصر المطيري", "أ. يوسف العنزي", "أ. عمر الغامدي", "أ. حسن الزهراني", "أ. طارق السبيعي", "أ. زياد الرشيدي", "أ. ماجد الحربي"];
    var supervisors = ["أ. سامي العتيبي", "أ. وليد الشمري", "أ. رامي القحطاني", "أ. هاني الدوسري", "أ. كريم المطيري", "أ. باسم العنزي"];
    var circles = circleNames.map(function (name, i) {
      return { id: "c" + (i + 1), name: name, complexId: complexes[Math.floor(i / 4)].id, teacher: teachers[i], supervisor: supervisors[i % supervisors.length], time: i % 2 ? "بعد المغرب" : "بعد العصر" };
    });
    var first = ["عبدالرحمن", "عبدالعزيز", "محمد", "أحمد", "خالد", "فهد", "سلطان", "فيصل", "نايف", "سعود", "تركي", "بدر", "راكان", "مشعل", "زياد", "عمر", "يوسف", "حسن", "علي", "إبراهيم", "سامي", "وليد", "هشام", "طارق", "ماجد", "ناصر", "سعد", "حمد", "عبدالله", "يزيد", "راشد", "ثامر", "جابر", "حاتم", "داود", "زكريا"];
    var last = ["الحربي", "الشمري", "العتيبي", "القحطاني", "الدوسري", "المطيري", "العنزي", "الغامدي", "الزهراني", "السبيعي", "الرشيدي", "الشهري", "الأحمدي", "الخالدي", "السالم", "الناصر", "الهاشمي", "العمري", "القاضي", "الحمدان", "الراشد", "الثبيتي", "الحارثي", "المالكي"];
    var surahs = ["البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس"];
    var students = [], recitations = [], attendance = [];
    for (var i = 0; i < 72; i++) {
      var circle = circles[Math.floor(i / 6)];
      var st = { id: "s" + (i + 1), name: first[i % first.length] + " " + last[(i * 7 + Math.floor(i / first.length)) % last.length], circleId: circle.id, guardianPhone: "05" + String(50000000 + i * 137913).slice(0, 8), progress: 18 + Math.floor(r() * 78) };
      students.push(st);
      for (var k = 0; k < 4; k++) {
        recitations.push({ id: "r" + i + "-" + k, studentId: st.id, date: isoDaysAgo(k * 3 + (i % 3)), type: k % 3 === 2 ? "مراجعة" : "حفظ جديد", surah: surahs[(i + k * 5) % surahs.length], faces: 1 + Math.floor(r() * 4), grade: GRADE_OPTIONS[Math.floor(r() * GRADE_OPTIONS.length)] });
      }
      for (var a = 0; a < 5; a++) attendance.push({ id: "a" + i + "-" + a, studentId: st.id, date: isoDaysAgo(a), present: r() > 0.12 });
    }
    var visits = [], tasks = [], contest = [];
    circles.forEach(function (c, ci) {
      for (var v = 0; v < 3; v++) {
        var pct = 68 + Math.floor(r() * 31);
        visits.push({ id: "v" + ci + "-" + v, circleId: c.id, date: isoDaysAgo(v * 14 + ci % 7), type: v % 2 ? "الشؤون التعليمية" : "إدارة المجمع", supervisor: c.supervisor, percent: pct, level: pct >= 90 ? "مستقرة" : pct >= 80 ? "متابعة" : "تحتاج دعمًا", notes: pct >= 90 ? "انضباط ممتاز وحضور عالٍ" : "متابعة الحضور وإكمال الخطط الأسبوعية" });
      }
      for (var w = 1; w <= 4; w++) contest.push({ id: "ct" + ci + "-" + w, circleId: c.id, week: w, score: 62 + Math.floor(r() * 38) });
    });
    var taskTexts = ["متابعة غياب الطلاب المتكرر", "مراجعة خطط الحفظ الأسبوعية", "زيارة حلقة تحتاج دعمًا", "تحديث لوحة الشرف الشهرية", "اجتماع قصير مع المعلمين", "مراجعة درجات التسميع", "تجهيز شهادات المتفوقين", "متابعة رسائل أولياء الأمور", "حصر الحلقات الأعلى حضورًا", "تقييم انضباط بداية الحلقة", "مراجعة نتائج المسابقة الأسبوعية", "إعداد تقرير المجمع الشهري"];
    taskTexts.forEach(function (t, i) { tasks.push({ id: "t" + (i + 1), title: t, circleId: circles[i % circles.length].id, due: isoDaysAgo(-(i % 6)), done: i % 3 === 0 }); });
    return { version: 1, demo: true, complexes: complexes, circles: circles, students: students, supervisors: supervisors, recitations: recitations, attendance: attendance, visits: visits, tasks: tasks, contest: contest };
  }

  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var db = JSON.parse(raw); if (db && db.students && db.circles) return db; } } catch (e) {}
    var fresh = seed(); save(fresh, true); return fresh;
  }
  function save(db, skipCloud) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    if (!skipCloud && firestore) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(function () {
        var ref = window.FIREBASE_DB_DOC || { collection: "portfolioDemo", document: "shared" };
        firestore.collection(ref.collection).doc(ref.document).set({ db: db, updatedAt: new Date().toISOString() }).catch(function () {});
      }, 600);
    }
    return db;
  }
  function reset() { var fresh = seed(); save(fresh); return fresh; }

  function initCloud() {
    var cfg = window.FIREBASE_CONFIG || {};
    if (!cfg.apiKey || !cfg.projectId) return; // محلي بالكامل حتى تُدخل الإعدادات
    function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
    loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js")
      .then(function () { return loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"); })
      .then(function () {
        if (!window.firebase.apps.length) window.firebase.initializeApp(cfg);
        firestore = window.firebase.firestore();
        var ref = window.FIREBASE_DB_DOC || { collection: "portfolioDemo", document: "shared" };
        return firestore.collection(ref.collection).doc(ref.document).get();
      })
      .then(function (snap) {
        if (snap && snap.exists && snap.data().db) {
          save(snap.data().db, true);
          window.dispatchEvent(new CustomEvent("portfolio-db-updated"));
        } else { save(load()); }
      })
      .catch(function () { /* أي تعذر في السحابة لا يكسر العمل المحلي */ });
  }

  function circleOf(db, id) { return db.circles.find(function (c) { return c.id === id; }) || {}; }
  function complexOf(db, id) { return db.complexes.find(function (c) { return c.id === id; }) || {}; }
  function studentOf(db, id) { return db.students.find(function (s) { return s.id === id; }) || {}; }
  function lastRecitation(db, studentId) {
    return db.recitations.filter(function (x) { return x.studentId === studentId; }).sort(function (a, b) { return b.date.localeCompare(a.date); })[0] || null;
  }
  function contestRanking(db) {
    return db.circles.map(function (c) {
      var rows = db.contest.filter(function (x) { return x.circleId === c.id; });
      var total = rows.reduce(function (s, x) { return s + Number(x.score || 0); }, 0);
      return { circle: c, weeks: rows.length, total: total, average: rows.length ? Math.round(total / rows.length * 10) / 10 : 0 };
    }).sort(function (a, b) { return b.total - a.total || b.average - a.average; });
  }

  window.PortfolioDB = { KEY: KEY, GRADE_OPTIONS: GRADE_OPTIONS, seed: seed, load: load, save: save, reset: reset, uid: uid, circleOf: circleOf, complexOf: complexOf, studentOf: studentOf, lastRecitation: lastRecitation, contestRanking: contestRanking };
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCloud); else initCloud(); }
})();
