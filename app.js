import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";

const $ = (id) => document.getElementById(id);
const state = { entered:false, currentBook:null, books:[], filtered:[], genre:"All", page:0, pages:[], fontSize:19, speech:false, favorites:JSON.parse(localStorage.getItem("lumen-favorites")||"[]"), progress:JSON.parse(localStorage.getItem("lumen-progress")||"{}"), bookmarks:JSON.parse(localStorage.getItem("lumen-bookmarks")||"{}"), ambience:false };
const sceneRoot = $("scene");
let scene,camera,renderer,controls,clock,player={height:1.7,speed:5.2},raycaster,interactive=[],move={forward:false,back:false,left:false,right:false},nearBook=null,ambienceCtx=null;

function makeLibrary(){
  scene=new THREE.Scene(); scene.background=new THREE.Color(0x17120e); scene.fog=new THREE.FogExp2(0x17120e,.026);
  camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,100); camera.position.set(0,1.7,7);
  renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18; sceneRoot.appendChild(renderer.domElement);
  controls=new PointerLockControls(camera,renderer.domElement); clock=new THREE.Clock(); raycaster=new THREE.Raycaster();
  scene.add(new THREE.HemisphereLight(0xc9b5a0,0x21150d,1.35));
  const warm=new THREE.PointLight(0xffbd70,65,28,2); warm.position.set(0,5,0); warm.castShadow=true; scene.add(warm);
  addRoom(); addShelves(); addFurniture(); addWindows(); addDust();
  window.addEventListener("resize",resize); controls.addEventListener("lock",()=>{ $("welcomeCard").classList.add("hidden"); $("crosshair").style.opacity=1; $("bottomHint").style.opacity=.65; });
  controls.addEventListener("unlock",()=>{ if(state.entered){ $("crosshair").style.opacity=0; $("bottomHint").style.opacity=.25; } });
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
  for(let side of [-1,1])for(let z=-10;z<=10;z+=5){
    const x=side*10.5;box(2.2,6.6,.55,shelfMat,x,3.4,z);
    for(let y=1.05;y<6.5;y+=1.05)box(2.35,.12,.75,edge,x,y,z);
    for(let level=0;level<5;level++){
      for(let i=0;i<12;i++){
        const h=.55+Math.random()*.3,w=.12+Math.random()*.08;
        const b=box(w,h,.43,mat(colors[Math.floor(Math.random()*colors.length)]),x-1.02+i*.185,1.12+level*1.05+h/2,z);
        b.rotation.z=(Math.random()-.5)*.07;
      }
    }
    const glow=new THREE.PointLight(0xffc27b,7,5);glow.position.set(x,6.7,z);scene.add(glow);
    // labels / shelf end details
    box(2.1,.08,.08,edge,x,6.85,z-.3);
  }
  // central low shelves
  for(let z=-7;z<=7;z+=7){box(5,1.25,.8,shelfMat,0,.65,z);box(5.1,.1,.9,edge,0,1.25,z);
    for(let i=0;i<25;i++){let h=.45+Math.random()*.3;box(.13,h,.55,mat(colors[i%colors.length]),-2.35+i*.195,.9+h/2,z);}
  }
  // visible interactive book pedestals with labels
  const positions=[[-5,1.3,-5,"Science"],[5,1.3,-5,"History"],[-5,1.3,7,"Literature"],[5,1.3,7,"Fantasy"]];
  positions.forEach(([x,y,z,genre])=>{box(1.2,.25,1.2,edge,x,y-.12,z);const b=box(.65,.16,.85,mat(0x8d653b),x,y+.08,z);b.rotation.z=-.12;b.userData={genre,bookSpot:true};interactive.push(b);});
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
  const fire=new THREE.PointLight(0xff762e,22,9,2);fire.position.set(0,1.3,-12.8);scene.add(fire);
  // clock
  const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.55,32),mat(0xbba27d));clockFace.position.set(0,6.3,-13.55);scene.add(clockFace);
}
function addWindows(){
  const glass=new THREE.MeshStandardMaterial({color:0x263b49,emissive:0x152632,roughness:.2});
  for(let z of [-8,0,8]){
    box(.08,4,3,mat(0x7b5736),-14,5,z);box(.08,4,3,mat(0x7b5736),14,5,z);
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(.06,3.5),glass);pane.position.set(-13.93,5,z);scene.add(pane);
    const pane2=pane.clone();pane2.position.x=13.93;scene.add(pane2);
    for(let side of [-1,1]){box(.12,4,.12,mat(0x956d43),side*13.88,5,z);box(.12,.12,3,mat(0x956d43),side*13.88,5,z);}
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
  if(controls?.isLocked){
    const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.y=0;dir.normalize();const right=new THREE.Vector3().crossVectors(dir,camera.up).normalize();
    const velocity=new THREE.Vector3();if(move.forward)velocity.add(dir);if(move.back)velocity.sub(dir);if(move.left)velocity.sub(right);if(move.right)velocity.add(right);
    if(velocity.lengthSq()){velocity.normalize().multiplyScalar(player.speed*dt);controls.getObject().position.add(velocity);}
    const p=controls.getObject().position;p.x=THREE.MathUtils.clamp(p.x,-13,13);p.z=THREE.MathUtils.clamp(p.z,-13,13);p.y=player.height;
    detectBook();
  }
  renderer.render(scene,camera);
}
function detectBook(){
  // Interactions are intentionally placed near the central collection pedestals.
  const p=camera.position;let best=null,bestD=2.8;
  interactive.forEach(o=>{const d=o.position.distanceTo(p);if(d<bestD){best=o;bestD=d;}});
  nearBook=best;$("interactionHint").classList.toggle("show",!!best);
  if(best)$("interactionHint").innerHTML=`Press <kbd>E</kbd> to explore ${best.userData.genre}`;
}
function enter(){state.entered=true;controls.lock();$("welcomeCard").classList.add("hidden");}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function openPanel(type="discover"){
  const panel=$("sidePanel");panel.classList.add("open");
  const titles={discover:"Discover books",genres:"Explore the halls",favorites:"Your favorites",progress:"Reading journey",shelf:"My bookshelf"};
  $("panelTitle").textContent=titles[type]||titles.discover;
  if(type==="genres"){renderGenres();return;}
  if(type==="progress"){renderProgress();return;}
  if(type==="favorites"){renderBookList(state.books.filter(b=>state.favorites.includes(b.id)));return;}
  if(type==="shelf"){renderBookList(state.books.filter(b=>state.favorites.includes(b.id)));return;}
  renderSearch();
}
function renderGenres(){
  $("panelContent").innerHTML=`<div class="empty-state">Every shelf holds a different universe.</div><div class="filter-row">${["Science","History","Literature","Fantasy","Philosophy"].map(g=>`<button class="chip" data-genre="${g}">${g}</button>`).join("")}</div><p class="panel-note">Choose a hall to discover books from the collection. The shelves in the 3D world are waiting for you.</p>`;
  $("panelContent").querySelectorAll("[data-genre]").forEach(b=>b.onclick=()=>{openSearchWithGenre(b.dataset.genre);});
}
function openSearchWithGenre(g){state.genre=g;openPanel("discover");}
function renderProgress(){
  const count=Object.keys(state.progress).length;const saved=state.favorites.length;
  $("panelContent").innerHTML=`<div class="empty-state">A little reading, a little wonder.</div><div class="book-meta">${count} book(s) started · ${saved} saved to your shelf</div><div class="panel-note">Your reading progress and favorites are stored on this device in your browser.</div>`;
}
function renderSearch(){
  $("panelContent").innerHTML=`<input class="search-box" id="bookSearch" placeholder="Search title, author or subject…"><div class="filter-row" id="genreFilters">${["All","Science","History","Literature","Fantasy","Philosophy"].map(g=>`<button class="chip ${state.genre===g?"active":""}" data-g="${g}">${g}</button>`).join("")}</div><div class="book-list" id="bookList"><div class="empty-state">Finding something wonderful…</div></div><p class="panel-note">Catalog powered by Project Gutenberg via Gutendex. Availability and download formats depend on each book's source.</p>`;
  $("bookSearch").addEventListener("input",e=>searchBooks(e.target.value));
  $("genreFilters").querySelectorAll("button").forEach(b=>b.onclick=()=>{state.genre=b.dataset.g;renderSearch();});
  searchBooks(state.genre==="All"?"":state.genre);
}
let searchTimer;
async function searchBooks(query=""){
  clearTimeout(searchTimer);searchTimer=setTimeout(async()=>{
    const list=$("bookList");if(!list)return;list.innerHTML='<div class="empty-state">Turning pages…</div>';
    try{
      const url=query?`https://gutendex.com/books/?search=${encodeURIComponent(query)}`:"https://gutendex.com/books/?sort=popular";
      const response=await fetch(url);if(!response.ok)throw new Error("Catalog unavailable");
      const data=await response.json();state.books=data.results.map(normalizeBook);state.filtered=state.books;renderBookList(state.books);
    }catch(e){list.innerHTML='<div class="empty-state">The catalog is taking a quiet moment. Please try again.</div><p class="panel-note">Check your internet connection. You can also browse <a href="https://www.gutenberg.org/" target="_blank" rel="noopener">Project Gutenberg</a>.</p>';}
  },250);
}
function normalizeBook(b){
  const formats=b.formats||{};const textUrl=formats["text/plain; charset=utf-8"]||formats["text/plain"]||formats["text/plain; charset=us-ascii"];
  const cover=`https://www.gutenberg.org/cache/epub/${b.id}/pg${b.id}.cover.medium.jpg`;
  return {id:String(b.id),title:b.title,author:(b.authors||[]).map(a=>a.name).join(", ")||"Unknown author",subjects:b.subjects||[],languages:b.languages||[],downloads:b.download_count||0,formats,textUrl,cover,source:`https://www.gutenberg.org/ebooks/${b.id}`};
}
function renderBookList(books){
  const list=$("bookList");if(!list)return;
  if(!books.length){list.innerHTML='<div class="empty-state">No books found on this shelf yet.</div>';return;}
  list.innerHTML=books.slice(0,30).map(b=>`<div class="book-card" data-id="${b.id}"><img src="${b.cover}" alt="" onerror="this.src='https://placehold.co/120x180/33271d/d8bd91?text=Book'"><div><small>PROJECT GUTENBERG</small><h3>${escapeHtml(b.title)}</h3><p>${escapeHtml(b.author)}</p><p>${b.downloads.toLocaleString()} downloads</p></div></div>`).join("");
  list.querySelectorAll(".book-card").forEach(card=>card.onclick=()=>{const b=books.find(x=>x.id===card.dataset.id);if(b)openBook(b);});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openBook(book){
  state.currentBook=book;$("bookTitle").textContent=book.title;$("bookAuthor").textContent=book.author;$("bookCover").src=book.cover;
  $("bookDescription").textContent=(book.subjects||[]).slice(0,3).join(" · ")||"A public-domain work from the Project Gutenberg collection.";
  $("bookMeta").textContent=`${(book.languages||[]).join(", ").toUpperCase()}  ·  ${book.downloads.toLocaleString()} downloads`;
  $("sourceNote").innerHTML=`Source: <a href="${book.source}" target="_blank" rel="noopener">Project Gutenberg</a>. This work's legal status may vary by country.`;
  $("favoriteButton").textContent=state.favorites.includes(book.id)?"♥ Saved":"♡ Save";
  $("bookModal").classList.add("open");
}
function closeBook(){$("bookModal").classList.remove("open");}
async function openReader(book){
  if(!book.textUrl){toast("A readable text format is not available for this book.");return;}
  closeBook();$("reader").classList.add("open");$("reader").classList.remove("dark");
  $("readerBookTitle").textContent=book.title;$("readerBookAuthor").textContent=book.author;
  $("readerText").innerHTML="<p>Loading the pages…</p>";
  try{
    const r=await fetch(book.textUrl);if(!r.ok)throw new Error("Unable to load text");let text=await r.text();
    text=text.replace(/^\uFEFF/,"").replace(/\r/g,"").replace(/The Project Gutenberg.*?START OF THE PROJECT GUTENBERG EBOOK.*?\n/i,"").replace(/\n\*\*\* START OF THE PROJECT GUTENBERG EBOOK.*?\*\*\*\n/i,"").replace(/\n\*\*\* END OF THE PROJECT GUTENBERG EBOOK.*$/is,"");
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
function stopSpeech(){speechSynthesis.cancel();state.speech=false;}
function speakPage(){if(!("speechSynthesis" in window)){toast("Speech is not supported in this browser.");return;}stopSpeech();const text=(state.pages[state.page]||"").slice(0,12000);const utterance=new SpeechSynthesisUtterance(text);utterance.rate=1;utterance.onend=()=>{state.speech=false;};state.speech=true;speechSynthesis.speak(utterance);}
function downloadBook(){
  const b=state.currentBook;if(!b)return;const formats=b.formats||{};
  const preferred=["application/epub+zip","application/pdf","text/plain; charset=utf-8","text/plain"];
  const key=preferred.find(k=>formats[k]);const url=key?formats[key]:null;
  if(url){window.open(url,"_blank","noopener");toast("Opening the available book file…");}
  else{window.open(b.source,"_blank","noopener");toast("No direct file found. Open the source page for available formats.");}
}
function toggleFavorite(){const b=state.currentBook;if(!b)return;const i=state.favorites.indexOf(b.id);if(i>=0)state.favorites.splice(i,1);else state.favorites.push(b.id);localStorage.setItem("lumen-favorites",JSON.stringify(state.favorites));$("favoriteButton").textContent=i>=0?"♡ Save":"♥ Saved";toast(i>=0?"Removed from your shelf":"Saved to your shelf");}
function addBookmark(){if(!state.currentBook)return;const id=state.currentBook.id;state.bookmarks[id]=state.bookmarks[id]||[];state.bookmarks[id].push(state.page);localStorage.setItem("lumen-bookmarks",JSON.stringify(state.bookmarks));toast("Bookmark saved");}
function toggleAmbience(){if(state.ambience){ambienceCtx?.suspend();state.ambience=false;$("soundToggle").textContent="♫";toast("Ambience paused");return;}try{ambienceCtx=ambienceCtx||new (window.AudioContext||window.webkitAudioContext)();ambienceCtx.resume();const osc=ambienceCtx.createOscillator(),gain=ambienceCtx.createGain();const filter=ambienceCtx.createBiquadFilter();osc.type="sine";osc.frequency.value=68;filter.type="lowpass";filter.frequency.value=110;gain.gain.value=.012;osc.connect(filter).connect(gain).connect(ambienceCtx.destination);osc.start();state.ambience=true;$("soundToggle").textContent="◖";toast("Soft ambient tone enabled");}catch(e){toast("Audio is unavailable in this browser.");}}
function interact(){if(nearBook){openPanel("discover");toast(`${nearBook.userData.genre} collection — choose a real book from the catalog.`);}}
function bind(){
  $("enterButton").onclick=enter;$("helpButton").onclick=()=>$("helpModal").classList.add("open");$("closeHelp").onclick=()=>$("helpModal").classList.remove("open");$("gotIt").onclick=()=>$("helpModal").classList.remove("open");
  $("closePanel").onclick=()=>$("sidePanel").classList.remove("open");$("closeBook").onclick=closeBook;$("readButton").onclick=()=>state.currentBook&&openReader(state.currentBook);$("downloadButton").onclick=downloadBook;$("favoriteButton").onclick=toggleFavorite;$("listenButton").onclick=()=>{if(state.currentBook)openReader(state.currentBook).then(()=>setTimeout(speakPage,700));};
  $("readerClose").onclick=()=>{stopSpeech();$("reader").classList.remove("open");};$("readerListen").onclick=speakPage;$("stopSpeech").onclick=stopSpeech;$("nextPage").onclick=()=>{if(state.page<state.pages.length-1){state.page++;renderPage();if(state.speech)speakPage();}};$("prevPage").onclick=()=>{if(state.page>0){state.page--;renderPage();if(state.speech)speakPage();}};
  $("fontDown").onclick=()=>{state.fontSize=Math.max(14,state.fontSize-1);$("readerText").style.fontSize=state.fontSize+"px";};$("fontUp").onclick=()=>{state.fontSize=Math.min(27,state.fontSize+1);$("readerText").style.fontSize=state.fontSize+"px";};$("themeToggle").onclick=()=>$("reader").classList.toggle("dark");$("bookmarkButton").onclick=addBookmark;$("soundToggle").onclick=toggleAmbience;$("shelfButton").onclick=()=>openPanel("shelf");
  document.querySelectorAll(".rail-button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".rail-button").forEach(x=>x.classList.remove("active"));b.classList.add("active");openPanel(b.dataset.panel);});
  window.addEventListener("keydown",e=>{if(e.code==="KeyW")move.forward=true;if(e.code==="KeyS")move.back=true;if(e.code==="KeyA")move.left=true;if(e.code==="KeyD")move.right=true;if(e.code==="KeyE"&&controls.isLocked)interact();});
  window.addEventListener("keyup",e=>{if(e.code==="KeyW")move.forward=false;if(e.code==="KeyS")move.back=false;if(e.code==="KeyA")move.left=false;if(e.code==="KeyD")move.right=false;});
  $("scene").addEventListener("click",()=>{if(state.entered&&!controls.isLocked&&!$("sidePanel").classList.contains("open")&&!$("reader").classList.contains("open")&&!$("bookModal").classList.contains("open"))controls.lock();});
}
makeLibrary();bind();openPanel("discover");
