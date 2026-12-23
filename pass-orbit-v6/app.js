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
 frame.srcdoc=html.replace('<!--STYLE-->',()=>'<style>'+panelStyles[theme]+'\n'+sharedCSS+'</style>')
   .replace('<!--INIT-->',()=>'<script>'+sharedJS+'</script>')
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
 const width=[1220,1160,1160,1160,920,1100,1100,1160,1220,1200,1150,1050,460,980,960][i]
 modal.style.setProperty('--panel-width',width+'px')
 $('title').textContent=labels[i]||'사업자 정보'
 $('return').hidden=stack.length<2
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
const buttons=labels.map((label,i)=>{
 const el=document.createElement('button')
 el.className='node'
 el.innerHTML='<span class="face"><img draggable="false" alt="" src="'+icons[i]+'">'+label+'</span>'
 el.onclick=e=>{if(flat||!moved||!e.detail)show(i)}
 stage.append(el)
 return el
})
// Six face centers and eight vertices of a cube, normalized to the same radius.
// Every location has the same nearest-neighbour angle, acos(1/sqrt(3)).
const order=[1,9,0,4,8,13,11,2,7,12,10,3,6,5]
const axes=[[-.79078634,.60994101,.05127316],[-.58769153,-.73317767,-.34215374],[-.17110126,-.3007033,.93824404]]
const anchors=[...axes,...axes.map(a=>a.map(x=>-x))]
for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){
 anchors.push(axes[0].map((x,i)=>(a*x+b*axes[1][i]+c*axes[2][i])/Math.sqrt(3)))
}
// A single orientation controls the whole globe. No per-item displacements.
let zoom=1, zoomTarget=1
let orientation=[1,0,0,0]
function rotate(x,y){
 const angle=Math.hypot(x,y)
 if(!angle)return
 const half=angle*.5, k=Math.sin(half)/angle
 const w=Math.cos(half), u=-y*k,v=x*k
 const [a,b,c,d]=orientation
 const q=[w*a-u*b-v*c,w*b+u*a+v*d,w*c+v*a-u*d,w*d+u*c-v*b]
 const length=Math.hypot(...q)
 orientation=q.map(n=>n/length)
}
function project([x,y,z]){
 const [a,b,c,d]=orientation
 const l=2*(c*z-d*y),m=2*(d*x-b*z),n=2*(b*y-c*x)
 return [x+a*l+c*n-d*m,y+a*m+d*l-b*n,z+a*n+b*m-c*l]
}
function stopMotion(){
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
let rx,ry,bw,bh,small
function measure(){
 const w=stage.clientWidth,h=stage.clientHeight
 bw=buttons[0].offsetWidth;bh=buttons[0].offsetHeight
 small=h<430?.84:1
 const freeX=Math.max(65,(w-bw*.88)/2-10)
 const freeY=Math.max(60,(h-bh*.87)/2-(h<520?46:64))
 rx=Math.min(freeX,freeY*1.24)
 ry=Math.min(freeY,freeX*1.48)
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function place(){
 for(let i=0;i<anchors.length;i++){
  const [x,y,z]=project(anchors[i]),b=buttons[order[i]]
  const size=(.785+.225*z)*small
  const depth=smooth((.06-z)/.93)
  const style=b.style
  style.transform='translate(-50%,-50%) translate3d('+x*rx*zoom+'px,'+y*ry*zoom+'px,0) scale('+size+')'
  style.zIndex=100+Math.round(z*94)
  style.opacity=(1-.65*depth).toFixed(3)
  style.filter=depth<.025?'none':'blur('+(depth*2.5).toFixed(1)+'px)'
 }
}
measure();place()
new ResizeObserver(()=>{if(!flat){measure();place()}}).observe(stage)
function mode(on){
 const old=buttons.map(b=>b.getBoundingClientRect())
 stopMotion()
 flat=on;stage.classList.toggle('flat',on);stage.scrollTop=0
 $('grid').setAttribute('aria-pressed',flat);$('orb').setAttribute('aria-pressed',!flat)
 $('motion').style.visibility=on?'hidden':'visible';$('hint').style.opacity=on?0:1
 buttons.forEach(b=>b.getAnimations().forEach(a=>a.cancel()))
 if(flat)buttons.forEach(b=>b.removeAttribute('style'))
 else {measure();place()}
 if(!reduce)buttons.forEach((b,i)=>{
  const a=old[i],r=b.getBoundingClientRect()
  b.animate([{translate:(a.x-r.x)+'px '+(a.y-r.y)+'px'},{translate:'0 0'}],{duration:450,easing:'cubic-bezier(.18,.75,.27,1)'})
 })
}
$('grid').onclick=()=>mode(true);$('orb').onclick=()=>mode(false);$('home').onclick=()=>{reset();mode(false)}
function play(){let b=$('motion');b.setAttribute('aria-label',paused?'자동 회전 시작':'회전 멈춤');b.innerHTML=paused?'▶':'Ⅱ'}
play()
$('motion').onclick=()=>{paused=!paused;stopMotion();play()}
stage.onpointerdown=e=>{
 if(flat||hold||!e.isPrimary||e.button!==0)return
 stopMotion();moved=false
 hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
 e.target.closest('button,main').setPointerCapture(e.pointerId)
}
stage.onpointermove=e=>{
 if(!hold||hold.id!==e.pointerId)return
 const x=e.clientX-hold.x,y=e.clientY-hold.y,t=Math.max(4,e.timeStamp-hold.t)
 if(!moved&&Math.hypot(x,y)<5)return
 if(!moved){moved=true;stage.classList.add('dragging')}
 const ax=x/(rx*zoom),ay=y/(ry*zoom)
 // Tracking is direct. Velocity affects only the coast after release.
 rotate(ax,ay)
 const weight=1-Math.exp(-t/48)
 vx+=(ax/t-vx)*weight;vy+=(ay/t-vy)*weight
 hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
}
function release(e){
 if(!hold||hold.id!==e.pointerId)return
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
 zoomTarget=Math.max(.68,Math.min(1.58,zoomTarget*Math.exp(-step)))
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
 let ax=dx*f+vx*coast,ay=dy*f+vy*coast
 dx*=1-f;dy*=1-f;vx*=decay;vy*=decay
 if(!paused){
  const tau=460,delta=(1-cruise)*(1-Math.exp(-dt/tau))
  ax+=SPEED*(dt-tau*delta)
  cruise+=delta
 }
 rotate(ax,ay)
}
function tick(t){
 requestAnimationFrame(tick)
 const dt=Math.max(0,Math.min(48,t-prev));prev=t
 if(flat||modal.open)return
 if(!hold)advance(dt)
 zoom+=(zoomTarget-zoom)*(reduce?1:1-Math.exp(-dt/128))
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
function prime(){
 if(!modal.open&&!navigator.connection?.saveData){
  for(const id of [0,2,5])prepare(id)
 }
}
if('requestIdleCallback' in window)requestIdleCallback(prime,{timeout:1600})
else setTimeout(prime,700)
