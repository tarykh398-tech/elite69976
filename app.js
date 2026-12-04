const $=id=>document.getElementById(id);
const CATS=["الكل","مهرجانات","شعبي","راب مصري","رومانسي","طرب","أخرى"];
let db=null,storage=null,auth=null,user=null,isAdmin=false,tracks=[],favorites=new Set(),playlists=[],view="home",category="الكل",query="",current=null,unsubscribeTracks=null;
const audio=$("audio");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)};
const time=n=>Number.isFinite(n)?`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`:"0:00";
function init(){
 $("year").textContent=new Date().getFullYear();
 $("adminCategory").innerHTML=CATS.slice(1).map(c=>`<option>${c}</option>`).join("");
 $("categories").innerHTML=CATS.slice(1).map(c=>`<button class="cat" data-cat="${c}">${c}</button>`).join("");
 $("chips").innerHTML=CATS.map(c=>`<button class="chip" data-cat="${c}">${c}</button>`).join("");
 if(!firebaseReady){say("أكمل إعداد Firebase أولاً — راجع README");return;}
 auth=firebase.auth();db=firebase.firestore();storage=firebase.storage();
 $("loginBtn").onclick=()=>{const p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(e=>say("تعذر تسجيل الدخول: "+e.message));};
 auth.onAuthStateChanged(async u=>{
  user=u;isAdmin=!!u&&u.email.toLowerCase()===ADMIN_EMAIL.toLowerCase();
  renderAccount();
  if(unsubscribeTracks)unsubscribeTracks();
  if(db) unsubscribeTracks=db.collection("tracks").orderBy("createdAt","desc").onSnapshot(s=>{tracks=s.docs.map(d=>({id:d.id,...d.data()}));render();if(isAdmin)renderAdmin();},e=>say("خطأ تحميل الأغاني: "+e.message));
  if(u){await loadUserData();}else{favorites.clear();playlists=[];render();}
 });
}
function renderAccount(){
 if(!user){$("accountArea").innerHTML='<button class="google-btn" id="loginBtn">تسجيل الدخول بـ Google</button>';$("loginBtn").onclick=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>say(e.message));return;}
 $("accountArea").innerHTML=`<div class="user"><img src="${esc(user.photoURL||"")}" alt=""><span>${esc(user.displayName||user.email)}</span>${isAdmin?'<button id="adminBtn" class="adminbtn">لوحة التحكم</button>':""}<button id="logoutBtn" class="logout">خروج</button></div>`;
 $("logoutBtn").onclick=()=>auth.signOut();
 if(isAdmin)$("adminBtn").onclick=()=>{renderAdmin();$("adminModal").showModal();};
}
async function loadUserData(){
 const ref=db.collection("users").doc(user.uid);
 try{const snap=await ref.get();if(!snap.exists)await ref.set({name:user.displayName||"",email:user.email||"",photo:user.photoURL||"",createdAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
 const fav=await ref.collection("favorites").get();favorites=new Set(fav.docs.map(d=>d.id));
 const pls=await ref.collection("playlists").get();playlists=pls.docs.map(d=>({id:d.id,...d.data()}));
 render();}catch(e){say("تعذر تحميل مكتبتك: "+e.message);}
}
function render(){
 const filtered=tracks.filter(t=>(view!=="favorites"||favorites.has(t.id))&&(view!=="category"||t.category===category)&&(category==="الكل"||view==="category"||t.category===category)&&(!query||(t.title+" "+t.artist+" "+t.category).toLowerCase().includes(query.toLowerCase())));
 const names={home:["اختيارات طرب","اسمع الجديد"],popular:["الأكثر استماعاً","الأغاني الأكثر تشغيلًا"],favorites:["مكتبتك","الأغاني المفضلة"],playlists:["مكتبتك","قوائم التشغيل"],category:[category,"تصفح التصنيف"]};
 $("subheading").textContent=names[view][0];$("title").textContent=names[view][1];
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 document.querySelectorAll("[data-cat]").forEach(b=>b.classList.toggle("active",b.dataset.cat===category));
 let list=[...filtered];if(view==="popular")list.sort((a,b)=>(b.plays||0)-(a.plays||0));
 $("count").textContent=`${view==="playlists"?playlists.length:list.length} ${view==="playlists"?"قائمة":"أغنية"}`;
 if(view==="playlists"){
  $("tracks").innerHTML=playlists.map(p=>`<article class="track"><div class="art">♫</div><b>${esc(p.name)}</b><small>${(p.trackIds||[]).length} أغنية</small><button data-playlist="${p.id}">تشغيل أول أغنية</button></article>`).join("");
  $("empty").classList.toggle("hidden",playlists.length>0);return;
 }
 $("tracks").innerHTML=list.map(t=>`<article class="track"><div class="art">${t.coverUrl?`<img src="${esc(t.coverUrl)}">`:"♪"}<button class="coverplay" data-play="${t.id}">▶</button></div><div class="trackline"><div><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></div><button class="heart ${favorites.has(t.id)?"liked":""}" data-fav="${t.id}">${favorites.has(t.id)?"♥":"♡"}</button></div><small>${esc(t.category)} · ▶ ${t.plays||0}</small></article>`).join("");
 $("empty").classList.toggle("hidden",list.length>0);
}
async function favorite(id){
 if(!user){say("سجّل الدخول بـ Google لحفظ المفضلة");return;}
 const ref=db.collection("users").doc(user.uid).collection("favorites").doc(id);
 try{if(favorites.has(id)){await ref.delete();favorites.delete(id);}else{await ref.set({createdAt:firebase.firestore.FieldValue.serverTimestamp()});favorites.add(id);}render();updateHeart();}catch(e){say(e.message);}
}
function updateHeart(){$("favCurrent").textContent=current&&favorites.has(current.id)?"♥":"♡";}
async function play(id){
 const t=tracks.find(x=>x.id===id);if(!t)return;current=t;
 audio.src=t.audioUrl;$("nowTitle").textContent=t.title;$("nowArtist").textContent=t.artist;$("mini").innerHTML=t.coverUrl?`<img src="${esc(t.coverUrl)}">`:"♪";
 try{await audio.play();await db.collection("tracks").doc(id).update({plays:firebase.firestore.FieldValue.increment(1)});}catch(e){say("تعذر تشغيل الأغنية");}
 updateHeart();$("toggle").textContent="Ⅱ";
}
function next(dir){if(!tracks.length)return;let i=tracks.findIndex(t=>t.id===current?.id);play(tracks[(i+dir+tracks.length)%tracks.length].id);}
document.addEventListener("click",e=>{
 const p=e.target.closest("[data-play]");if(p)play(p.dataset.play);
 const f=e.target.closest("[data-fav]");if(f)favorite(f.dataset.fav);
 const c=e.target.closest("[data-cat]");if(c){category=c.dataset.cat;view=category==="الكل"?"home":"category";render();}
 const n=e.target.closest("[data-view]");if(n){view=n.dataset.view;category="الكل";render();}
 const close=e.target.closest("[data-close]");if(close)$(close.dataset.close).close();
 const pl=e.target.closest("[data-playlist]");if(pl){const item=playlists.find(x=>x.id===pl.dataset.playlist);if(item?.trackIds?.length)play(item.trackIds[0]);else say("القائمة فارغة");}
});
$("search").oninput=e=>{query=e.target.value;render();};
$("browse").onclick=()=>{view="home";category="الكل";$("search").value="";query="";render();};
$("toggle").onclick=()=>{if(!current){if(tracks[0])play(tracks[0].id);return;}if(audio.paused)audio.play();else audio.pause();};
$("prev").onclick=()=>next(-1);$("next").onclick=()=>next(1);
$("favCurrent").onclick=()=>current?favorite(current.id):say("اختار أغنية أولاً");
$("volume").oninput=e=>audio.volume=Number(e.target.value);audio.volume=.8;
audio.ontimeupdate=()=>{if(audio.duration){$("seek").value=audio.currentTime/audio.duration*100;$("elapsed").textContent=time(audio.currentTime);$("length").textContent=time(audio.duration);}};
$("seek").oninput=e=>{if(audio.duration)audio.currentTime=Number(e.target.value)/100*audio.duration;};
audio.onended=()=>next(1);audio.onplay=()=>$("toggle").textContent="Ⅱ";audio.onpause=()=>$("toggle").textContent="▶";
$("uploadForm").onsubmit=async e=>{
 e.preventDefault();if(!isAdmin){say("غير مصرح");return;}
 const fd=new FormData(e.target),af=fd.get("audio"),cf=fd.get("cover");if(!af?.size)return;
 const btn=e.target.querySelector("button");btn.disabled=true;btn.textContent="جاري الرفع...";
 try{
  const id=crypto.randomUUID(),audioRef=storage.ref(`tracks/${id}/${af.name}`);
  const aSnap=await audioRef.put(af),audioUrl=await aSnap.ref.getDownloadURL();let coverUrl="";
  if(cf?.size){const cRef=storage.ref(`covers/${id}/${cf.name}`);const cSnap=await cRef.put(cf);coverUrl=await cSnap.ref.getDownloadURL();}
  await db.collection("tracks").doc(id).set({title:fd.get("title").trim(),artist:fd.get("artist").trim(),category:fd.get("category"),audioUrl,coverUrl,plays:0,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
  e.target.reset();say("تم رفع الأغنية بنجاح");renderAdmin();
 }catch(err){say("فشل الرفع: "+err.message);}finally{btn.disabled=false;btn.textContent="رفع الأغنية للموقع";}
};
async function renderAdmin(){
 $("adminTracks").innerHTML=tracks.map(t=>`<div class="adminrow"><span>${esc(t.title)} — ${esc(t.artist)}</span><button data-delete="${t.id}">حذف</button></div>`).join("")||"لا توجد أغاني.";
}
document.addEventListener("click",async e=>{
 const d=e.target.closest("[data-delete]");if(!d)return;if(!isAdmin){say("غير مصرح");return;}
 if(!confirm("حذف الأغنية نهائياً؟"))return;
 try{await db.collection("tracks").doc(d.dataset.delete).delete();say("تم حذف بيانات الأغنية. احذف ملفاتها من Storage عند الحاجة.");}catch(err){say(err.message);}
});
$("playlistForm").onsubmit=async e=>{e.preventDefault();if(!user){say("سجّل الدخول أولاً");return;}const name=new FormData(e.target).get("name").trim();try{await db.collection("users").doc(user.uid).collection("playlists").add({name,trackIds:[],createdAt:firebase.firestore.FieldValue.serverTimestamp()});await loadUserData();$("playlistModal").close();say("تم إنشاء القائمة");}catch(err){say(err.message);}};
document.querySelector(".nav[data-view=playlists]").addEventListener("dblclick",()=>{if(!user){say("سجّل الدخول أولاً");return;} $("playlistModal").showModal();});
init();
