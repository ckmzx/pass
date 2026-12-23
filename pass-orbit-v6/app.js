const pendingEvents=[]
function flushPassEvents(){
 if(typeof window.wcs?.event!=='function')return
 while(pendingEvents.length){
  const name=pendingEvents.shift()
  try{window.wcs.event('PassSongdo',name)}catch{}
 }
}
function passEvent(name){
 if(!window.wcs_add?.wa)return
 if(pendingEvents.length<60)pendingEvents.push(name)
 flushPassEvents()
}
function passLink(e){
 const a=e.target.closest('a[href]')
 if(!a)return
 if(a.protocol==='tel:')passEvent('PhoneClick')
 else if(a.hostname==='naver.me'&&a.pathname==='/5ZJnyauB')passEvent('NaverBooking')
 else if(['instagram.com','www.instagram.com'].includes(a.hostname))passEvent('InstagramClick')
 else if(a.pathname.endsWith('/honors.html'))passEvent('HonorsClick')
}
document.addEventListener('click',passLink,true)
const winter=new Date(Date.now()+32400000).getUTCMonth()
const isWinter=winter===11||winter<2
const offerCSS=`
#sheet #enroll{max-height:none;background:#f9fbff}
#enroll .offer-head{background:linear-gradient(125deg,#edf6ff,#bddaff);color:#102f60;padding:14px 20px 17px}
#enroll .offer-head small{color:#265997}
#enroll h2{letter-spacing:-.05em;color:#12376c}
#enroll li{padding:9px 2px}
#enroll li b{color:#174a93}
#enroll .offer-actions a:first-child{background:#175cc8;color:white}
#enroll .offer-actions a:last-child{background:#e1edff;color:#113f83}
`
const $=id=>document.getElementById(id),stage=$('stage'),modal=$('modal'),content=$('content'),viewer=$('viewer')
const labels=['명예의 전당','시설 안내','프로그램','합격 관리','오시는 길','상담 신청','재원생 메뉴','온라인 관리','센터 소개','협력 업체','인사말','자주 묻는 질문','모집 안내','소셜 미디어']
let stack=[]
// Panel templates and shared styles arrive in one compressed JS request.
// Hold at most four live documents, including the one being displayed.
const recent=new Map()
function prepare(i){
 if(recent.has(i))return recent.get(i)
 const [theme,html]=panels[i]
 const frame=document.createElement('iframe')
 frame.title=labels[i]||'사업자 정보'
 frame.hidden=true
 frame.style.height='min(62dvh,520px)'
 const stable=i===1&&matchMedia('(max-width:780px), (pointer:coarse)').matches
 if(stable)frame.style.height='min(90svh - 59px, 630px)'
 const init=stable?sharedJS.replace('if(window.frameElement){','if(window.frameElement && !sheet.querySelector(".pass-tour")){'):sharedJS
 const template=stable?html.replace('let playing=!reduced.matches','let playing=false').replace('loading="lazy"','loading="eager"'):html
 const tourCSS=stable?'#sheet .pass-tour a img{animation:none!important}':''
 frame.srcdoc=template.replace('<!--STYLE-->',()=>'<style>'+panelStyles[theme]+'\n'+sharedCSS+tourCSS+(i===12?offerCSS:'')+'</style>')
   .replace('<!--INIT-->',()=>'<script>document.addEventListener("click",parent.passLink,true);\n'+init+'</script>')
 content.append(frame)
 recent.set(i,frame)
 while(recent.size>4){
  const oldest=Array.from(recent.keys()).find(k=>k!==i&&recent.get(k).hidden)
  if(oldest==null)break
  recent.get(oldest).remove()
  recent.delete(oldest)
 }
 return frame
}
function show(i,back=false){
 stopMotion()
 if(!modal.open)stack=[]
 if(!back)stack.push(i)
 const width=[1220,1160,1160,1160,920,1100,1100,1160,1220,1200,1150,1050,424,980,960][i]
 modal.style.setProperty('--panel-width',width+'px')
 $('title').textContent=labels[i]||'사업자 정보'
 $('return').hidden=stack.length<2
 modal.classList.toggle('offer',i===12)
 modal.classList.toggle('tour',i===1)
 const active=prepare(i)
 recent.delete(i);recent.set(i,active)
 for(const frame of recent.values())frame.hidden=frame!==active
 if(!modal.open)modal.showModal()
 if(!back)active.contentWindow.scrollTo(0,0)
 $('close').focus({preventScroll:true})
}
function warm(el,i){
 let timer
 el.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||e.buttons)return
  timer=setTimeout(()=>{if(!modal.open&&!hold)prepare(i)},145)
 })
 el.addEventListener('pointerleave',()=>clearTimeout(timer))
 el.addEventListener('focusin',()=>{if(!modal.open&&!hold)prepare(i)})
}
$('return').onclick=()=>{stack.pop();show(stack.at(-1),true)}
function zoomPhoto(src,alt){
 const img=viewer.querySelector('img')
 img.src=src;img.alt=alt;img.className=''
 img.onclick=()=>img.classList.toggle('full')
 viewer.showModal();viewer.scrollTo(0,0)
}
function dismiss(){
 if(modal.classList.contains('out'))return
 modal.classList.add('out')
 setTimeout(()=>{modal.close()
 for(const frame of recent.values()){
  if(!frame.hidden){
   frame.contentDocument?.querySelectorAll('dialog[open]').forEach(d=>d.close())
   frame.hidden=true
  }
 }
 if(hashMenus[location.hash.slice(1)]!==undefined)history.replaceState(null,'',location.pathname+location.search)
 modal.classList.remove('out')},reduce?0:155)
}
modal.oncancel=e=>{e.preventDefault();dismiss()}
$('close').onclick=dismiss
modal.onclick=e=>{if(e.target===modal)dismiss()}
viewer.onclick=e=>{if(e.target.tagName!=='IMG')viewer.close()}
$('book').onclick=()=>show(5);$('info').onclick=()=>show(14)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let flat=false, paused=reduce, hold=null, moved=false
let prev=0, vx=0, vy=0, dx=0, dy=0, cruise=0
const SPEED=2*Math.PI/44000
const contacts=new Map()
let pinch=null
const limitZoom=z=>Math.max(.50,Math.min(1.58,z))
const buttons=labels.map((label,i)=>{
 const el=document.createElement('button')
 el.className='node'
 el.innerHTML='<span class="face"><img draggable="false" alt="" src="'+icons[i]+'">'+label+'</span>'
 el.onclick=e=>{if(flat||!moved||!e.detail){if(i===0)passEvent("HonorsClick");if(i===12)passEvent("RecruitOpen");show(i)}}
 stage.append(el)
 return el
})
// Six face centers and eight vertices of a cube, normalized to the same radius.
// Every location has the same nearest-neighbour angle, acos(1/sqrt(3)).
const gridOrder=[8,10,2,1,3,5,4,7,6,9,0,13,12]
const menuOrder=[...gridOrder,11]
const axes=[[-.79078634,.60994101,.05127316],[-.58769153,-.73317767,-.34215374],[-.17110126,-.3007033,.93824404]]
const anchors=[...axes,...axes.map(a=>a.map(x=>-x))]
for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){
 anchors.push(axes[0].map((x,i)=>(a*x+b*axes[1][i]+c*axes[2][i])/Math.sqrt(3)))
}
// A single orientation controls the whole globe. No per-item displacements.
let zoom=1, zoomTarget=1
let orientation=[1,0,0,0]
function rotate(x,y,roll=0){
 const angle=Math.hypot(x,y,roll)
 if(!angle)return
 const half=angle*.5, k=Math.sin(half)/angle
 const w=Math.cos(half), u=-y*k,v=x*k,r=roll*k
 const [a,b,c,d]=orientation
 const q=[w*a-u*b-v*c-r*d,w*b+u*a+v*d-r*c,w*c+v*a-u*d+r*b,w*d+u*c-v*b+r*a]
 const length=Math.hypot(...q)
 orientation=q.map(n=>n/length)
}
function project([x,y,z]){
 const [a,b,c,d]=orientation
 const l=2*(c*z-d*y),m=2*(d*x-b*z),n=2*(b*y-c*x)
 return [x+a*l+c*n-d*m,y+a*m+d*l-b*n,z+a*n+b*m-c*l]
}
function stopMotion(){
 contacts.clear();pinch=null
 hold=null;vx=vy=dx=dy=cruise=0
 stage.classList.remove('dragging')
}
function reset(){
 zoom=zoomTarget=1
 stopMotion()
 orientation=[1,0,0,0]
 rotate(.13,0)
 cruise=paused?0:1
}
reset()
// Assign the grid sequence once, from the nearest initial slot to the farthest.
const order=[]
anchors.map((point,i)=>({i,z:project(point)[2]}))
 .sort((a,b)=>b.z-a.z)
 .forEach(({i},rank)=>{order[i]=menuOrder[rank]})
let radius,small
function measure(){
 const w=stage.clientWidth,h=stage.clientHeight
 small=h<430?.84:1
 // A single screen-space radius keeps the sphere round through resize and zoom.
 // Let the short edge crop the globe instead of squeezing its projection.
 radius=Math.min(w,h)*(.66+.055*Math.min(1,Math.max(0,h/w-1)))
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function place(){
 for(let i=0;i<anchors.length;i++){
  const [x,y,z]=project(anchors[i]),b=buttons[order[i]]
  const size=(.785+.225*z)*small
  const depth=smooth((.06-z)/.93)
  const style=b.style
  style.transform='translate(-50%,-50%) translate3d('+x*radius*zoom+'px,'+y*radius*zoom+'px,0) scale('+size+')'
  style.zIndex=100+Math.round(z*94)
  style.opacity=(1-.65*depth).toFixed(3)
  style.filter=depth<.025?'none':'blur('+(depth*2.5).toFixed(1)+'px)'
 }
}
measure();place()
new ResizeObserver(()=>{if(!flat){measure();place()}}).observe(stage)
for(const i of menuOrder)stage.append(buttons[i])
function mode(on){
 const old=buttons.map(b=>b.getBoundingClientRect())
 stopMotion()
 buttons[11].hidden=on
 flat=on;stage.classList.toggle('flat',on);stage.scrollTop=0
 $('grid').setAttribute('aria-pressed',flat);$('orb').setAttribute('aria-pressed',!flat)
 $('motion').style.visibility=on?'hidden':'visible';$('hint').style.opacity=on?0:1
 buttons.forEach(b=>b.getAnimations().forEach(a=>a.cancel()))
 if(flat)buttons.forEach(b=>b.removeAttribute('style'))
 else {measure();place()}
 if(!reduce)buttons.forEach((b,i)=>{
  if(i===11)return
  const a=old[i],r=b.getBoundingClientRect()
  b.animate([{translate:(a.x-r.x)+'px '+(a.y-r.y)+'px'},{translate:'0 0'}],{duration:450,easing:'cubic-bezier(.18,.75,.27,1)'})
 })
}
$('grid').onclick=()=>mode(true);$('orb').onclick=()=>mode(false);$('home').onclick=()=>{reset();mode(false)}
function play(){let b=$('motion');b.setAttribute('aria-label',paused?'자동 회전 시작':'회전 멈춤');b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+(paused?'<path d="M6 3.5 21 12 6 20.5Z"/>':'<rect x="5" y="3" width="5" height="18" rx="1.2"/><rect x="14" y="3" width="5" height="18" rx="1.2"/>')+'</svg>'}
play()
$('motion').onclick=()=>{paused=!paused;stopMotion();play()}
function spacing(){
 const [p,q]=contacts.values()
 return Math.max(8,Math.hypot(p.x-q.x,p.y-q.y))
}
// Manual arc length only. Automatic rotation, inertia and pinching never count.
let manualArc=0
const medalArc=40*Math.PI
function countDrag(x,y){
 manualArc+=Math.hypot(x,y)
 if(manualArc+1e-9<medalArc)return
 manualArc=Math.max(0,manualArc-medalArc)
 celebrate()
}
function celebrate(){
 $('lap-prize')?.remove()
 const prize=document.createElement('div')
 prize.id='lap-prize'
 prize.setAttribute('role','status')
 prize.innerHTML=`<div class="lap-card">
 <svg viewBox="0 0 128 144" aria-hidden="true">
 <defs><linearGradient id="lapGold" x2=".9" y2="1"><stop stop-color="#fff7af"/><stop offset=".4" stop-color="#ffc03a"/><stop offset=".66" stop-color="#ffeb85"/><stop offset="1" stop-color="#e79016"/></linearGradient></defs>
 <path fill="#2554cd" d="M17 3h35l28 54H45z"/><path fill="#6baaff" d="M111 3H76L48 57h35z"/>
 <path stroke="#f0f7ff" stroke-width="5" d="M34 3l23 44M94 3L71 47"/>
 <circle cx="64" cy="90" r="49" fill="#bc6d11"/><circle cx="64" cy="86" r="49" fill="url(#lapGold)" stroke="#fff3ad" stroke-width="2"/>
 <circle cx="64" cy="86" r="41" stroke="#bd771b" stroke-width="2" fill="none"/>
 <text x="64" y="98" text-anchor="middle" font-size="40" font-weight="900" fill="#844006">20</text>
 <path fill="white" d="M99 29l4 13 13 4-13 4-4 13-4-13-13-4 13-4Z"/></svg>
 <small>PASS SONGDO</small><strong>지구 20바퀴 완주!</strong><span>오늘 손가락 훈련은 여기까지.</span></div>`
 document.body.append(prize)
 if(!reduce){
  for(let i=0;i<40;i++){
   const bit=document.createElement('i'),a=i*Math.PI/20,d=90+Math.random()*180
   bit.style.background=['#ffcf44','#fff','#4785ff','#ff8978'][i%4]
   prize.append(bit)
   const x=Math.cos(a)*d,y=Math.sin(a)*d
   bit.animate([{transform:'scale(0)'},{transform:'translate('+x+'px,'+y+'px) rotate(240deg)',opacity:1,offset:.42},{transform:'translate('+1.2*x+'px,'+(y+180)+'px) rotate(540deg)',opacity:0}],{duration:1450+i*13,easing:'ease-out',fill:'both'})
  }
 }
 setTimeout(()=>prize.remove(),4500)
}
stage.onpointerdown=e=>{
 if(flat||modal.open||e.button!==0||contacts.size>=2)return
 if(hold&&(hold.type!=='touch'||e.pointerType!=='touch'))return
 const point={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,t:e.timeStamp}
 if(!hold){
  stopMotion();moved=false;hold=point
 }
 contacts.set(e.pointerId,point)
 e.target.closest('button,main').setPointerCapture(e.pointerId)
 if(contacts.size===2){
  moved=true;vx=vy=0
  stage.classList.add('dragging')
  pinch={distance:spacing(),zoom}
  zoomTarget=zoom
 }
}
stage.onpointermove=e=>{
 const point=contacts.get(e.pointerId)
 if(!point)return
 if(pinch){
  point.x=e.clientX;point.y=e.clientY
  zoomTarget=limitZoom(pinch.zoom*spacing()/pinch.distance)
  return
 }
 const x=e.clientX-hold.x,y=e.clientY-hold.y,t=Math.max(4,e.timeStamp-hold.t)
 if(!moved&&Math.hypot(x,y)<5)return
 if(!moved){moved=true;stage.classList.add('dragging')}
 const ax=x/(radius*zoom),ay=y/(radius*zoom)
 rotate(ax,ay)
 countDrag(ax,ay)
 const weight=1-Math.exp(-t/48)
 vx+=(ax/t-vx)*weight;vy+=(ay/t-vy)*weight
 point.x=e.clientX;point.y=e.clientY;point.t=e.timeStamp
}
function release(e){
 if(!contacts.delete(e.pointerId))return
 if(e.type!=='pointerup')moved=true
 if(pinch){
  // Rebase on the remaining finger without inheriting any pinch velocity.
  pinch=null;hold=contacts.values().next().value;hold.t=e.timeStamp
  return
 }
 const lag=Math.max(0,e.timeStamp-hold.t)
 const damp=(paused||reduce||e.type!=='pointerup'||!moved)?0:Math.exp(-lag/42)
 const factor=damp/Math.max(1,Math.hypot(vx,vy)/.00155)
 vx*=factor;vy*=factor;hold=null
 stage.classList.remove('dragging')
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
window.addEventListener('blur',stopMotion)
// Zoom the orbit radius without changing card dimensions or orientation.
stage.addEventListener('wheel',e=>{
 if(flat||modal.open||e.ctrlKey||e.metaKey||!e.deltaY)return
 e.preventDefault()
 if(hold)return
 const pixels=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?450:1)
 const step=Math.max(-.44,Math.min(.44,pixels*.00132))
 zoomTarget=limitZoom(zoomTarget*Math.exp(-step))
},{passive:false})
onkeydown=e=>{
 if(viewer.open)return
 let x=+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),y=+(e.key==='ArrowDown')-(e.key==='ArrowUp')
 if(modal.open)return
 if(!flat&&!hold&&(x||y)){dx+=x*.36;dy+=y*.36;cruise=0}
}
function advance(dt){
 const f=1-Math.exp(-dt/85),decay=Math.exp(-dt/208)
 const coast=208*(1-decay)
 let ax=dx*f+vx*coast,ay=dy*f+vy*coast,roll=0
 dx*=1-f;dy*=1-f;vx*=decay;vy*=decay
 if(!paused){
  const tau=460,delta=(1-cruise)*(1-Math.exp(-dt/tau))
  // Tilt a single axis in depth: the left edge descends and the right rises.
  const step=SPEED*(dt-tau*delta)/Math.hypot(1,.30,.54)
  ax+=step;ay+=.30*step;roll=-.54*step
  cruise+=delta
 }
 rotate(ax,ay,roll)
}
function tick(t){
 requestAnimationFrame(tick)
 const dt=Math.max(0,Math.min(48,t-prev));prev=t
 if(flat||modal.open)return
 if(!hold)advance(dt)
 zoom+=(zoomTarget-zoom)*(reduce?1:1-Math.exp(-dt/(pinch?28:128)))
 if(Math.abs(zoomTarget-zoom)<.0001)zoom=zoomTarget
 place()
}
requestAnimationFrame(tick)

warm($('book'),5)
warm($('info'),14)
const hashMenus={about:8,facilities:1,program:2,process:3,result:7,faq:11,consult:5,honors:0,greeting:10,partners:9,season:12}
function route(){
 const k=location.hash.slice(1)
 if(Object.hasOwn(hashMenus,k))show(hashMenus[k])
 else if(modal.open)dismiss()
}
window.addEventListener('hashchange',route)
route()
const recruit=$('recruit')
recruit.textContent=isWinter?'겨울방학 신규 원생 모집':'신규 원생 모집'
if(isWinter){
 const flake=document.createElementNS('http://www.w3.org/2000/svg','svg')
 flake.setAttribute('aria-hidden','true')
 flake.setAttribute('viewBox','-12 -12 24 24')
 for(let angle=0;angle<360;angle+=60){
  const arm=document.createElementNS(flake.namespaceURI,'path')
  arm.setAttribute('d','M0 0V-11M-3 -8L0 -5L3 -8')
  arm.setAttribute('transform','rotate('+angle+')')
  flake.append(arm)
 }
 recruit.prepend(flake)
 recruit.append(flake.cloneNode(true))
}
recruit.onclick=()=>{passEvent('RecruitOpen');show(12)}
function prime(){
 if(!modal.open&&!navigator.connection?.saveData){
  for(const id of [0,2,5])prepare(id)
 }
}
if('requestIdleCallback' in window)requestIdleCallback(prime,{timeout:1600})
else setTimeout(prime,700)

const dock=$('pass-dock'), toggle=$('pd-toggle'), links=$('pd-links')
function quick(open){
 links.hidden=!open
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'빠른 메뉴 닫기':'빠른 메뉴 열기')
}
toggle.onclick=()=>quick(links.hidden)
$('pd-faq').onclick=e=>{e.preventDefault();show(11)}
document.addEventListener('click',e=>{if(!toggle.contains(e.target))quick(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!links.hidden){quick(false);toggle.focus()}})
dock.addEventListener('focusout',e=>{if(e.relatedTarget&&!dock.contains(e.relatedTarget))quick(false)})
