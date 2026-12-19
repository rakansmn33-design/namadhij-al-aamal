/* مزامنة نماذج الأعمال مع Firestore — مشروع namadhij-al-aamal (حساب راكان الثاني)
   كل برنامج له مستنده داخل مجموعة portfolioDemo، والعمل المحلي يبقى احتياطًا عند تعذر الاتصال. */
(function () {
  'use strict';
  var BASE = 'https://firestore.googleapis.com/v1/projects/namadhij-al-aamal/databases/(default)/documents/portfolioDemo/';
  function getDoc(name) {
    return fetch(BASE + name, { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('firestore ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.fields || !j.fields.data) return null;
      return { data: j.fields.data.stringValue || '', ts: +(j.fields.ts && j.fields.ts.integerValue || 0) };
    });
  }
  function putDoc(name, data, ts) {
    return fetch(BASE + name, {
      method: 'PATCH', keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { data: { stringValue: data }, ts: { integerValue: String(ts) } } })
    }).then(function (r) { if (!r.ok) throw new Error('firestore ' + r.status); return r.json(); });
  }
  /* مزامنة مفتاح localStorage واحد مع مستند Firestore */
  function localStorageDoc(name, key) {
    var tsKey = key + '__cloud_ts', timer = null, lastPushed = null;
    function localTs() { try { return +localStorage.getItem(tsKey) || 0; } catch (e) { return 0; } }
    function push() {
      var data;
      try { data = localStorage.getItem(key); } catch (e) { return; }
      if (!data || data === lastPushed) return;
      var ts = Date.now();
      putDoc(name, data, ts).then(function () {
        lastPushed = data;
        try { localStorage.setItem(tsKey, String(ts)); } catch (e) {}
      }).catch(function () {});
    }
    function schedule() { clearTimeout(timer); timer = setTimeout(push, 1200); }
    var origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, v) { origSet(k, v); if (k === key) schedule(); };
    getDoc(name).then(function (remote) {
      var local = null;
      try { local = localStorage.getItem(key); } catch (e) {}
      if (remote && remote.data && remote.ts > localTs() && remote.data !== local) {
        origSet(key, remote.data);
        origSet(tsKey, String(remote.ts));
        lastPushed = remote.data;
        var guard = 'namadhij_reloaded_' + name + '_' + remote.ts;
        try {
          if (!sessionStorage.getItem(guard)) { sessionStorage.setItem(guard, '1'); location.reload(); return; }
        } catch (e) {}
      } else if (local) {
        schedule();
      } else {
        /* أول تشغيل: انتظر بذر البيانات المحلية ثم ارفعها */
        setTimeout(schedule, 3000);
      }
    }).catch(function () { setTimeout(schedule, 3000); });
    setInterval(schedule, 30000);
  }
  window.NamadhijSync = { getDoc: getDoc, putDoc: putDoc, localStorageDoc: localStorageDoc };
})();
