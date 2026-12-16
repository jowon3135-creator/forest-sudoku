const $ = id => document.getElementById(id);
let joining=false, current, values, selected, round, nextTimer, finished=false;
$('mode').textContent = cloud ? '같은 아이디로 다른 패드에서도 기록을 이어가요.' : '아이디와 기록은 이 기기의 이 브라우저에 저장돼요.';
function authTab(join) {
  joining=join;
  $('loginTab').setAttribute('aria-pressed',!join);
  $('joinTab').setAttribute('aria-pressed',join);
  $('welcome').textContent=join?'숲속 친구가 되어 봐!':'다시 만나 반가워!';
  $('welcomeText').textContent=join?'이름 대신 나만의 아이디를 정해요.':'내 아이디로 숲속 퍼즐을 시작해요.';
  $('username').placeholder=join?'영문·숫자 3~20자':'나의 아이디';
  $('password').autocomplete=join?'new-password':'current-password';
  $('password').placeholder=join?'비밀번호 8자 이상':'비밀번호 입력';
  $('submit').textContent=join?'아이디 만들고 시작하기':'로그인하고 시작하기';
  $('authMsg').textContent='';
}
$('loginTab').onclick=()=>authTab(false);
$('joinTab').onclick=()=>authTab(true);
function show(page) {
  for(const id of ['auth','menu','game']) $(id).hidden=id!==page;
  $('account').hidden=page==='auth';
  $('logout').hidden=page==='game';
  window.scrollTo(0,0);
}
function message(error) {
  return /[가-힣]/.test(error.message)?error.message:'저장 공간이나 인터넷 연결을 확인하고 다시 시도해 주세요.';
}
$('form').onsubmit=async e=>{
  e.preventDefault();
  const id=$('username').value.trim().toLowerCase(), pw=$('password').value;
  if(!/^[a-z0-9]{3,20}$/.test(id) || (joining && pw.length<8)) {
    $('authMsg').textContent='아이디는 영문·숫자 3~20자, 비밀번호는 8자 이상으로 입력해 주세요.';return;
  }
  const join=joining;
  for(const b of [$('submit'),$('loginTab'),$('joinTab')]) b.disabled=true;
  try {
    await authenticate(id,pw,join);
    $('password').value=''; $('nick').textContent=id+' 님';
    await menu();
  } catch(e){$('authMsg').textContent=message(e);}
  finally{for(const b of [$('submit'),$('loginTab'),$('joinTab')]) b.disabled=false;}
};
$('logout').onclick=()=>{
  const oldToken=token;
  token=null;student=null;current=null;
  if(cloud && oldToken) api('/auth/v1/logout?scope=local',{},oldToken.access_token).catch(()=>{});
  $('form').reset();authTab(false);show('auth');$('username').focus();
};
async function menu(){
  clearTimeout(nextTimer);
  if($('win').open)$('win').close();
  show('menu');$('sizes').textContent='기록을 불러오는 중…';
  const user=student;
  try{
    const counts=await totals();
    if(user!==student)return;
    $('sizes').replaceChildren();
    for(let n=3;n<=10;n++){
      const b=document.createElement('button');b.className='size';
      b.style.setProperty('--tone',['#d9eaa6','#f6c89c','#bcdacf','#e4d2ec'][(n-3)%4]);
      b.innerHTML='<i class="stamp" aria-hidden="true"></i><strong>'+n+' × '+n+'</strong><span>완료 '+(counts[n]||0)+'개</span>';
      b.onclick=()=>start(n);$('sizes').append(b);
    }
  }catch(e){
    if(user!==student)return;
    $('sizes').textContent=message(e);
    const b=document.createElement('button');b.textContent='다시 불러오기';b.onclick=menu;$('sizes').append(b);
  }
}
function start(n){
  clearTimeout(nextTimer);
  if($('win').open)$('win').close();
  const previous=current?.clues.join(',');
  do {current=puzzle(n);} while(current.clues.join(',')===previous);
  round=crypto.randomUUID();finished=false;values=current.clues.slice();selected=values.indexOf(0);
  $('gameTitle').textContent=n+' × '+n+' 스도쿠';
  $('rule').textContent='가로줄과 세로줄'+(current.height>1?', 굵은 선 안의 '+current.height+' × '+current.width+' 묶음':'')+'에 1부터 '+n+'까지 한 번씩 넣어요.';
  $('feedback').textContent='';$('board').style.setProperty('--n',n);$('board').style.setProperty('--board-size',Math.min(460,140+32*n)+'px');$('board').replaceChildren();$('pad').replaceChildren();
  values.forEach((v,i)=>{
    const b=document.createElement('button');
    const col=i%n+1,row=Math.floor(i/n)+1;
    b.className='cell'+(v?' fixed':'')+(col<n && col%current.width===0?' br':'')+(row<n && current.height>1 && row%current.height===0?' bb':'');
    b.disabled=Boolean(v);
    b.onclick=()=>{selected=i;paint();};
    $('board').append(b);
  });
  for(let k=1;k<=n;k++){
    const b=document.createElement('button');b.textContent=k;b.onclick=()=>enter(k);$('pad').append(b);
  }
  show('game');paint();
}
function paint(){
  let conflict=false;
  values.forEach((v,i)=>{
    const b=$('board').children[i];
    const bad=Boolean(v && !current.clues[i] && current.peers[i].some(j=>values[j]===v));
    conflict ||= bad;b.classList.toggle('bad',bad);b.classList.toggle('selected',i===selected);
    b.textContent=v||'';b.setAttribute('aria-pressed',i===selected);
    b.setAttribute('aria-label',(Math.floor(i/current.n)+1)+'행 '+(i%current.n+1)+'열 '+(v||'빈칸')+(bad?' 중복':''));
  });
  $('feedback').textContent=conflict?'같은 숫자가 겹쳤어요. 색이 바뀐 칸을 살펴봐요.':'';
}
function enter(v){
  if(finished || current.clues[selected])return;
  values[selected]=v;
  if(v && v===current.answer[selected]){
    for(let j=1;j<values.length;j++){
      const i=(selected+j)%values.length;if(!values[i]){selected=i;break;}
    }
  }
  paint();
  if(values.every((v,i)=>v===current.answer[i])){
    finished=true;$('win').showModal();save();
  }
}
async function save(){
  $('retry').hidden=true;$('winBack').disabled=true;$('winText').textContent='완료 기록을 저장하고 있어요.';
  try{
    await recordWin(round,current.n);
    $('winText').textContent='한 문제를 완성했어요. 다음 '+current.n+' × '+current.n+' 퍼즐이 곧 열려요.';
    $('winBack').disabled=false;
    nextTimer=setTimeout(()=>start(current.n),2800);
  }catch(e){$('winText').textContent=message(e);$('retry').hidden=false;$('winBack').disabled=false;}
}
$('win').oncancel=e=>e.preventDefault();
$('retry').onclick=save;
$('erase').onclick=()=>enter(0);
$('winBack').onclick=()=>{
  if(!$('retry').hidden && !confirm('아직 기록이 저장되지 않았어요. 크기 선택으로 돌아갈까요?'))return;
  menu();
};
$('back').onclick=()=>{
  if(values.some((v,i)=>v && !current.clues[i]) && !confirm('풀던 문제를 중단하고 크기를 다시 고를까요?'))return;
  menu();
};
document.addEventListener('keydown',e=>{
  if($('game').hidden || finished || e.altKey || e.ctrlKey || e.metaKey)return;
  if(/^\d$/.test(e.key)){const v=e.key==='0'?10:Number(e.key);if(v<=current.n)enter(v);}
  else if(['Delete','Backspace'].includes(e.key)){e.preventDefault();enter(0);}
});
