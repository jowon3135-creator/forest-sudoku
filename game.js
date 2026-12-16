const $ = id => document.getElementById(id);
let current, values, selected, round, nextTimer, finished=false, lives, locked, stopMotion;
function show(page){
  for(const id of ['menu','game']) $(id).hidden=id!==page;
  window.scrollTo(0,0);
}
function resetEffects(){
  clearTimeout(nextTimer);
  stopMotion?.();
  if($('win').open)$('win').close();
  locked=false;
}
function hearts(){
  const max=current.n-2;
  $('lives').setAttribute('aria-label','남은 생명 '+lives+'개, 전체 '+max+'개');
  $('lives').innerHTML='<span aria-hidden="true">'+'♥'.repeat(lives)+'<i>'+'♥'.repeat(max-lives)+'</i></span> '+lives+' / '+max;
}
function notice(kind,title,caption,ms){
  stopMotion?.();
  $('message').textContent=title;
  $('winText').textContent=caption;
  $('win').className=kind;
  $('again').hidden=kind!=='ready';
  $('retry').hidden=true;
  $('winBack').disabled=false;
  $('win').showModal();
  stopMotion=friend($('stage'),kind,ms);
}
function menu(){
  resetEffects();
  show('menu');
  $('sizes').replaceChildren();
  for(let n=3;n<=10;n++){
    const b=document.createElement('button');b.className='size';

    const [tone,pale,edge]=[
      ['#ff98a1','#ffe9ed','#f9b6ba'],['#79c5f1','#e1f4ff','#a6d7f2'],
      ['#ffce54','#fff3ca','#f9d885'],['#75d4b8','#dcf8ed','#9bdfc7'],
      ['#baa0ef','#f0e9ff','#d3c1f3'],['#ffac74','#ffebdc','#ffc7a0'],
      ['#84d4df','#dff6fb','#a1dee6'],['#f796b9','#ffe6f1','#f5b0ce']][n-3];
    b.style.cssText='--pale:'+pale+';--edge:'+edge;
    let art='<svg viewBox="-2 -2 104 104" aria-hidden="true"><rect width="100" height="100" rx="12" fill="'+pale+'"/>';
    const step=100/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((i*7+j*11+i*j+n)%13<5)
      art+='<rect x="'+(i*step+1.6)+'" y="'+(j*step+1.6)+'" width="'+(step-3.2)+'" height="'+(step-3.2)+'" rx="'+Math.min(6,step*.2)+'" fill="'+tone+'"/>';
    for(let i=1;i<n;i++)art+='<path d="M0 '+i*step+'h100 M'+i*step+' 0v100" stroke="#714636" opacity=".68" stroke-width="'+(n>6?1.3:2)+'"/>';
    b.innerHTML=art+'<rect width="100" height="100" rx="12" fill="none" stroke="#68432e" stroke-width="3.6"/></svg><strong>'+n+' × '+n+'</strong><span>완료 …개</span>';
    b.onclick=()=>start(n);$('sizes').append(b);
  }
  refreshCounts();
}
function start(n){
  resetEffects();
  const previous=current?.clues.join(',');
  do {current=puzzle(n);} while(current.clues.join(',')===previous);
  lives=n-2; hearts();
  round=crypto.randomUUID();finished=false;values=current.clues.slice();selected=values.indexOf(0);
  $('gameTitle').textContent=n+' × '+n+' 스도쿠';
  $('rule').textContent='가로줄과 세로줄'+(current.height>1?', 굵은 선 안의 '+current.height+' × '+current.width+' 묶음':'')+'에 1부터 '+n+'까지 한 번씩 넣어요.';
  $('feedback').textContent='';$('board').style.setProperty('--n',n);$('board').style.setProperty('--board-size',Math.min(460,140+32*n)+'px');$('board').replaceChildren();$('pad').replaceChildren();
  values.forEach((v,i)=>{
    const b=document.createElement('button');
    const col=i%n+1,row=Math.floor(i/n)+1;
    b.className='cell'+(v?' fixed':'')+(col<n && col%current.width===0?' br':'')+(row<n && current.height>1 && row%current.height===0?' bb':'');
    b.disabled=Boolean(v);
    b.onclick=()=>{if(locked||finished)return;selected=i;paint();};
    $('board').append(b);
  });
  for(let k=1;k<=n;k++){
    const b=document.createElement('button');b.textContent=k;b.onclick=()=>enter(k);$('pad').append(b);
  }
  show('game');paint();
}
function paint(){
  values.forEach((v,i)=>{
    const b=$('board').children[i];
    b.classList.toggle('selected',i===selected);
    b.textContent=v||'';
    b.setAttribute('aria-pressed',i===selected);
    b.setAttribute('aria-label',(Math.floor(i/current.n)+1)+'행 '+(i%current.n+1)+'열 '+(v||'빈칸'));
  });
}
function mistake(i){
  locked=true;
  lives--;
  hearts();
  paint();
  notice('rethink','다시 생각해 보세요ㅠㅠ','같은 숫자가 겹쳤어요.  ♥ −1',1450);
  nextTimer=setTimeout(()=>{
    stopMotion();
    $('win').close();
    values[i]=0;
    paint();
    const cell=$('board').children[i];
    cell.classList.add('flash');
    nextTimer=setTimeout(()=>{
      cell.classList.remove('flash');
      if(lives===0){
        notice('ready','생명을 모두 썼어요','새 문제로 다시 도전해 볼까요?',1);
      }else locked=false;
    },820);
  },1450);
}
function enter(v){
  if(finished || locked || current.clues[selected])return;
  values[selected]=v;
  if(v && current.peers[selected].some(j=>values[j]===v)){
    mistake(selected);
    return;
  }
  if(v){
    for(let j=1;j<values.length;j++){
      const i=(selected+j)%values.length;if(!values[i]){selected=i;break;}
    }
  }
  paint();
  if(values.every((v,i)=>v===current.answer[i])){
    finished=true;notice('success','성공!','',3140);save();
  }
}
async function save(){
  $('retry').hidden=true;$('winBack').disabled=true;$('winText').textContent='완료 기록을 저장하고 있어요.';
  try{
    await recordWin(round,current.n);
    $('winText').textContent='한 문제를 완성했어요. 다음 '+current.n+' × '+current.n+' 퍼즐이 곧 열려요.';
    $('winBack').disabled=false;
    nextTimer=setTimeout(()=>start(current.n),3140);
  }catch(e){$('winText').textContent='기록을 저장하지 못했어요. 브라우저의 저장 공간을 확인해 주세요.';$('retry').hidden=false;$('winBack').disabled=false;}
}
$('again').onclick=()=>start(current.n);
$('win').oncancel=e=>{e.preventDefault();$('winBack').click();};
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
  if($('game').hidden || finished || locked || e.repeat || e.altKey || e.ctrlKey || e.metaKey)return;
  if(/^\d$/.test(e.key)){const v=e.key==='0'?10:Number(e.key);if(v<=current.n)enter(v);}
  else if(['Delete','Backspace'].includes(e.key)){e.preventDefault();enter(0);}
});

menu();
