// Edit wedding copy, date, venue and links here. All displayed event details use this object.
const INVITATION = {
  bride: 'ശ്രീലത കെ. എസ് (കല)',
  brideDisplay: 'ശ്രീലത (കല)',
  groom: 'അജിത് കുമാർ',
  date: '2026-12-20T12:10:00+05:30',
  dateMalayalam: '2026 ഡിസംബർ 20',
  time: 'പകൽ 11:50 നും 12:30 നും ഇടയിൽ',
  venue: 'ഞാലിയിൽ ഭഗവതി ക്ഷേത്രം',
  address: 'കവിയൂർ, തിരുവല്ല',
  mapUrl: 'https://maps.google.com/?q=ഞാലിയിൽ+ഭഗവതി+ക്ഷേത്രം,+കവിയൂർ,+തിരുവല്ല',
  music: 'assets/wedding-music.mp3',
  images: {
    cover: 'assets/cover-art.png',
    couple: 'assets/couple-photo.png',
    lastPage: 'assets/last-page-botanical.png',
    routeMap: 'assets/route-map.png',
    gallery: [
      { src: 'assets/novel-page-one.jpg', alt: 'പ്രണയവരികൾ അടയാളപ്പെടുത്തിയ മലയാളം നോവൽ താൾ', caption: 'ഒരു താളിൽ പ്രണയം' },
      { src: 'assets/novel-page-two.jpg', alt: 'സാരാമ്മയുടെ കത്തുള്ള മലയാളം നോവൽ താൾ', caption: 'ഹൃദയത്തോട് ചേർന്ന വരികൾ' }
    ]
  },
  pages: [
    { left: 'letter', right: 'family' },
    { left: 'date', right: 'route' },
    { left: 'blank', right: 'photo' }
  ]
};

const $ = (selector, root = document) => root.querySelector(selector);
const book = $('#book'), cover = $('#cover'), spread = $('#spread');
const prevButton = $('#prevPage'), nextButton = $('#nextPage'), pageCount = $('#pageCount');
const stageHint = $('#stageHint'), turnSheet = $('#turnSheet'), music = $('#music');
const petalLayer = $('#petalLayer'), toast = $('#toast');
let pageIndex = -1, isTurning = false, scratched = false;

const pageTemplates = {
  letter: `<div class="page-copy"><span class="salute">പ്രിയപ്പെട്ടവരെ,</span><p>ജീവിതം യൗവനതീക്ഷ്ണവും ഹൃദയം പ്രേമസുരഭിലവുമായിരിക്കുന്ന ഈ അസുലഭ കാലഘട്ടത്തിൽ, ഞാൻ വിവാഹിതയാകാൻ തീരുമാനിച്ച വിവരം അറിയിച്ചുകൊള്ളുന്നു.</p><p>ഗാഢമായി ചിന്തിച്ച്, മധുരോദാരമായി വിവാഹത്തിൽ പങ്കെടുക്കണമെന്നു അഭ്യർത്ഥിച്ചുകൊണ്ട്,</p><span class="signature">നിങ്ങളുടെ സ്വന്തം,<br>ശ്രീലത (കല)</span></div>`,
  family: `<div class="family-copy"><p>തിരുവല്ല കവിയൂരിലെ കളത്തിൽ വീട്ടിൽ കെ. കെ. ശിവൻകുട്ടിയുടെയും തങ്കമണി പി. റ്റിയുടെയും മകൾ</p><p class="couple-names">${INVITATION.bride}<span>&</span>${INVITATION.groom}</p><p>അടൂർ മണക്കാല വെള്ളക്കുളങ്ങര ബോധി ഹൗസിൽ ഡോ. കെ. നാണുവിന്റെയും കെ. ഗിരിജാമണിയുടെയും മകൻ</p></div>`,
  date: `<div class="combined-event"><h2 class="page-title">ആ ദിനത്തിനായി …</h2><div class="scratch-card"><div class="date-under"><span>ഞങ്ങളുടെ മംഗളദിനം</span><strong>${INVITATION.dateMalayalam}</strong></div><canvas class="scratch-canvas" aria-label="SCRATCH HERE"></canvas><span class="scratch-tip">SCRATCH HERE</span></div><div class="ornament">— ❀ —</div><div class="combined-info"><span class="eyebrow">മുഹൂർത്തം</span><p>${INVITATION.time}</p><strong>${INVITATION.venue}</strong><span>${INVITATION.address}</span><div class="mini-countdown" data-countdown><div><b data-days>—</b>ദിവസം</div><div><b data-hours>—</b>മണി</div><div><b data-minutes>—</b>മിനിറ്റ്</div></div></div></div>`,
  route: `<div class="route-page-content"><img src="${INVITATION.images.routeMap}" alt="ഞാലിയിൽ ഭഗവതി ക്ഷേത്രത്തിലേക്കുള്ള വിവിധ യാത്രാമാർഗങ്ങൾ"><a class="page-link" href="${INVITATION.mapUrl}" target="_blank" rel="noreferrer">ഗൂഗിൾ മാപ്പിൽ വഴി കാണുക ↗</a></div>`,
  photo: `<div class="last-art"><img src="${INVITATION.images.lastPage}" alt="വധൂവരന്മാരുടെ ചിത്രവും സസ്യാലങ്കാരവും ഉള്ള വിവാഹ ക്ഷണ താൾ"></div>`
};

function pageNumber(){ return pageIndex < 0 ? 'കവർ' : (INVITATION.pages[pageIndex].right === 'photo' ? 'അവസാന താൾ' : `താൾ ${pageIndex * 2 + 1} — ${pageIndex * 2 + 2}`); }
function updateControls(){
  const isOpen = pageIndex >= 0;
  book.classList.toggle('is-open', isOpen);
  book.dataset.spread = isOpen ? String(pageIndex + 1) : 'cover';
  spread.hidden = !isOpen;
  prevButton.disabled = !isOpen;
  nextButton.textContent = isOpen && pageIndex === INVITATION.pages.length - 1 ? '↻' : '→';
  nextButton.setAttribute('aria-label', isOpen && pageIndex === INVITATION.pages.length - 1 ? 'കവർ വീണ്ടും കാണുക' : 'അടുത്ത പേജ്');
  pageCount.textContent = pageNumber();
  stageHint.textContent = isOpen ? 'അടുത്ത താളിലേക്ക് നീങ്ങാൻ വലത്തേക്ക് തൊടൂ' : 'തുറക്കാൻ പുസ്തകത്തിൽ തൊടൂ';
}
function renderSpread(){
  const items = INVITATION.pages[pageIndex];
  spread.classList.toggle('photo-spread', items.right === 'photo');
  if(items.right === 'photo') spread.innerHTML = `<section class="book-page photo-page">${pageTemplates.photo}</section>`;
  else spread.innerHTML = `<section class="book-page left">${pageTemplates[items.left]}<span class="page-number">${pageIndex * 2 + 1}</span></section><section class="book-page right${items.right === 'route' ? ' route-page' : ''}">${pageTemplates[items.right]}<span class="page-number">${pageIndex * 2 + 2}</span></section>`;
  if(items.left === 'date'){
    if(!scratched) initScratch(spread.querySelector('.scratch-canvas'));
    updateCountdown();
  }
}
function turnTo(index){
  if(isTurning) return;
  if(index >= INVITATION.pages.length){pageIndex=-1;updateControls();return;}
  if(index < 0){pageIndex=-1;updateControls();return;}
  isTurning = true;
  turnSheet.classList.remove('turning');
  void turnSheet.offsetWidth;
  turnSheet.classList.add('turning');
  window.setTimeout(()=>{pageIndex=index;renderSpread();updateControls();isTurning=false;turnSheet.classList.remove('turning');},360);
}
function openBook(){if(pageIndex<0)turnTo(0);}
cover.addEventListener('click',openBook);
cover.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openBook();}});
nextButton.addEventListener('click',()=>turnTo(pageIndex<0?0:(pageIndex===INVITATION.pages.length-1?-1:pageIndex+1)));
prevButton.addEventListener('click',()=>turnTo(pageIndex-1));
spread.addEventListener('click',event=>{
  if(event.target.closest('a,button,canvas,figure')) return;
  const box=spread.getBoundingClientRect();
  if(event.clientX>box.left+box.width*.58)turnTo(pageIndex+1);
  else if(event.clientX<box.left+box.width*.42)turnTo(pageIndex-1);
});
let touchX=0;
spread.addEventListener('touchstart',event=>{touchX=event.changedTouches[0].clientX;},{passive:true});
spread.addEventListener('touchend',event=>{const dx=event.changedTouches[0].clientX-touchX;if(Math.abs(dx)>48)turnTo(pageIndex+(dx<0?1:-1));},{passive:true});

function initScratch(canvas){
  const ctx=canvas.getContext('2d');
  const resize=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#c9c0ad';ctx.fillRect(0,0,rect.width,rect.height);ctx.fillStyle='#827963';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText('ഇവിടെ ഉരച്ച് തീയതി കാണൂ',rect.width/2,rect.height/2);ctx.globalCompositeOperation='destination-out';};
  resize();
  let drawing=false, cleared=0;
  const scratch=(event)=>{if(!drawing)return;const rect=canvas.getBoundingClientRect(),point=event.touches?event.touches[0]:event;ctx.beginPath();ctx.arc(point.clientX-rect.left,point.clientY-rect.top,22,0,Math.PI*2);ctx.fill();cleared++;if(cleared===1)canvas.setPointerCapture?.(event.pointerId);if(cleared>40){const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let transparent=0;for(let i=3;i<pixels.length;i+=16)if(pixels[i]<20)transparent++;if(transparent/(pixels.length/16)>.38)revealDate(canvas);}};
  canvas.addEventListener('pointerdown',event=>{drawing=true;canvas.setPointerCapture(event.pointerId);scratch(event)});
  canvas.addEventListener('pointermove',scratch);
  ['pointerup','pointercancel','pointerleave'].forEach(name=>canvas.addEventListener(name,()=>drawing=false));
  window.addEventListener('resize',resize,{once:true});
}
function revealDate(canvas){if(scratched)return;scratched=true;canvas.style.opacity='0';canvas.style.pointerEvents='none';burstPetals();}
function burstPetals(){for(let i=0;i<28;i++){const petal=document.createElement('i');petal.className='petal';petal.style.left=`${Math.random()*100}%`;petal.style.animationDuration=`${3+Math.random()*3}s`;petal.style.animationDelay=`${Math.random()*.9}s`;petal.style.setProperty('--drift',`${Math.random()*180-90}px`);petalLayer.append(petal);setTimeout(()=>petal.remove(),7500);}}

function updateCountdown(){
  const target=Date.parse(INVITATION.date);
  if(!Number.isFinite(target)) return;
  const remaining=Math.max(0,Math.floor((target-Date.now())/1000));
  const values={days:Math.floor(remaining/86400),hours:Math.floor(remaining%86400/3600),minutes:Math.floor(remaining%3600/60),seconds:remaining%60};
  for(const [key,value] of Object.entries(values)){const node=$(`#${key}`);if(node)node.textContent=String(value).padStart(2,'0');document.querySelectorAll(`[data-${key}]`).forEach(el=>el.textContent=String(value).padStart(2,'0'));}
}
function setEventDetails(){
  $('#cover img').src=INVITATION.images.cover;
  music.src=INVITATION.music;
  const headline=$('#coupleHeadline');
  if(headline) headline.innerHTML=`${INVITATION.brideDisplay} <i>&</i> ${INVITATION.groom}`;
  document.title=`മാംഗല്യം | ${INVITATION.brideDisplay} & ${INVITATION.groom}`;
  const setText=(selector,value)=>{const node=$(selector);if(node)node.textContent=value;};
  setText('#eventDateText',INVITATION.dateMalayalam);
  setText('#eventTimeText',INVITATION.time);
  setText('#venueName',INVITATION.venue);
  setText('#venueAddress',INVITATION.address);
  const mapLink=$('#mapLink');if(mapLink)mapLink.href=INVITATION.mapUrl;
  const gallery=$('#photoGallery');
  if(gallery)gallery.innerHTML=INVITATION.images.gallery.map(photo=>`<figure><img src="${photo.src}" alt="${photo.alt}"><figcaption>${photo.caption}</figcaption></figure>`).join('');
  $('meta[property="og:title"]').content=`മാംഗല്യം — ${INVITATION.brideDisplay} & ${INVITATION.groom}`;
  $('meta[property="og:description"]').content=`സ്നേഹത്തോടെ ക്ഷണിക്കുന്നു — ${INVITATION.dateMalayalam}, ${INVITATION.venue}, ${INVITATION.address}.`;
  $('meta[property="og:image"]').content=new URL(INVITATION.images.cover,location.href).href;
}
setEventDetails();updateCountdown();setInterval(updateCountdown,1000);updateControls();

$('.sound-toggle').addEventListener('click',async event=>{
  if(music.paused){try{await music.play();event.currentTarget.setAttribute('aria-pressed','true');event.currentTarget.setAttribute('aria-label','സംഗീതം നിർത്തുക');}catch{showToast('സംഗീതം ആരംഭിക്കാനായില്ല. വീണ്ടും തൊടൂ.');}}
  else{music.pause();event.currentTarget.setAttribute('aria-pressed','false');event.currentTarget.setAttribute('aria-label','സംഗീതം ഓണാക്കുക');}
});
function showToast(message){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2400);}
$('.share-button').addEventListener('click',async()=>{
  const shareData={title:document.title,text:`${INVITATION.bride} & ${INVITATION.groom} — ${INVITATION.dateMalayalam}, ${INVITATION.venue}, ${INVITATION.address}`,url:location.href};
  if(navigator.share){try{await navigator.share(shareData);}catch(error){if(error.name!=='AbortError')showToast('പങ്കിടാൻ കഴിഞ്ഞില്ല.');}}
  else if(navigator.clipboard){try{await navigator.clipboard.writeText(shareData.url);showToast('ക്ഷണ ലിങ്ക് പകർത്തി.');}catch{showToast('ഈ ലിങ്ക് പകർത്തി പങ്കിടൂ.');}}
});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
