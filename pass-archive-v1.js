
const $=id=>document.getElementById(id),app=$('app'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),dec=decodeURIComponent,mb=n=>(n/1e6).toFixed(1)+' MB',today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10)
let data,tab=0,student='',queue=[],timer,busy=false,chosen='',admin,files
function msg(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',5500)}
window.onunhandledrejection=e=>msg(e.reason.message)
const server='https://pass-songdo-archive.chokm0117.workers.dev'
function route(p){history.replaceState(null,'','/'+p+'/')}
async function api(path,x){
 let token=sessionStorage.getItem('passSession'),headers={'X-Pass':'1'}
 if(token)headers.Authorization='Bearer '+token
 let r=await fetch(server+'/'+path,{credentials:'omit',referrerPolicy:'no-referrer',headers,...(x?{method:'POST',body:x instanceof Blob?x:JSON.stringify(x)}:{})}),v=await r.json().catch(()=>({error:'연결 오류 '+r.status}))
 if(!r.ok)throw Error(v.error)
 if(path==='login')sessionStorage.setItem('passSession',v.token)
 if(path==='logout'||path==='password'||path==='state'&&!v.id)sessionStorage.removeItem('passSession')
 return v
}
async function load(){data=await api('state');admin=data.id==='admin';$('account').innerHTML=data.id?'<button onclick="logout()">로그아웃</button>':'실기 영상 보관함'
if(!data.id||data.temp){let signup=location.pathname==='/signup/';gate();if(signup&&!data.id&&!data.setup)joinForm();return}
data.users.sort((a,b)=>dec(a.name).localeCompare(dec(b.name),'ko'));data.files.sort((a,b)=>b.date.localeCompare(a.date)||a.file.localeCompare(b.file));render()}
function gate(){route("login");let setup=data.setup,temp=data.temp,heading=setup?'관리자 계정 설정':temp?'비밀번호 변경':'로그인'
app.innerHTML='<div class=gate><div class=hero><div class=eyebrow>PASS &nbsp; / &nbsp; VIDEO ARCHIVE</div><h1>나의 실기<br>영상 보관함</h1><svg viewBox="0 0 600 300" aria-hidden=true><g transform="rotate(-26 300 150)" fill="none">'+Array.from({length:9},(_,i)=>'<rect x="'+(-400+i*19)+'" y="'+(18+i*19)+'" width="'+(950-i*38)+'" height="'+(440-i*38)+'" rx="'+(220-i*19)+'" stroke="'+(i===4?'#b8ff62':'#ffffff80')+'" stroke-width="'+(i===4?15:2)+'"/>').join('')+'</g></svg></div><form class=form id=auth><h2>'+heading+'</h2><p>'+(setup?'첫 접속입니다. 관리자 비밀번호를 설정해 주세요.':temp?'임시 비밀번호를 새 비밀번호로 변경하세요.':'PASS 아이디로 로그인하세요.')+'</p><label>아이디<input name=user autocapitalize=none spellcheck=false autocomplete=username required '+(setup||temp?'readonly value="'+(setup?'admin':data.id)+'"':'')+'></label>'+(setup?'<label>최초 설정 코드<input type=password name=invite autocomplete=off required></label>':'')+(temp?'<label>임시 비밀번호<input type=password name=old required></label>':'')+'<label>'+(temp?'새 ':'')+'비밀번호<input type=password name=p minlength=8 maxlength=128 placeholder="8자 이상" required></label>'+((setup||temp)?'<label>비밀번호 확인<input type=password name=confirm required></label>':'')+'<button class=primary>'+heading+'</button>'+(!temp&&!setup?'<button type=button onclick="joinForm()">재원생 회원가입</button>':'')+'<small>'+(setup?'관리자 아이디는 admin입니다.': '비밀번호 재발급은 센터에 문의하세요.')+'</small><a class="homeLink" href="https://www.xn--9t4b151a.kr/">← 인천송도센터 홈페이지</a></form></div>'
$('auth').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target),p=f.get('p');if((setup||temp)&&p!==f.get('confirm'))return msg('비밀번호가 일치하지 않습니다');await api(setup?'setup':temp?'password':'login',{id:f.get('user').trim().toLowerCase(),p,invite:f.get('invite'),old:f.get('old')});await load();if(setup)msg('관리자 등록 완료 · 새 비밀번호로 로그인하세요');if(temp)msg('새 비밀번호로 로그인하세요')}}
function joinForm(){route("signup");
let f=$('auth')
f.innerHTML='<h2>재원생 회원가입</h2><p>이미 센터에서 아이디를 받았다면 기존 계정으로 로그인하세요.</p><label>이름<input name=studentName maxlength=28 required autocomplete=name></label><label>학년<select name=grade>'+menu(grades)+'</select></label><label>PASS 아이디<input name=user required autocapitalize=none autocomplete=username placeholder="영문 소문자로 시작 · 4~24자" maxlength=24 minlength=4></label><label>비밀번호<input type=password name=p required autocomplete=new-password minlength=8 maxlength=128 placeholder="8자 이상"></label><label>비밀번호 확인<input type=password name=repeat required autocomplete=new-password></label><p>패스체대입시 인천송도센터는 본인 확인과 영상 제공을 위해 이름, 학년, 아이디, 비밀번호 해시를 저장합니다. 미승인 신청은 7일 후 만료되고 다음 관리 시 삭제됩니다. 승인 계정은 삭제 요청 전까지 유지됩니다.</p><label class=agree><input type=checkbox required>개인정보 수집·이용에 동의합니다. 동의하지 않으면 가입할 수 없습니다.</label><button class=primary>가입 신청</button><button type=button onclick="gate()">로그인으로 돌아가기</button>'
f.onsubmit=async e=>{e.preventDefault();let fields=new FormData(f),id=fields.get('user').trim().toLowerCase(),p=fields.get('p')
if(p!==fields.get('repeat'))return msg('비밀번호가 일치하지 않습니다')
let button=f.querySelector('.primary');button.disabled=true
try{let r=await api('join',{id,p,name:fields.get('studentName').trim(),grade:fields.get('grade'),agree:true});f.innerHTML='<h2>가입 신청 완료</h2><p>PASS 아이디 · '+esc(id)+'</p><p>관리자에게 가입 신청을 보냈습니다. 승인 후 아이디와 비밀번호로 로그인해 주세요. 신청은 7일간 유효합니다.</p><button type=button class=primary onclick="gate()">로그인으로 돌아가기</button>';f.onsubmit=e=>e.preventDefault()}finally{button.disabled=false}}}
function approvalNotice(){return tab!==0&&data.pending?.length?'<button class=primary onclick="go(0)">가입 승인 대기 · '+data.pending.length+'명  → 학생 관리</button>':''}
let checkingRequests=false
async function refreshRequests(){
 if(checkingRequests||document.hidden||!admin||!$('requestNotice'))return
 checkingRequests=true
 let current=data
 try{
 let {pending}=await api('pending')
 if(data!==current||!admin||!Array.isArray(pending)||JSON.stringify(pending)===JSON.stringify(data.pending))return
 let box=$('requestBox')
 if(box&&box.contains(document.activeElement))return
 let edits=new Map()
 if(box)data.pending.forEach((r,i)=>edits.set(r.id+':'+r.time,$('joinName'+i)?.value))
 data.pending=pending
 if(box){box.innerHTML=reviewRows();pending.forEach((r,i)=>{let v=edits.get(r.id+':'+r.time);if(v!=null)$('joinName'+i).value=v})}
 $('requestNotice').innerHTML=approvalNotice()
 }catch(e){if(admin&&$('requestNotice'))$('requestNotice').textContent='가입 신청을 불러오지 못했습니다. 로그인 상태를 확인하세요.'}
 finally{checkingRequests=false}
}
setInterval(refreshRequests,5000)
document.addEventListener('visibilitychange',refreshRequests)
function reviewRows(){return !data.pending?.length?'':'<div class="panel requests"><h3>가입 승인 대기 · '+data.pending.length+'명</h3><p>재원생의 이름과 학년, 아이디를 확인하고 승인해 주세요. 동명이인은 이름 뒤에 A나 B를 붙여 주세요.</p>'+data.pending.map((r,i)=>'<div class="row line"><b>'+esc(dec(r.name))+' · '+esc(dec(r.grade))+'</b><small>'+esc(r.id)+' · '+new Date(+r.time).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})+'</small><input aria-label="등록 이름" id="joinName'+i+'" value="'+esc(dec(r.name))+'" maxlength=28><button class=primary onclick="reviewJoin('+i+',true)">승인</button><button onclick="reviewJoin('+i+',false)">반려</button></div>').join('')+'</div>'}
async function reviewJoin(i,approve){let r=data.pending[i],name=$('joinName'+i).value.trim()
if(!confirm(r.id+' 가입 신청을 '+(approve?'승인':'반려')+'할까요?'))return
await api('review',{id:r.id,time:r.time,approve,name});await load();msg(approve?'승인 완료':'반려 완료')}

async function logout(){if(busy)return;await api('logout',{});clearQuick();queue=[];resetSort();student=chosen=sportFilter=uploadSport=tag=fallback='';tab=0;await load()}
const opts=id=>'<option value="">학생 선택</option>'+data.users.filter(u=>u.off!=='1').map(u=>'<option value="'+u.id+'" '+(id===u.id?'selected':'')+'>'+esc(dec(u.name))+' · '+u.id+'</option>').join('')
function go(n){if(!busy){if(quick.length&&!confirm('간편 등록에서 선택한 영상 목록을 비울까요?'))return;tab=n;render()}}
function render(){route(admin?"admin":"videos");clearPreview();clearQuick();app.innerHTML=(!data.media?'<div class=panel><strong>독립 서버 테스트 중</strong> · 영상 저장소는 아직 연결되지 않았습니다.</div>':'')+'<div class=eyebrow>PASS / '+(admin?'ADMIN':data.coach?'COACH':'MY ARCHIVE')+'</div><h1>'+(admin?'실기 영상 관리':esc(data.name)+(data.coach?' 강사 · 간편 등록':'님의 실기 영상'))+'</h1>'+(admin?'<div class="grid stats">'+[['재원생',data.users.filter(u=>u.off!=='1').length+'명'],['보관 영상',data.files.length+'개'],['사용 용량',(data.files.reduce((a,f)=>a+f.size,0)/1e9).toFixed(2)+' GB']].map(([k,v])=>'<div class=stat><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div><div id=requestNotice aria-live=polite>'+approvalNotice()+'</div><div class=tabs>'+['학생 관리','영상 등록','영상 보관함','강사 관리','간편 등록'].map((s,i)=>'<button class="'+(tab===i?'sel':'')+'" onclick="go('+i+')">'+s+'</button>').join('')+'</div>':'')+'<section id=content></section>';if(data.coach||(admin&&tab===4))mobile();else if(admin&&tab===3)staff();else if(admin&&tab===0)people();else if(admin&&tab===1)upload();else library();if(!data.media)document.querySelectorAll('#pick,#dir,#camFile,#galFile,#camera,#gallery,.drop button').forEach(el=>el.disabled=true)}
let quick=[],quickURL=''
function clearQuick(){quick=[];if(quickURL)URL.revokeObjectURL(quickURL);quickURL=''}
function staff(){
$('content').innerHTML='<section class=panel><h3>강사 계정 발급</h3><p>강사에게는 재원생 명단과 간편 등록 화면만 표시됩니다. 기존 영상 열람과 계정 관리는 제한됩니다.</p><form id=staffForm class=row><input required maxlength=28 name=teacher placeholder="강사 이름"><input required name=login pattern="[a-z0-9_-]{3,24}" placeholder="강사 아이디" value="'+nextId(new Set([...data.users,...data.coaches].map(u=>u.id)),'coach')+'"><button class=primary>강사 등록</button></form></section><section class=panel><h3>강사 명단 · '+data.coaches.length+'명</h3>'+(data.coaches.map((u,i)=>'<div class="row line"><b>'+esc(dec(u.name))+'</b><small>'+u.id+'</small><span class=badge>'+(u.off==='1'?'접속 중지':'활성')+'</span><button class=end onclick="staffEdit('+i+',true)">비밀번호 재발급</button><button onclick="staffEdit('+i+',false)">'+(u.off==='1'?'접속 허용':'접속 중지')+'</button></div>').join('')||'<p>첫 강사 계정을 발급하면 이곳에서 관리할 수 있어요.</p>')+'</section>'
$('staffForm').onsubmit=async e=>{e.preventDefault();let f=e.target,id=f.login.value,name=f.teacher.value.trim();if(!name||!confirm(name+' 강사에게 재원생 명단 조회 및 영상 등록 권한을 부여할까요?'))return;let {p}=await api('coach',{id,name});credentials([{id,name,p}]);await load()}}
async function staffEdit(i,reset){let u=data.coaches[i],id=u.id,name=dec(u.name);if(!confirm(name+' 강사 계정의 '+(reset?'비밀번호를 재발급':'접속 상태를 변경')+'할까요?'))return;let result=await api(reset?'reset':'toggle',{id});if(reset)credentials([{id,name,p:result.p}]);await load()}
function mobile(){
$('content').innerHTML='<section class="panel quick"><div class=row><b>실기 영상 등록</b><span class="badge end">재원생 '+data.users.filter(u=>u.off!=="1").length+'명</span></div><label for=qdate>등록일</label><input id=qdate type=date value="'+today()+'"><label>종목</label>'+sportPicker('quickSport')+'<label for=qsearch>학생</label><input id=qsearch placeholder="이름 또는 아이디 검색"><select aria-label="등록할 학생" id=qstudent>'+opts('')+'</select><div class=actions><button id=camera>카메라 촬영</button><button id=gallery>갤러리 선택</button></div><input id=camFile hidden type=file accept="video/*" capture="environment"><input id=galFile hidden multiple type=file accept="video/*"><small>MP4 · MOV 지원. 120fps는 기본 카메라로 촬영 후 갤러리에서 선택하세요.</small><div id=queueView></div><progress id=qprogress max=1 value=0 hidden></progress><div role=status id=feedback></div><button class=primary id=qsend disabled>선택 영상 등록</button><button hidden id=nextStudent>다음 학생 선택</button></section>'
$('qsearch').oninput=()=>{let q=$('qsearch').value.trim().toLowerCase();$('qstudent').innerHTML=opts('');for(let o of [...$('qstudent').options])if(o.value&&!o.text.toLowerCase().includes(q))o.remove()}
$('camera').onclick=()=>$('camFile').click();$('gallery').onclick=()=>$('galFile').click()
for(let id of ['camFile','galFile'])$(id).onchange=e=>{let skipped=0;for(let f of e.target.files){if(!f.size||!(/\.(mp4|mov)$/i).test(f.name)||quick.some(q=>q.name===f.name)){skipped++;continue}quick.push(f)}e.target.value='';$('feedback').textContent=skipped?skipped+'개 제외 · 중복 파일명 또는 지원하지 않는 형식':'';$('nextStudent').hidden=true;quickDraw()}
$('qsend').onclick=quickSend;$('nextStudent').onclick=()=>{$('qsearch').value='';$('qsearch').oninput();$('qsearch').focus();$('feedback').textContent='';$('nextStudent').hidden=true}}
function quickDraw(){
if(quickURL)URL.revokeObjectURL(quickURL);quickURL=''
$('queueView').innerHTML=quick.length?'<video playsinline controls muted id=quickVideo></video>'+quick.map((f,i)=>'<div class="row line"><span>'+esc(f.name)+'<br><small>'+mb(f.size)+'</small></span><button onclick="quickPreview('+i+')">보기</button><button onclick="quick.splice('+i+',1);quickDraw()">제외</button></div>').join(''):''
if(quick.length)quickPreview(0);$('qsend').disabled=!quick.length;$('qsend').textContent=quick.length?quick.length+'개 영상 등록':'선택 영상 등록'}
function quickPreview(i){if(quickURL)URL.revokeObjectURL(quickURL);quickURL=URL.createObjectURL(quick[i]);$('quickVideo').src=quickURL+'#t=0.1'}
async function quickSend(){
if(busy||!quick.length)return
let id=$('qstudent').value,sport=$('quickSport').value.trim(),d=$('qdate').value,target=data.users.find(u=>u.id===id)
if(!target||!sport||!d)return msg('등록일, 종목, 학생을 선택하세요')
let who=dec(target.name)+' ('+id+')',total=quick.length,part=8388608
if(!confirm(who+' · '+sport+' · '+d+' 영상 '+total+'개를 등록할까요?'))return
busy=true;let locked=[...document.querySelectorAll('input:not(:disabled),button:not(:disabled),select:not(:disabled)')];locked.forEach(el=>el.disabled=true)
let bar=$('qprogress'),note=$('feedback');bar.hidden=false;bar.value=0
try{while(quick.length){let f=quick[0],m=await api('start',{id,date:d,sport,file:f.name,quick:true}),parts=[]
try{for(let i=0;i<f.size;i+=part){note.textContent=who+' · '+(total-quick.length+1)+' / '+total+' 전송 중';parts.push(await api('part?'+new URLSearchParams({...m,n:parts.length+1}),f.slice(i,i+part)));bar.value=(total-quick.length+Math.min(1,(i+part)/f.size))/total}await api('finish',{...m,parts})}catch(e){await api('finish',{...m,cancel:true}).catch(()=>{});throw e}quick.shift()}
note.textContent=who+' · '+sport+' · '+total+'개 등록 완료';$('nextStudent').hidden=false;$('qsearch').value='';$('qsearch').oninput()
}catch(e){note.textContent=(total-quick.length)+'개 완료 · '+e.message+' · 남은 목록을 확인하세요'}
finally{busy=false;locked.forEach(el=>el.disabled=false);quickDraw();if(admin){try{let fresh=await api('state');if(fresh.id==='admin'){data.files=fresh.files.sort((a,b)=>b.date.localeCompare(a.date)||a.file.localeCompare(b.file));let stats=document.querySelectorAll('.stat b');if(stats.length===3){stats[1].textContent=data.files.length+'개';stats[2].textContent=(data.files.reduce((n,f)=>n+f.size,0)/1e9).toFixed(2)+' GB'}}}catch{msg('목록은 새로고침 후 확인하세요')}}}}

const grades=['미지정','중1','중2','중3','고1','고2','고3','N수생','기타'],states=['재원','휴원','퇴원','졸업']
let gradeFilter='',stateFilter='',findName=''
function menu(arr,current){return arr.map(s=>'<option '+(s===current?'selected':'')+'>'+esc(s)+'</option>').join('')}
function nextId(used,prefix='pass'){let n=1;while(used.has(prefix+String(n).padStart(3,'0')))n++;return prefix+String(n).padStart(3,'0')}
function people(){
$('content').innerHTML='<div id=requestBox aria-live=polite>'+reviewRows()+'</div>'+'<div class=panel><div class=row><h3>학생 계정 발급</h3><button class=end onclick="importList()">엑셀 일괄 등록</button></div><form class=row id=add><input name=studentName placeholder="학생 이름" required maxlength=28><select name=grade aria-label="신규 학년">'+menu(grades)+'</select><input name=login aria-label="아이디" pattern="[a-z0-9_-]{3,24}" value="'+nextId(new Set([...data.users,...(data.coaches||[])].map(u=>u.id)))+'" required><button class=primary>＋ 학생 등록</button></form><small>아이디는 자동으로 채워지며 변경할 수 있습니다. 동명이인은 이름 뒤에 A, B를 붙여 주세요.</small></div><div class=panel><div class=row><h3 id=total></h3><input placeholder="이름 또는 아이디 검색" value="'+esc(findName)+'" oninput="findName=this.value;rows()"><select aria-label="학년 필터" onchange="gradeFilter=this.value;rows()"><option value="">전체 학년</option>'+menu(grades,gradeFilter)+'</select><select aria-label="상태 필터" onchange="stateFilter=this.value;rows()"><option value="">전체 상태</option>'+menu(states,stateFilter)+'</select></div><p>재원생만 로그인할 수 있습니다. 상태를 변경해도 보관 중인 영상은 유지됩니다.</p><div id=members></div></div>'
$('add').onsubmit=e=>{e.preventDefault();let f=e.target,n=f.studentName.value.trim();if(data.users.some(u=>dec(u.name)===n))return msg('같은 이름이 있습니다. 동명이인은 구분해서 입력하세요.');issue(f.login.value,n,f.grade.value)};rows()}
const gradeOf=u=>dec(u.grade||'미지정'),stateOf=u=>dec(u.status||(u.off==='1'?'휴원':'재원'))
function rows(){let list=data.users.filter(u=>(!gradeFilter||gradeOf(u)===gradeFilter)&&(!stateFilter||stateOf(u)===stateFilter)&&(dec(u.name)+' '+u.id).includes(findName.trim()))
$('total').textContent='학생 명단 · '+list.length+'명'
$('members').innerHTML=list.map(u=>'<div class="row line member"><div><b>'+esc(dec(u.name))+'</b> <small>'+u.id+'</small> <span class=badge>'+data.files.filter(f=>f.id===u.id).length+'개</span><br><small>마지막 로그인 '+(u.last?new Date(+u.last).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'short',timeStyle:'short'}):'기록 없음')+'</small></div><form class="row end" data-id="'+u.id+'" onsubmit="editMember(event)"><select aria-label="학년" name=grade>'+menu(grades,gradeOf(u))+'</select><select aria-label="재원 상태" name=status>'+menu(states,stateOf(u))+'</select><button>저장</button><button type=button onclick="issue(this.form.dataset.id)">비밀번호 재발급</button><button type=button style="color:#b42318" onclick="eraseStudent(this.form.dataset.id)">영구 삭제</button></form></div>').join('')||'<div class=empty>표시할 학생이 없습니다.</div>'}
async function eraseStudent(id){
 let m=$('modal'),p=await api('erasePreview',{id})
 if(m.open)return
 m.oncancel=null;m.onclose=()=>m.innerHTML=''
 m.innerHTML='<h2>학생 영구 삭제</h2><p><b>'+esc(p.name)+' · '+esc(id)+'</b></p><p>이 보관함에서 계정, 로그인 기록, 영상 <b>'+p.count+'개</b>를 삭제합니다. 복구할 수 없습니다.</p><p>영상을 보관하려면 재원 상태를 퇴원으로 바꾸세요.</p><form><label>확인을 위해 아이디 <b>'+esc(id)+'</b>를 입력하세요<input name=typed autocomplete=off autocapitalize=none required></label><p role=alert style="color:#b42318"></p><div class=row><button type=button>취소</button><button type=submit disabled style="background:#b42318;color:white">영구 삭제</button></div></form>'
 let f=m.querySelector('form'),btn=f.querySelector('[type=submit]'),cancel=f.querySelector('button')
 cancel.onclick=()=>m.close()
 f.oninput=()=>btn.disabled=f.typed.value!==id
 f.onsubmit=async e=>{
 e.preventDefault();if(btn.disabled||f.typed.value!==id)return
 btn.disabled=cancel.disabled=f.typed.disabled=true;m.oncancel=e=>e.preventDefault()
 try{await api('eraseStudent',{id,confirmId:f.typed.value,count:p.count,revision:p.revision})}
 catch(err){f.querySelector('[role=alert]').textContent=err.message+' 창을 닫고 다시 확인하세요.';cancel.disabled=false;m.oncancel=null;return}
 m.close();m.oncancel=null;await load();msg('학생 계정과 영상을 삭제했습니다')}
 m.showModal()
}
async function editMember(e){e.preventDefault();let f=e.target,id=f.dataset.id,u=data.users.find(r=>r.id===id),status=f.elements.status.value;if(status!==stateOf(u)&&!confirm(dec(u.name)+' 학생을 '+status+' 상태로 변경할까요? '+(status==='재원'?'로그인이 허용됩니다.':'접속이 중지됩니다.')))return;await api('profile',{id,status,grade:f.grade.value});await load();msg('학생 정보를 저장했습니다')}
async function issue(id,name,grade){if(!name&&!confirm(id+'의 비밀번호를 재발급할까요? 기존 비밀번호는 사용할 수 없게 됩니다.'))return;let {p}=await api(name?'student':'reset',{id,name,grade});if(name)gradeFilter=stateFilter=findName='';credentials([{name:name||dec(data.users.find(u=>u.id===id).name),id,p}]);await load()}
function credentials(records){let m=$('modal');m.oncancel=null;m.onclose=()=>m.innerHTML='';m.innerHTML='<h3>계정 발급 결과 · '+records.filter(r=>r.p).length+'명</h3><p>임시 비밀번호는 이 창에서만 확인할 수 있어요. 학생에게는 본인 정보만 전달하세요.</p><div class=results>'+records.map(r=>'<div class="row line"><b>'+esc(r.name)+'</b><span>'+esc(r.id)+'</span><code>'+esc(r.p||r.error)+'</code></div>').join('')+'</div><button class=primary onclick="this.parentNode.close()">확인</button>';if(!m.open)m.showModal()}
async function workbook(file){
if(file.size>10000000)throw Error('10MB 이하의 명단을 선택하세요.')
let buf=await file.arrayBuffer(),v=new DataView(buf),n=p=>v.getUint16(p,true),l=p=>v.getUint32(p,true),j=buf.byteLength-22,dir=new Map()
while(j>=0&&l(j)!==0x06054b50)j--
if(j<0)throw Error('일반 XLSX 파일을 선택하세요.')
for(let i=0,p=l(j+16);i<n(j+10);i++){let path=new TextDecoder().decode(buf.slice(p+46,p+46+n(p+28)));dir.set(path,[l(p+42),l(p+20),n(p+10)]);p+=46+n(p+28)+n(p+30)+n(p+32)}
async function xml(path){if(!dir.has(path))throw Error('첫 시트를 읽지 못했습니다. 엑셀에서 복사해 붙여넣으세요.');let [p,size,method]=dir.get(path),off=p+30+n(p+26)+n(p+28),stream=new Blob([buf.slice(off,off+size)]).stream();if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));let total=0,chunks=[],reader=stream.getReader();while(true){let {value,done}=await reader.read();if(done)break;if((total+=value.length)>16000000){await reader.cancel();throw Error('시트가 너무 큽니다.')}chunks.push(value)}
let doc=new DOMParser().parseFromString(await new Blob(chunks).text(),'application/xml');if(doc.querySelector('parsererror'))throw Error('시트 형식을 확인하세요.');return doc}
let book=await xml('xl/workbook.xml'),rid=book.querySelector('sheet').getAttribute('r:id'),rel=[...(await xml('xl/_rels/workbook.xml.rels')).querySelectorAll('Relationship')].find(r=>r.getAttribute('Id')===rid),path=rel.getAttribute('Target'),doc=await xml(path.startsWith('/')?path.slice(1):'xl/'+path),ss=dir.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(e=>e.textContent):[]
return [...doc.querySelectorAll('sheetData row')].map(row=>{let result=[];for(let c of row.querySelectorAll('c')){let col=c.getAttribute('r').match(/^[A-Z]+/)[0],k=0;for(let a of col)k=k*26+a.charCodeAt(0)-64;if(k>100)continue;let val=c.querySelector('v')?.textContent||'',type=c.getAttribute('t');result[k-1]=(type==='s'?ss[+val]:type==='inlineStr'?c.querySelector('is')?.textContent:val)||''}return result})}
function prepare(rows){
let trim=x=>String(x||'').normalize().trim(),start=rows.findIndex(row=>row.some(v=>/^(이름|학생명|성명)$/.test(trim(v)))),head=start<0?[]:rows[start].map(trim),col=re=>head.findIndex(v=>re.test(v)),ni=start<0?0:col(/^(이름|학생명|성명)$/),gi=start<0?1:col(/^학년$/),ii=start<0?2:col(/^(아이디|id)$/i)
let list=rows.slice(start+1).map(r=>({name:trim(r[ni]),grade:trim(r[gi])||'미지정',id:trim(r[ii])})).filter(r=>r.name)
if(!list.length||list.length>100)throw Error('한 번에 1~100명을 입력하세요.')
let ids=new Set([...data.users,...(data.coaches||[])].map(u=>u.id)),names=new Set(data.users.map(u=>dec(u.name).normalize())),reserved=new Set([...ids,...list.map(r=>r.id)])
for(let r of list){if(!r.id)r.id=nextId(reserved)
r.error=names.has(r.name)?'중복 이름':ids.has(r.id)?'중복 아이디':r.name.length>28?'이름 확인':!grades.includes(r.grade)?'학년 확인':!(/^[a-z0-9_-]{3,24}$/.test(r.id))||r.id==='admin'?'아이디 확인':''
if(!r.error){ids.add(r.id);names.add(r.name);reserved.add(r.id)}}
return list}
function importList(){
let m=$('modal'),pending=[]
m.innerHTML='<h2>학생 일괄 등록</h2><p>첫 시트에 이름, 학년, 아이디 순서로 입력하세요. 이름만 있어도 됩니다.<br>학년은 중1~고3, N수생, 기타 중 선택하세요. 빈 아이디는 자동 발급됩니다.</p><input type=file id=sheet accept=".xlsx,.csv,.tsv"><p>또는 엑셀에서 복사해 붙여넣기</p><textarea id=paste rows=5 placeholder="이름&#9;학년&#9;아이디"></textarea><div class=row><button id=preview>명단 확인</button><button id=commit class=primary disabled>등록</button><button id=cancel>취소</button></div><p id=summary></p><div id=review class=results></div>';m.showModal()
function invalidate(){pending=[];$('summary').textContent=$('review').textContent='';$('commit').disabled=true}
function preview(rows){invalidate();pending=prepare(rows).filter(r=>{let row=document.createElement('div');row.className='line';row.textContent=[r.name,r.grade,r.id,r.error||'등록 가능'].join(' · ');$('review').append(row);return !r.error});$('summary').textContent=pending.length+'명 등록 예정 · 중복 및 오류 행은 제외합니다.';$('commit').disabled=!pending.length}
function parse(t){let sep=t.includes('\t')?'\t':',';return t.split(/\r?\n/).map(line=>line.split(sep).map(x=>x.trim().replace(/^"|"$/g,'')))}
$('cancel').onclick=()=>m.close();$('paste').oninput=()=>{invalidate();$('sheet').value=''}
$('preview').onclick=async()=>{invalidate();try{let f=$('sheet').files[0];preview(f?(/\.xlsx$/i.test(f.name)?await workbook(f):parse(await f.text())):parse($('paste').value))}catch(e){$('summary').textContent=e.message}}
$('sheet').onchange=()=>{$('paste').value='';$('preview').click()}
$('commit').onclick=async()=>{if(!pending.length||!confirm(pending.length+'명에게 계정을 발급할까요?'))return
let records=[];m.oncancel=e=>e.preventDefault();m.querySelectorAll('button,input,textarea').forEach(e=>e.disabled=true)
for(let r of pending){$('summary').textContent=(records.length+1)+' / '+pending.length+' 발급 중';try{let {p}=await api('student',r);records.push({...r,p})}catch(e){records.push({...r,error:e.message})}}
gradeFilter=stateFilter=findName='';credentials(records);await load()}}
let sportFilter='',uploadSport='',page=0,marked=new Set()
const sportName=f=>dec(f.sport||'')||'미분류'
function sportPicker(id,value=''){
let items=[...new Set(['제자리멀리뛰기','메디신볼','10m 왕복달리기','20m 왕복달리기','사이드스텝','배근력','좌전굴','윗몸일으키기','100m 달리기',...data.files.map(sportName),value,'미분류'])].filter(Boolean)
return '<div class="picker row"><select aria-label="종목 선택" onchange="chooseSport(this)"><option value="">종목 선택</option>'+items.map(n=>'<option value="s'+esc(n)+'" '+(n===value?'selected':'')+'>'+esc(n)+'</option>').join('')+'<option value="custom">＋ 직접 입력</option></select><input hidden maxlength=35 placeholder="새 종목명" id="'+id+'" value="'+esc(value)+'" oninput="if(this.id===&quot;uploadKind&quot;)uploadSport=this.value"></div>'}
function chooseSport(el){let field=el.nextElementSibling;field.hidden=el.value!=='custom';field.value=field.hidden?el.value.slice(1):'';if(field.id==='uploadKind')uploadSport=field.value;if(!field.hidden)field.focus()}
function markVideo(i,on){if(on)marked.add(files[i].key);else marked.delete(files[i].key);$('marked').textContent=marked.size+'개 선택';$('applySport').disabled=!marked.size}
async function saveSport(){
let sport=$('newSport').value.trim(),keys=[...marked];if(!keys.length||busy)return
if(!sport)return msg('목록에서 종목을 선택하세요.')
if(!confirm(keys.length+'개 영상의 종목을 '+sport+'로 변경할까요?'))return
busy=true;$('applySport').disabled=true
try{await api('sport',{keys,sport:sport==='미분류'?'':sport});sportFilter='';await load();msg(keys.length+'개 영상의 종목을 저장했습니다')}finally{busy=false;if($('applySport'))$('applySport').disabled=!marked.size}}
function library(reset=true){
if(reset)page=0;marked.clear()
let all=data.files.filter(f=>!student||student===f.id),dates=[...new Set(all.map(f=>f.date))]
if(chosen!=='all'&&!dates.includes(chosen))chosen=dates[0]
let dated=all.filter(f=>chosen==='all'||f.date===chosen),counts=new Map()
for(let f of dated)counts.set(sportName(f),(counts.get(sportName(f))||0)+1)
if(!counts.has(sportFilter))sportFilter=''
let filtered=dated.filter(f=>!sportFilter||sportName(f)===sportFilter),pages=Math.ceil(filtered.length/12)
page=Math.max(0,Math.min(page,pages-1));files=filtered.slice(page*12,page*12+12)
$('content').innerHTML='<div class=panel><div class=row>'+(admin?'<select aria-label="학생" onchange="student=this.value;library()">'+opts(student).replace('학생 선택','전체 학생')+'</select>':'')+'<select aria-label="등록일" onchange="chosen=this.value;library()"><option value=all '+(chosen==='all'?'selected':'')+'>전체 날짜</option>'+dates.map(d=>'<option '+(d===chosen?'selected':'')+'>'+d+'</option>').join('')+'</select><b class=end>'+filtered.length+'개 영상</b></div><div class="row sports">'+['',...counts.keys()].map((n,i)=>'<button data-sport="'+esc(n)+'" onclick="sportFilter=this.dataset.sport;library()" class="'+(n===sportFilter?'primary':'')+'">'+esc(n||'전체 종목')+' · '+(n?counts.get(n):dated.length)+'</button>').join('')+'</div></div>'+
(admin&&files.length?'<div class="row panel editor"><label><input type=checkbox onchange="document.querySelectorAll(&quot;.pickSport&quot;).forEach((el,i)=>{el.checked=this.checked;markVideo(i,this.checked)})"> 이 페이지 전체</label><b id=marked>0개 선택</b>'+sportPicker('newSport')+'<button class=primary disabled id=applySport onclick="saveSport()">종목 저장</button></div>':'')+
(pages>1?'<div class="row pager"><button onclick="page--;library(false)" '+(!page?'disabled':'')+'>이전</button>'+ (page+1)+' / '+pages+'<button onclick="page++;library(false)" '+(page+1>=pages?'disabled':'')+'>다음</button></div>':'')+'<div class=grid>'+(files.map((f,i)=>{let end=new Date(+f.end+32400000).toISOString().slice(0,10);return '<article class=card><div class="row sportHead">'+(admin?'<label><input class=pickSport type=checkbox onchange="markVideo('+i+',this.checked)"> 선택</label>':'')+'<span class=badge>'+esc(sportName(f))+'</span><small class=end>'+f.date+'</small></div><video playsinline controls preload=metadata id=v'+i+' onerror="this.nextElementSibling.hidden=false"></video><small hidden>재생이 안 되면 원본을 다운로드하세요.</small><b>'+esc(dec(data.users.find(u=>u.id===f.id)?.name||'')+' '+dec(f.tag))+'</b><div class=name>'+esc(dec(f.file))+'</div><p>'+mb(f.size)+' · '+end+' 만료</p><div class=row><select aria-label="재생 속도" onchange="document.getElementById(this.dataset.v).playbackRate=+this.value" data-v=v'+i+'>'+[0.1,0.25,0.5,0.75,1,1.5,2].map(n=>'<option value='+n+' '+(n===1?'selected':'')+'>'+n+'×</option>').join('')+'</select><a data-save download>원본 저장</a>'+(admin?'<button onclick="del('+i+')">삭제</button>':'')+'</div></article>'}).join('')||'<div class="panel empty"><h2>등록된 영상이 없습니다.</h2><p>'+(admin?(data.users.length?'영상 등록에서 학생별 ZIP이나 폴더를 선택하세요.':'학생 관리에서 계정을 만든 뒤 영상 등록에서 학생별 ZIP을 선택하세요.'):'센터에서 영상을 등록하면 여기에 표시됩니다.')+'</p>'+(admin?'<button onclick="go('+(data.users.length?1:0)+')">'+(data.users.length?'영상 등록':'학생 등록')+'</button>':'')+'</div>')+'</div>'
if(files.length){
 let nodes=files.map((_,i)=>[$('v'+i),$('v'+i).closest('article').querySelector('[data-save]')])
 api('tickets',{keys:files.map(f=>f.key)}).then(({tickets})=>nodes.forEach(([v,a],i)=>{
 if(!v.isConnected)return
 let src=server+'/video?ticket='+encodeURIComponent(tickets[i])
 v.src=src+'#t=0.1';a.href=src+'&dl=1'
 })).catch(e=>msg(e.message))
}
}
async function del(i){if(confirm(dec(files[i].file)+' 영상을 영구 삭제할까요?')){await api('delete',{key:files[i].key});await load()}}
let date=today(),tag='',fallback=''
function upload(){$('content').innerHTML='<div class=panel><div class=row><label>등록일 <input type=date id=date value="'+date+'" onchange="date=this.value"></label>'+sportPicker('uploadKind',uploadSport)+'<input placeholder="담당 강사 · 묶음 (선택)"  value="'+esc(tag)+'" onchange="tag=this.value"><select onchange="fallback=this.value">'+opts(fallback).replace('학생 선택','개별 영상의 기본 학생')+'</select></div><div class=drop><h3>학생별 ZIP · 폴더 · 개별 영상</h3><p>강사나 종목을 먼저 입력한 뒤 파일을 선택하세요. 묶음별로 추가하고 아래에서 배정할 수 있습니다.</p><input type=file multiple hidden id=pick accept=".mp4,.mov,.zip"><input type=file webkitdirectory multiple hidden id=dir><button onclick="document.getElementById(&quot;pick&quot;).click()">파일 선택</button> <button onclick="document.getElementById(&quot;dir&quot;).click()">폴더 선택</button></div><small>MP4 / MOV · 등록일로부터 2년 후 접근이 종료되고 다음 관리자 접속 시 삭제됩니다.</small><div id=q></div></div>';for(let k of ['pick','dir'])$(k).onchange=async e=>{let items=[...e.target.files];e.target.value='';await read(items)};show()}
function add(name,file,size,open){let matches=data.users.filter(u=>dec(u.name).normalize()===name.normalize()&&u.off!=='1');queue.push({sport:uploadSport.trim(),group:tag.trim()||uploadSport.trim()||name||'미지정',id:matches.length===1?matches[0].id:name?'':fallback,name,file,size,open})}
async function zip(f){let view=async(a,b)=>new DataView(await f.slice(a,b).arrayBuffer()),tail=await view(Math.max(0,f.size-65557)),j=tail.byteLength-22;while(j>=0&&tail.getUint32(j,true)!==0x06054b50)j--;if(j<0)throw Error('ZIP 형식 오류');let off=tail.getUint32(j+16,true),v=await view(off),p=0,name=f.name.slice(0,-4)
for(let i=0;i<tail.getUint16(j+10,true);i++){let n=a=>v.getUint16(p+a,true),l=a=>v.getUint32(p+a,true),len=n(28),file=new TextDecoder(n(8)&2048?'utf-8':'euc-kr').decode(new Uint8Array(v.buffer,p+46,len)).split('/').pop(),start=l(42),size=l(24),bytes=l(20),method=n(10)
if(/\.(mp4|mov)$/i.test(file)&&!file.startsWith('._')){if(n(8)&1||![0,8].includes(method)||size>1500000000)throw Error('암호화 또는 대용량 ZIP은 폴더로 선택하세요');add(name,file,size,async()=>{let h=await view(start,start+30),a=start+30+h.getUint16(26,true)+h.getUint16(28,true),blob=f.slice(a,a+bytes);if(method)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();if(blob.size!==size)throw Error('압축 해제 오류');return blob})}p+=46+len+n(30)+n(32)}}
async function read(items){if(busy)return;filterGroup='';onlyFree=false;selected.clear();let before=queue.length;try{for(let f of items){if(/\.zip$/i.test(f.name))await zip(f);else if(/\.(mp4|mov)$/i.test(f.name))add(f.webkitRelativePath.split('/').at(-2)||'',f.name,f.size,async()=>f)}if(queue.length===before)msg('지원하는 영상이 없습니다')}finally{show()}}
let selected=new Set(),historyEdits=[],filterGroup='',onlyFree=false,previewURL='',previewGen=0,current=null
function clearPreview(){previewGen++;if(previewURL)URL.revokeObjectURL(previewURL);previewURL=''}
function visibleItems(){return queue.filter(f=>(!filterGroup||f.group===filterGroup)&&(!onlyFree||!f.id)).sort((a,b)=>a.file.localeCompare(b.file,'ko',{numeric:true}))}
function saveEdit(items,edit){if(!items.length)return msg('먼저 영상을 선택하세요');historyEdits.push(items.map(f=>[f,f.id,f.group]));items.forEach(edit);selected.clear();show()}
function undoEdit(){for(let [f,id,g] of historyEdits.pop()||[]){f.id=id;f.group=g}selected.clear();show()}
function distribute(){
let list=$('roster').value.split(/[,\s]+/).filter(Boolean),people=data.users.filter(u=>u.off!=='1'),ids=[]
for(let key of list){let same=people.filter(u=>u.id===key||dec(u.name)===key);if(same.length!==1)return msg(key+' 학생을 확인하세요. 동명이인은 아이디를 입력하세요.');ids.push(same[0].id)}
let items=visibleItems().filter(f=>!f.id&&(!selected.size||selected.has(f)))
if(!ids.length||!items.length||items.length%ids.length)return msg('미배정 영상 수와 명단 인원이 맞지 않습니다. 누락·재촬영을 먼저 확인하세요.')
if(new Set(items.map(f=>f.group)).size>1)return msg('한 종목 또는 담당자 묶음만 선택하세요.')
if(confirm(items.length+'개를 파일명 순서로 '+ids.length+'명에게 '+items.length/ids.length+'회씩 순환 배정할까요? 등록 전 결과를 확인하세요.'))saveEdit(items,(f,i)=>f.id=ids[i%ids.length])}
async function previewFile(f){clearPreview();current=f;let t=previewGen,blob=await f.open();if(t!==previewGen||!$('sample'))return;let v=$('sample');previewURL=URL.createObjectURL(blob);v.src=previewURL;$('caption').textContent=f.file;v.play().catch(()=>{if(t===previewGen)$('caption').textContent='기기에서 재생하지 못했습니다. 원본 형식을 확인하세요.'})}
function moveClip(step){let arr=visibleItems(),i=arr.indexOf(current);if(arr.length)previewFile(arr[Math.max(0,Math.min(arr.length-1,i+step))])}
function chooseClip(f,on){if(on)selected.add(f);else selected.delete(f);$('count').textContent=selected.size+'개 선택'}
function show(){
clearPreview();if(!$('q'))return
let list=visibleItems(),groups=[...new Set(queue.map(f=>f.group))],free=queue.filter(f=>!f.id).length
$('q').innerHTML=queue.length?'<div class="row line"><b>전체 '+queue.length+'개 · '+mb(queue.reduce((s,f)=>s+f.size,0))+'</b><span class=badge>미배정 '+free+'개</span><button class=end id=wipe>비우기</button><button class=primary onclick="send()">확인 후 등록</button></div><progress id=bar value=0></progress><div id=status></div><div class="row line"><select aria-label="촬영 묶음" id=group><option value="">모든 묶음</option>'+groups.map(g=>'<option '+(g===filterGroup?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select><label><input type=checkbox id=free '+(onlyFree?'checked':'')+'> 미배정만 보기</label><span class=end>'+list.length+'개 표시 · 파일명순</span></div><div class=sortgrid><aside><video controls muted playsinline id=sample></video><p id=caption>목록에서 미리보기를 누르세요.</p><div class=row><button onclick="moveClip(-1)">← 이전</button><button onclick="moveClip(1)">다음 →</button></div><h3>학생별 배정</h3>'+data.users.filter(u=>u.off!=='1').map(u=>'<div class="row line">'+esc(dec(u.name))+'<b class=end>'+queue.filter(f=>f.id===u.id).length+'개</b></div>').join('')+'</aside><div><div class=row><button id=all>전체 선택</button><button id=none>선택 해제</button><b id=count>'+selected.size+'개 선택</b><button onclick="undoEdit()" '+(!historyEdits.length?'disabled':'')+'>실행 취소</button></div><div class="row line"><select id=assign>'+opts('')+'</select><button class=primary id=apply>선택 배정</button><button id=unassign>배정 해제</button></div><div class=row><input id=batchTag placeholder="종목 · 담당 강사" maxlength=50><button id=retag>선택 묶음 변경</button></div><details><summary>촬영 순서대로 자동 배정</summary><p>촬영 순서대로 이름 또는 아이디를 적으세요. 선택한 미배정 영상에 적용합니다. 선택이 없으면 표시된 미배정 영상 전체에 적용합니다.</p><textarea id=roster placeholder="예: 학생1, 학생2, 학생3"></textarea><button onclick="distribute()">순서대로 배정</button></details><div class=cliplist>'+list.map((f,i)=>'<div class="line clip"><label><input type=checkbox '+(selected.has(f)?'checked':'')+'> '+esc(f.file)+'</label><small>'+esc(f.group)+(f.sport&&f.sport!==f.group?' · '+esc(f.sport):'')+' · '+mb(f.size)+'</small><div class=row><button>미리보기</button><select aria-label="배정 학생">'+opts(f.id)+'</select><button>제외</button></div></div>').join('')+'</div></div></div>':''
if(!queue.length)return
$('wipe').onclick=()=>{if(confirm('등록 대기 목록을 비울까요?')){queue=[];resetSort();show()}}
$('group').onchange=e=>{filterGroup=e.target.value;selected.clear();show()}
$('free').onchange=e=>{onlyFree=e.target.checked;selected.clear();show()}
$('all').onclick=()=>{selected=new Set(list);show()};$('none').onclick=()=>{selected.clear();show()}
$('apply').onclick=()=>{let id=$('assign').value;if(!id)return msg('학생을 선택하세요');saveEdit([...selected],f=>f.id=id)}
$('unassign').onclick=()=>saveEdit([...selected],f=>f.id='')
$('retag').onclick=()=>{let g=$('batchTag').value.trim();if(!g)return msg('묶음 이름을 입력하세요');filterGroup='';saveEdit([...selected],f=>f.group=g)}
document.querySelectorAll('.clip').forEach((row,i)=>{let f=list[i],c=row.querySelector('input'),[play,remove]=row.querySelectorAll('button');c.onchange=()=>chooseClip(f,c.checked);play.onclick=()=>previewFile(f);row.querySelector('select').onchange=e=>saveEdit([f],v=>v.id=e.target.value);remove.onclick=()=>{queue.splice(queue.indexOf(f),1);selected.delete(f);historyEdits=[];if(!queue.some(v=>v.group===filterGroup))filterGroup='';show()}})}
function resetSort(){selected.clear();historyEdits=[];filterGroup='';onlyFree=false;current=null;clearPreview()}
async function send(){if(busy||!queue.length)return;if(queue.some(f=>!f.id)||!date)return msg('학생과 등록일을 모두 선택하세요');let seen=new Set(data.files.filter(f=>f.date===date).map(f=>f.id+'/'+dec(f.file)));for(let f of queue){let k=f.id+'/'+f.file;if(seen.has(k))return msg('중복 영상 확인 필요 · '+k);seen.add(k)}
if(!confirm(date+' · 전체 '+queue.length+'개 영상을 등록할까요? 필터로 숨긴 영상도 포함됩니다.'))return;resetSort();busy=true;document.querySelectorAll('input,button,select').forEach(el=>el.disabled=true);let total=queue.length,part=8*1024*1024
try{while(queue.length){let f=queue[0],blob=await f.open(),m=await api('start',{date,file:f.file,id:f.id,sport:f.sport,tag:f.group==='미지정'||f.group===f.name||f.group===f.sport?'':f.group}),parts=[]
try{for(let i=0;i<blob.size;i+=part){$('status').textContent=(total-queue.length+1)+' / '+total+' · '+f.file;parts.push(await api('part?'+new URLSearchParams({...m,n:parts.length+1}),blob.slice(i,i+part)));$('bar').value=(total-queue.length+Math.min(1,(i+part)/blob.size))/total}await api('finish',{...m,parts})}catch(e){await api('finish',{...m,cancel:true}).catch(()=>{});throw e}queue.shift()}msg('영상 등록 완료');chosen=date;student=sportFilter=uploadSport=tag='';tab=2}finally{busy=false;document.querySelectorAll('input,button,select').forEach(el=>el.disabled=false);await load()}}
load().catch(e=>app.textContent=e.message)
