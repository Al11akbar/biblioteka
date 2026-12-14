import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

import { BOOKS, GENRES } from "./catalog.js";

const $ = (id) => document.getElementById(id);
const state = { entered:false, currentBook:null, books:BOOKS, filtered:[], genre:"All", page:0, pages:[], fontSize:19, speech:false, favorites:JSON.parse(localStorage.getItem("lumen-favorites")||"[]"), progress:JSON.parse(localStorage.getItem("lumen-progress")||"{}"), bookmarks:JSON.parse(localStorage.getItem("lumen-bookmarks")||"{}"), ambience:false };
const sceneRoot = $("scene");
let scene,camera,renderer,controls,clock,player={height:1.7,speed:5.2},interactive=[],move={forward:false,back:false,left:false,right:false},nearBook=null,ambienceCtx=null;
const isTouch=matchMedia("(pointer: coarse)").matches;
const forwardVector=new THREE.Vector3(),rightVector=new THREE.Vector3(),velocityVector=new THREE.Vector3();
let touchLook=null, rainMaterial, flameLight, flameGroup, frozenFrame=false;

function makeLibrary(){
  scene=new THREE.Scene(); scene.background=new THREE.Color(0x17120e); scene.fog=new THREE.FogExp2(0x17120e,.026);
  camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,100); camera.position.set(0,1.7,7);
  renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18; sceneRoot.appendChild(renderer.domElement);
  controls=new PointerLockControls(camera,renderer.domElement); clock=new THREE.Clock();
  scene.add(new THREE.HemisphereLight(0xc9b5a0,0x21150d,1.35));
  const warm=new THREE.PointLight(0xffbd70,65,28,2); warm.position.set(0,5,0); warm.castShadow=true; scene.add(warm);
  addRoom(); addShelves(); addFurniture(); addWindows(); addDust();
  window.addEventListener("resize",resize); controls.addEventListener("lock",()=>{ $("welcomeCard").classList.add("hidden"); $("crosshair").style.opacity=1; $("bottomHint").style.opacity=.65; });
  controls.addEventListener("unlock",()=>{ if(state.entered){ releaseView(); $("crosshair").style.opacity=0; $("bottomHint").style.opacity=.25; } });
  animate();
}
function mat(color,rough=.8){return new THREE.MeshStandardMaterial({color,roughness:rough});}
function box(w,h,d,material,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
function addRoom(){
  const wood=mat(0x38261a),dark=mat(0x211811),floor=mat(0x493322),trim=mat(0x735034);
  box(28,.35,30,floor,0,-.2,0,false);
  for(let x=-14;x<=14;x+=2)box(.035,.01,30,trim,x,-.015,0,false);
  box(28,.35,.5,dark,0,0,-14.8);box(28,.35,.5,dark,0,0,14.8);
  box(.5,10,30,dark,-14.2,5,0);box(.5,10,30,dark,14.2,5,0);
  box(28,.5,30,wood,0,10,0);
  // ceiling beams
  for(let x=-12;x<=12;x+=4)box(.25,.35,30,trim,x,9.65,0);
  // columns
  for(let x of [-12,12])for(let z of [-11,-4,4,11]){box(.65,8,.65,trim,x,4,z);box(.95,.35,.95,wood,x,7.9,z);box(.95,.3,.95,wood,x,.25,z);}
  // rug
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(8,12),new THREE.MeshStandardMaterial({color:0x45251c,roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.005,-1);scene.add(rug);
  // rear arch-like decorative wall panels
  for(let x=-10;x<=10;x+=5){box(2.7,6,.22,wood,x,4,-14.45);box(2.3,5.5,.05,mat(0x2c2018),x,4,-14.3,false);}
}
function addShelves(){
  const shelfMat=mat(0x4b3020),edge=mat(0x8a6038),colors=[0x6a3027,0x29483e,0x9a7442,0x303c55,0x674d68,0x8a5530,0x445b57];
  const spines=colors.map(c=>mat(c)), placements=spines.map(()=>[]);
  function placeSpine(color,w,h,d,x,y,z,tilt=0){placements[color].push([w,h,d,x,y,z,tilt]);}
  for(let side of [-1,1])for(let z=-10;z<=10;z+=5){
    const x=side*10.5;box(2.2,6.6,.55,shelfMat,x,3.4,z);
    for(let y=1.05;y<6.5;y+=1.05)box(2.35,.12,.75,edge,x,y,z);
    for(let level=0;level<5;level++){
      for(let i=0;i<12;i++){
        const h=.55+Math.random()*.3,w=.12+Math.random()*.08;
        placeSpine(Math.floor(Math.random()*spines.length),w,h,.43,x-1.02+i*.185,1.12+level*1.05+h/2,z+.35,(Math.random()-.5)*.07);
      }
    }
    const glow=new THREE.PointLight(0xffc27b,7,5);glow.position.set(x,6.7,z);scene.add(glow);
    // labels / shelf end details
    box(2.1,.08,.08,edge,x,6.85,z-.3);
  }
  // central low shelves
  for(let z=-7;z<=7;z+=7){box(5,1.25,.8,shelfMat,0,.65,z);box(5.1,.1,.9,edge,0,1.25,z);
    for(let i=0;i<25;i++){let h=.45+Math.random()*.3;placeSpine(i%colors.length,.13,h,.55,-2.35+i*.195,.9+h/2,z+.45);}
  }
  const geom=new THREE.BoxGeometry(1,1,1), transform=new THREE.Object3D();
  placements.forEach((poses,color)=>{
    const batch=new THREE.InstancedMesh(geom,spines[color],poses.length);
    poses.forEach(([w,h,d,x,y,z,tilt],i)=>{
      transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.z=tilt;transform.updateMatrix();
      batch.setMatrixAt(i,transform.matrix);
    });
    batch.receiveShadow=true;batch.instanceMatrix.needsUpdate=true;scene.add(batch);
  });
  // Nine physical volumes, grouped on three low display stands along the aisles.
  const positions=[[-4.3,4.8],[4.3,4.8],[-4.3,-5.1]];
  const tints=[0xb77548,0x467264,0x664978];
  GENRES.forEach((genre,k)=>{
    const [x,z]=positions[k];
    box(3.4,.14,1.15,edge,x,1.19,z);box(2.8,1.08,.8,shelfMat,x,.56,z);
    const title=labelTexture(genre,512,100);
    const plaque=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.35),new THREE.MeshBasicMaterial({map:title,transparent:true,side:THREE.DoubleSide}));
    plaque.position.set(x,.86,z+.411);scene.add(plaque);
    BOOKS.filter(b=>b.genre===genre).forEach((book,j)=>{
      const bx=x+(j-1)*1.07;
      box(.61,.12,.82,mat(0xd8c7a4),bx,1.32,z,false);
      const coverMaterial=new THREE.MeshStandardMaterial({map:labelTexture(book.short,384,512),color:tints[k],roughness:.68});
      const b=box(.68,.05,.89,[spines[k],spines[k],coverMaterial,spines[k],spines[k],spines[k]],bx,1.405,z);
      b.userData={book,bookSpot:true};interactive.push(b);
    });
    const lamp=new THREE.PointLight(0xffc07e,8,5,2);lamp.position.set(x,2.25,z+.4);scene.add(lamp);
  });
}
function labelTexture(label,w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");
  ctx.fillStyle=h>w?"#392a23":"#25190f";ctx.fillRect(0,0,w,h);ctx.strokeStyle="#cba671";ctx.lineWidth=3;ctx.strokeRect(12,12,w-24,h-24);
  ctx.fillStyle="#f7dfb3";ctx.font=(h>w?"bold 41px":"bold 49px")+" Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
  const lines=label.split("|");lines.forEach((line,i)=>ctx.fillText(line,w/2,h/2+(i-(lines.length-1)/2)*52,w-42));
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx;
}
function addFurniture(){
  const leather=mat(0x4a281e),brass=mat(0xb18a4e),wood=mat(0x553923);
  // central reading table
  box(4,.18,2.2,wood,0,1.35,1);for(let x of [-1.7,1.7])for(let z of [.2,1.8])box(.16,1.3,.16,brass,x,.65,z);
  for(let x of [-3.2,3.2])for(let z of [-1,3]){box(1.1,.35,1,leather,x,.55,z);box(1.1,.8,.22,leather,x,1,z-.4);box(.15,.65,.15,wood,x-.4,.3,z);box(.15,.65,.15,wood,x+.4,.3,z);}
  // lamps
  for(let x of [-1.3,1.3]){box(.32,.04,.32,brass,x,1.48,1);const l=new THREE.PointLight(0xffbd75,8,5);l.position.set(x,2,1);scene.add(l);}
  // fireplace at back
  box(3.3,3.5,.55,mat(0x3a2920),0,1.8,-13.9);box(2.1,2.2,.15,mat(0x100b08),0,1.3,-13.55);
  flameLight=new THREE.PointLight(0xff762e,31,11,2);flameLight.position.set(0,1.3,-12.8);scene.add(flameLight);
  box(2.25,.13,.85,brass,0,.2,-13.42);
  for(let x of [-.58,0,.58])box(.48,.15,.48,wood,x,.34,-13.25,false);
  const fireCanvas=document.createElement("canvas");fireCanvas.width=64;fireCanvas.height=128;
  const ctx=fireCanvas.getContext("2d"), gradient=ctx.createRadialGradient(32,90,2,32,88,49);
  gradient.addColorStop(0,"#fff2b6");gradient.addColorStop(.28,"#ffad46");gradient.addColorStop(.58,"#ff552dc9");gradient.addColorStop(1,"#ff320000");ctx.scale(1,1);ctx.fillStyle=gradient;ctx.beginPath();ctx.ellipse(32,73,23,49,-.12,0,Math.PI*2);ctx.fill();
  const flame=new THREE.CanvasTexture(fireCanvas);flame.colorSpace=THREE.SRGBColorSpace;
  flameGroup=new THREE.Group();for(let i=0;i<6;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:flame,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set((i-2.5)*.25,.72,-13.14+(i%2)*.13);m.scale.set(.62,1.22,1);flameGroup.add(m);}scene.add(flameGroup);
  // clock
  const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.55,32),mat(0xbba27d));clockFace.position.set(0,6.3,-13.55);scene.add(clockFace);
}
function addWindows(){
  rainMaterial=new THREE.ShaderMaterial({uniforms:{time:{value:0}},side:THREE.DoubleSide,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv; uniform float time; void main(){
      vec2 uv=vUv; vec3 col=mix(vec3(.035,.066,.094),vec3(.09,.14,.19),uv.y);
      float moon=(1.-smoothstep(.098,.105,distance(uv,vec2(.68,.74))));col+=moon*vec3(.29,.32,.32);
      vec2 lane=vec2(uv.x+uv.y*.17,uv.y);float n=floor(lane.x*92.);float r=fract(sin(n*17.123)*152.81);
      float drop=(1.-smoothstep(.07,.22,abs(fract(lane.x*92.)-.5)))*smoothstep(.80,.96,fract(lane.y*2.+time*(.72+r*.55)+r*13.))*r;
      col+=drop*vec3(.18,.28,.33);gl_FragColor=vec4(col,1.);}`});
  const frame=mat(0x8c6241);
  for(let z of [-8,0,8])for(let side of [-1,1]){
    const x=side*13.84;
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(3.1,4.1),rainMaterial);
    pane.rotation.y=-side*Math.PI/2;pane.position.set(x,5,z);scene.add(pane);
    for(let offset of [-1.56,0,1.56])box(.19,4.23,.12,frame,x-side*.07,5,z+offset);
    for(let y of [2.9,4.95,7.1])box(.22,.13,3.27,frame,x-side*.07,y,z);
  }
}
function addDust(){
  const count=350,positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*24;positions[i*3+1]=Math.random()*8;positions[i*3+2]=(Math.random()-.5)*25;}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xe4c18d,size:.035,transparent:true,opacity:.5}));scene.add(points);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
  if(!isOverlay()&&(controls?.isLocked || (isTouch&&state.entered))){
    const dir=forwardVector;camera.getWorldDirection(dir);dir.y=0;dir.normalize();const right=rightVector.crossVectors(dir,camera.up).normalize();
    const velocity=velocityVector.set(0,0,0);if(move.forward)velocity.add(dir);if(move.back)velocity.sub(dir);if(move.left)velocity.sub(right);if(move.right)velocity.add(right);
    if(velocity.lengthSq()){velocity.normalize().multiplyScalar(player.speed*dt);controls.getObject().position.add(velocity);}
    const p=controls.getObject().position;p.x=THREE.MathUtils.clamp(p.x,-13,13);p.z=THREE.MathUtils.clamp(p.z,-13,13);p.y=player.height;
    detectBook();
  }
  if(isOverlay() && frozenFrame)return;
  frozenFrame=isOverlay();
  const t=clock.elapsedTime;
  if(rainMaterial)rainMaterial.uniforms.time.value=t;
  if(flameLight){flameLight.intensity=27+Math.sin(t*7)*3+Math.sin(t*13)*2;flameGroup.children.forEach((m,i)=>{m.scale.y=1.14+Math.sin(t*(4+i*.55)+i)*.23;m.position.y=.71+Math.sin(t*5+i)*.045;});}
  renderer.render(scene,camera);
}
function detectBook(){
  const p=camera.position, dir=camera.getWorldDirection(forwardVector);dir.y=0;dir.normalize();
  let best=null,bestScore=Infinity, closest=null, closestD=2.35;
  for(const o of interactive){
    const dx=o.position.x-p.x,dz=o.position.z-p.z,dist=Math.hypot(dx,dz);
    if(dist<closestD){closestD=dist;closest=o;}
    const look=(dir.x*dx+dir.z*dz)/Math.max(.001,dist);
    if(dist<2.75 && look>.28 && dist+(1-look)*2.3<bestScore){best=o;bestScore=dist+(1-look)*2.3;}
  }
  const previous=nearBook;nearBook=best||closest;
  if(nearBook!==previous){
    $("interactionHint").classList.toggle("show",!!nearBook);
    if(nearBook)$("interactionHint").textContent=(isTouch?"Взять: ":"E · Взять: ")+nearBook.userData.book.title;
  }
}
function isOverlay(){return ["sidePanel","bookModal","reader","helpModal"].some(id=>$(id).classList.contains("open"))||!$("audioDialog").hidden;}
function releaseView(){if(controls?.isLocked)controls.unlock();Object.keys(move).forEach(k=>move[k]=false);$("interactionHint").classList.remove("show");nearBook=null;}
function enter(){state.entered=true;document.body.classList.add("entered");$("welcomeCard").classList.add("hidden");if(!isTouch&&controls)controls.lock();}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function openPanel(type="discover"){
  releaseView();
  const panel=$("sidePanel");panel.classList.add("open");
  const titles={discover:"Найти книгу",genres:"Жанры",favorites:"Избранное",progress:"Прогресс чтения",shelf:"Моя полка"};
  $("panelTitle").textContent=titles[type]||titles.discover;
  if(type==="genres"){renderGenres();return;}
  if(type==="progress"){renderProgress();return;}
  if(type==="favorites"){$("panelContent").innerHTML='<div class="book-list" id="bookList"></div>';renderBookList(state.books.filter(b=>state.favorites.includes(b.id)));return;}
  if(type==="shelf"){$("panelContent").innerHTML='<div class="book-list" id="bookList"></div>';renderBookList(state.books.filter(b=>state.favorites.includes(b.id)));return;}
  renderSearch();
}
function renderGenres(){
  $("panelContent").innerHTML=`<div class="filter-row">${GENRES.map(g=>`<button class="chip" data-genre="${g}">${g}</button>`).join("")}</div><p class="panel-note">На каждой стойке в зале три книги. Здесь можно открыть любую сразу.</p>`;
  $("panelContent").querySelectorAll("[data-genre]").forEach(b=>b.onclick=()=>{state.genre=b.dataset.genre;openPanel("discover");});
}
function renderProgress(){
  $("panelContent").innerHTML=`<div class="empty-state">Начато книг: ${Object.keys(state.progress).length} · В избранном: ${state.favorites.length}</div><p class="panel-note">Прогресс сохраняется в браузере на этом устройстве.</p>`;
}
function renderSearch(query=""){
  $("panelContent").innerHTML=`<input class="search-box" id="bookSearch" aria-label="Поиск книг" placeholder="Название или автор…"><div class="filter-row" id="genreFilters">${["All",...GENRES].map(g=>`<button class="chip ${state.genre===g?"active":""}" data-g="${g}">${g==="All"?"Все":g}</button>`).join("")}</div><div class="book-list" id="bookList"></div><p class="panel-note">Полные тексты и записи на английском. Источники: Project Gutenberg и LibriVox.</p>`;
  $("bookSearch").value=query;
  $("bookSearch").addEventListener("input",e=>searchBooks(e.target.value));
  $("genreFilters").querySelectorAll("button").forEach(b=>b.onclick=()=>{state.genre=b.dataset.g;renderSearch($("bookSearch").value);});
  searchBooks(query);
}
function searchBooks(query){
  const q=query.toLocaleLowerCase().trim();
  renderBookList(BOOKS.filter(b=>(state.genre==="All"||state.genre===b.genre)&&[b.title,b.titleRu,b.author].some(v=>v.toLocaleLowerCase().includes(q))));
}
function renderBookList(books){
  const list=$("bookList");if(!list)return;
  if(!books.length){list.innerHTML='<div class="empty-state">Книг не найдено.</div>';return;}
  list.innerHTML=books.map(b=>`<button type="button" class="book-card" data-id="${b.id}"><img src="${b.cover}" alt=""><div><small>${b.genre.toUpperCase()}</small><h3>${escapeHtml(b.titleRu)}</h3><p>${escapeHtml(b.author)}</p></div></button>`).join("");
  list.querySelectorAll(".book-card").forEach(card=>card.onclick=()=>openBook(BOOKS.find(x=>x.id===card.dataset.id)));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openBook(book){
  releaseView();
  state.currentBook=book;$("bookTitle").textContent=book.titleRu;$("bookAuthor").textContent=book.author;$("bookCover").src=book.cover;
  $("bookDescription").textContent=book.title+" · "+book.description;
  $("bookMeta").textContent=book.genre+" · EN · "+book.tracks.length+" аудиоглав";
  $("sourceNote").innerHTML=`<a href="${book.source}" target="_blank" rel="noopener">Текст: Project Gutenberg</a> · <a href="${book.audioSource}" target="_blank" rel="noopener">Запись: LibriVox</a>`;
  $("favoriteButton").textContent=state.favorites.includes(book.id)?"♥ В избранном":"♡ В избранное";
  $("bookModal").classList.add("open");
}
function closeBook(){$("bookModal").classList.remove("open");}
async function openReader(book){
  if(!book.textUrl){toast("A readable text format is not available for this book.");return;}
  closeBook();$("reader").classList.add("open");$("reader").classList.remove("dark");
  $("readerBookTitle").textContent=book.title;$("readerBookAuthor").textContent=book.author;
  state.pages=[];state.page=0;$("pageNumber").textContent="Загрузка…";
  $("readerText").innerHTML="<p>Открываю книгу…</p>";
  try{
    const r=await fetch(book.textUrl);if(!r.ok)throw new Error("Unable to load text");let text=await r.text();
    text=text.replace(/^\uFEFF/,"").replace(/\r/g,"").replace(/The Project Gutenberg.*?START OF THE PROJECT GUTENBERG EBOOK.*?\n/i,"").replace(/\n\*\*\* START OF THE PROJECT GUTENBERG EBOOK.*?\*\*\*\n/i,"").replace(/\n\*\*\* END OF THE PROJECT GUTENBERG EBOOK.*$/is,"");
    if(state.currentBook!==book||!$("reader").classList.contains("open"))return;
    state.pages=splitPages(text,2400);state.page=Math.min(state.progress[book.id]?.page||0,state.pages.length-1);renderPage();
  }catch(e){$("readerText").innerHTML=`<p>We couldn't load this text inside the reader. Open the original source instead: <a href="${book.source}" target="_blank" rel="noopener">Project Gutenberg</a>.</p>`;toast("Reader could not load this source.");}
}
function splitPages(text,size){const paras=text.split(/\n\s*\n/);const pages=[];let current="";for(const p of paras){if((current+p).length>size&&current){pages.push(current.trim());current="";}current+=p+"\n\n";}if(current.trim())pages.push(current.trim());return pages.length?pages:["No text available."];}
function renderPage(){
  const page=state.pages[state.page]||"";$("readerText").innerHTML=page.split(/\n\n+/).map(p=>`<p>${escapeHtml(p.trim())}</p>`).join("");
  $("readerText").style.fontSize=state.fontSize+"px";$("pageNumber").textContent=`PAGE ${state.page+1} / ${state.pages.length}`;
  const percent=Math.round((state.page+1)/Math.max(1,state.pages.length)*100);$("progressBar").style.width=percent+"%";$("progressLabel").textContent=percent+"% completed";
  if(state.currentBook){state.progress[state.currentBook.id]={page:state.page,title:state.currentBook.title};localStorage.setItem("lumen-progress",JSON.stringify(state.progress));}
}
function stopSpeech(){window.speechSynthesis?.cancel();state.speech=false;}
function speakPage(){if(!("speechSynthesis" in window)){toast("Speech is not supported in this browser.");return;}stopSpeech();const text=(state.pages[state.page]||"").slice(0,12000);const utterance=new SpeechSynthesisUtterance(text);utterance.lang="en";utterance.rate=1;utterance.onend=()=>{state.speech=false;};state.speech=true;speechSynthesis.speak(utterance);}
function downloadBook(){
  const b=state.currentBook;if(!b)return;
  const a=document.createElement("a");a.href=b.textUrl;a.download=`gutenberg-${b.id}.txt`;document.body.appendChild(a);a.click();a.remove();
}
function openAudio(book){
  stopSpeech();
  const list=$("audioChapter"), player=$("audioPlayer");
  $("audioTitle").textContent=book.titleRu;$("audioSource").href=book.audioSource;
  const hint="Фрагмент доступен сразу. Для полных глав нужен интернет.";
  list.replaceChildren(new Option("Фрагмент · без интернета","-1"),...book.tracks.map(([label],i)=>new Option(label,String(i))));
  const select=(index,autoplay)=>{
    list.value=String(index);$("audioStatus").textContent=hint;
    player.src=index<0?`./books/audio/${book.id}.mp3`:book.tracks[index][1];
    if(autoplay)player.play().catch(()=>{});
  };
  list.onchange=()=>select(Number(list.value),!player.paused);
  player.onended=()=>{const index=Number(list.value);if(index>=0&&index+1<book.tracks.length)select(index+1,true);};
  player.onerror=()=>{$("audioStatus").textContent="Не удалось загрузить запись. Выбери фрагмент или открой полную запись на LibriVox.";};
  $("audioDialog").hidden=false;select(-1,false);$("closeAudio").focus();
}
function closeAudio(){
  const player=$("audioPlayer");player.pause();player.onerror=null;player.removeAttribute("src");player.load();$("audioDialog").hidden=true;$("listenButton").focus();
}
function toggleFavorite(){const b=state.currentBook;if(!b)return;const i=state.favorites.indexOf(b.id);if(i>=0)state.favorites.splice(i,1);else state.favorites.push(b.id);localStorage.setItem("lumen-favorites",JSON.stringify(state.favorites));$("favoriteButton").textContent=i>=0?"♡ В избранное":"♥ В избранном";toast(i>=0?"Removed from your shelf":"Saved to your shelf");}
function addBookmark(){if(!state.currentBook)return;const id=state.currentBook.id;state.bookmarks[id]=state.bookmarks[id]||[];state.bookmarks[id].push(state.page);localStorage.setItem("lumen-bookmarks",JSON.stringify(state.bookmarks));toast("Bookmark saved");}
async function toggleAmbience(){
  try{
    if(state.ambience){await ambienceCtx.suspend();state.ambience=false;$("soundToggle").textContent="♫";return;}
    if(!ambienceCtx){
      ambienceCtx=new (window.AudioContext||window.webkitAudioContext)();
      const rate=ambienceCtx.sampleRate,buffer=ambienceCtx.createBuffer(1,rate*3,rate),samples=buffer.getChannelData(0);
      let slow=0;for(let i=0;i<samples.length;i++){slow=.94*slow+.06*(Math.random()*2-1);samples[i]=slow;}
      const source=ambienceCtx.createBufferSource(),filter=ambienceCtx.createBiquadFilter(),gain=ambienceCtx.createGain();
      source.buffer=buffer;source.loop=true;filter.type="lowpass";filter.frequency.value=1100;gain.gain.value=.13;
      source.connect(filter).connect(gain).connect(ambienceCtx.destination);source.start();
    }
    await ambienceCtx.resume();state.ambience=true;$("soundToggle").textContent="◖";
  }catch(e){toast("Фоновый звук недоступен.");}
}
function interact(){if(nearBook)openBook(nearBook.userData.book);}
function setupTouch(){
  if(!isTouch)return;
  const canvas=sceneRoot;
  canvas.addEventListener("pointerdown",e=>{if(!state.entered||isOverlay())return;touchLook=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{
    if(!touchLook||e.pointerId!==touchLook[0]||isOverlay()||!camera)return;
    camera.rotation.order="YXZ";camera.rotation.y-=(e.clientX-touchLook[1])*.006;
    camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-(e.clientY-touchLook[2])*.006,-1.42,1.42);touchLook=[e.pointerId,e.clientX,e.clientY];
  });
  for(const type of ["pointerup","pointercancel"])canvas.addEventListener(type,()=>{touchLook=null;});
  for(const button of document.querySelectorAll("[data-move]")){
    button.addEventListener("pointerdown",e=>{e.preventDefault();move[button.dataset.move]=true;button.setPointerCapture(e.pointerId);});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,()=>{move[button.dataset.move]=false;});
  }
}
function bind(){
  $("enterButton").onclick=enter;$("helpButton").onclick=()=>{releaseView();$("helpModal").classList.add("open");};$("closeHelp").onclick=()=>$("helpModal").classList.remove("open");$("gotIt").onclick=()=>$("helpModal").classList.remove("open");
  $("closePanel").onclick=()=>$("sidePanel").classList.remove("open");$("closeBook").onclick=closeBook;$("readButton").onclick=()=>state.currentBook&&openReader(state.currentBook);$("downloadButton").onclick=downloadBook;$("favoriteButton").onclick=toggleFavorite;$("listenButton").onclick=()=>{if(state.currentBook)openAudio(state.currentBook);};
  $("closeAudio").onclick=closeAudio;$("interactionHint").onclick=interact;setupTouch();
  window.addEventListener("blur",()=>{Object.keys(move).forEach(k=>move[k]=false);});
  $("readerClose").onclick=()=>{stopSpeech();$("reader").classList.remove("open");};$("readerListen").onclick=speakPage;$("stopSpeech").onclick=stopSpeech;$("nextPage").onclick=()=>{if(state.page<state.pages.length-1){state.page++;renderPage();if(state.speech)speakPage();}};$("prevPage").onclick=()=>{if(state.page>0){state.page--;renderPage();if(state.speech)speakPage();}};
  $("fontDown").onclick=()=>{state.fontSize=Math.max(14,state.fontSize-1);$("readerText").style.fontSize=state.fontSize+"px";};$("fontUp").onclick=()=>{state.fontSize=Math.min(27,state.fontSize+1);$("readerText").style.fontSize=state.fontSize+"px";};$("themeToggle").onclick=()=>$("reader").classList.toggle("dark");$("bookmarkButton").onclick=addBookmark;$("soundToggle").onclick=toggleAmbience;$("shelfButton").onclick=()=>openPanel("shelf");
  document.querySelectorAll(".rail-button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".rail-button").forEach(x=>x.classList.remove("active"));b.classList.add("active");openPanel(b.dataset.panel);});
  window.addEventListener("keydown",e=>{if(e.code==="Escape"&&!$("audioDialog").hidden){closeAudio();return;}if(isOverlay())return;if(e.code==="KeyW")move.forward=true;if(e.code==="KeyS")move.back=true;if(e.code==="KeyA")move.left=true;if(e.code==="KeyD")move.right=true;if(e.code==="KeyE"&&controls?.isLocked&&!e.repeat)interact();});
  window.addEventListener("keyup",e=>{if(e.code==="KeyW")move.forward=false;if(e.code==="KeyS")move.back=false;if(e.code==="KeyA")move.left=false;if(e.code==="KeyD")move.right=false;});
  $("scene").addEventListener("click",()=>{if(state.entered&&!isTouch&&controls&&!controls.isLocked&&!isOverlay())controls.lock();});
}
bind();
try{makeLibrary();}catch(error){console.warn("3D unavailable",error.message);document.body.classList.add("no-3d");$("enterButton").onclick=()=>{enter();openPanel("discover");};$("enterButton").textContent="Открыть каталог";}
