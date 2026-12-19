// قاعدة بيانات واحدة خاصة بنماذج الأعمال (مشروع Firebase الجديد فقط)
// كل برنامج له مستنده داخل نفس المشروع: portfolioDemo/tarteel | jodh | qimam
// يعمل محليًا عند تعذر الاتصال. كل البيانات وهمية تجريبية.
(function(){
const KEY='namadhijOriginalV1';
const first=['عبدالله','محمد','خالد','فيصل','سلطان','ناصر','راشد','ماجد','طلال','بندر','سعود','فهد','تركي','زياد','عمر','يوسف','حمزة','أنس','بلال','سالم','حمد','راكان','نواف','مشعل','عادل','وليد','سامي','هشام','طارق','عمار','ليث','جواد','ريان','سيف','آدم','إيليا'];
const last=['النجار','الحداد','الزهراني','القحطاني','الشمري','الدوسري','العنزي','المطيري','الغامدي','الحربي','السبيعي','الشهري'];
const complexes=['مجمع النور التجريبي','مجمع الهدى التجريبي','مجمع الفرقان التجريبي'];
const halaqat=['حلقة أبي بكر','حلقة عمر بن الخطاب','حلقة عثمان بن عفان','حلقة علي بن أبي طالب','حلقة خالد بن الوليد','حلقة سعد بن معاذ','حلقة بلال بن رباح','حلقة زيد بن ثابت','حلقة معاذ بن جبل','حلقة أبي هريرة','حلقة ابن عباس','حلقة أنس بن مالك'];
let seedN=7; const rnd=()=>{seedN=(seedN*9301+49297)%233280;return seedN/233280};
const pick=a=>a[Math.floor(rnd()*a.length)];
function base(){
  seedN=7;
  const students=[];let id=1;
  halaqat.forEach((h,hi)=>{for(let i=0;i<6;i++){students.push({id:id++,name:first[(hi*6+i)%first.length]+' '+last[(hi+i*3)%last.length],halaqa:h,complex:complexes[Math.floor(hi/4)],teacher:'المعلم '+first[(hi*2+3)%first.length]+' '+last[hi%last.length],level:pick(['المستوى الأول','المستوى الثاني','المستوى الثالث','المستوى الرابع']),juz:1+Math.floor(rnd()*28),present:rnd()>.12})}});
  const grades=[11,11.5,12,12.5,13,13.5,14,14.5,15];
  const recs=[];students.forEach(s=>{for(let d=0;d<4;d++)recs.push({student:s.name,halaqa:s.halaqa,type:d%2?'مراجعة':'حفظ جديد',surah:pick(['البقرة','آل عمران','النساء','المائدة','الأنعام','الكهف','مريم','يس','الملك','الرحمن']),faces:1+Math.floor(rnd()*3),grade:pick(grades),date:'2026-12-'+(10+d*2)})});
  const visits=[];halaqat.forEach((h,i)=>{for(let k=0;k<3;k++){const pct=68+Math.floor(rnd()*32);visits.push({halaqa:h,complex:complexes[Math.floor(i/4)],kind:k%2?'الشؤون التعليمية':'إدارة المجمع',supervisor:'المشرف '+first[(i+k)%first.length]+' '+last[(i+2)%last.length],pct,date:'2026-12-'+(5+k*5+i%4)})}});
  const tasks=halaqat.map((h,i)=>({title:pick(['متابعة سجل الحضور','مراجعة خطة الحفظ','زيارة متابعة','تحديث بيانات الطلاب','اجتماع المعلمين']),halaqa:h,done:i%3===0,due:'2026-12-'+(18+i%10)}));
  const weeks=[];halaqat.forEach((h,i)=>{const w=[0,1,2,3].map(()=>70+Math.floor(rnd()*30));weeks.push({halaqa:h,complex:complexes[Math.floor(i/4)],teacher:'المعلم '+first[(i*2+3)%first.length]+' '+last[i%last.length],students:18+Math.floor(rnd()*14),weeks:w})});
  return {complexes,halaqat,students,recs,visits,tasks,weeks,seededAt:new Date().toISOString()};
}
function loadLocal(){try{const s=localStorage.getItem(KEY);if(s)return JSON.parse(s)}catch(e){}const d=base();saveLocal(d);return d}
function saveLocal(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
let fb=null;
async function firestore(){
  if(fb)return fb;
  if(!window.FIREBASE_CONFIG||!window.FIREBASE_CONFIG.apiKey)return null;
  try{
    const app=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const fs=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const a=app.initializeApp(window.FIREBASE_CONFIG);
    fb={db:fs.getFirestore(a),fs};return fb;
  }catch(e){return null}
}
window.DemoDB={
  data:loadLocal(),
  async sync(space){
    const f=await firestore();if(!f)return 'محلي';
    try{
      const ref=f.fs.doc(f.db,'portfolioDemo',space);
      const snap=await f.fs.getDoc(ref);
      if(snap.exists()&&snap.data().json){this.data=JSON.parse(snap.data().json);saveLocal(this.data)}
      else await f.fs.setDoc(ref,{json:JSON.stringify(this.data),updatedAt:new Date().toISOString()});
      return 'متصل بقاعدة البيانات';
    }catch(e){return 'محلي'}
  },
  async save(space){
    saveLocal(this.data);
    const f=await firestore();if(!f)return;
    try{await f.fs.setDoc(f.fs.doc(f.db,'portfolioDemo',space),{json:JSON.stringify(this.data),updatedAt:new Date().toISOString()})}catch(e){}
  },
  reset(){localStorage.removeItem(KEY);this.data=base();saveLocal(this.data)}
};
window.DEMO_NOTICE='هذه البرامج للعرض فقط، لذلك لا توجد فيها كلمات مرور، ويمكن برمجة أي موقع إن شاء الله حسب طلب الجمعية';
})();
