'use strict';
const $=id=>document.getElementById(id);
const stages=['생각 고르기','문장 잇기','고쳐 쓰기','글 완성'];
const labels=['문제 상황','의견','이유'];
const icons={
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 pen:'<path fill="#ffda67" d="M3 21l1-6L17 2l5 5L9 20z"/><path fill="#ff9bb0" d="m14 5 3-3 5 5-3 3Z"/><path d="m4 15 5 5"/>',
 note:'<rect x="5" y="3" width="16" height="18" rx="3"/><path d="M3 8h4m-4 4h4m-4 4h4m4-8h6m-6 4h4"/>',
 print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-2h1"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 star:'<path fill="#ffda67" d="m12 2 3.2 6.2 6.8 1-5 4.9 1.2 7L12 18l-6.2 3.1 1.2-7-5-4.9 6.8-1Z"/>'
};
function svg(key){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>'}
const sticker=i=>'<i aria-hidden="true" class="art sticker pic'+i+'"></i>';
const key='school-opinion-v1';
// A direct classroom demonstration must never replace a learner's saved draft.
const reviewOnly=new URLSearchParams(window.location.search).get('review')==='1';
function home(){window.location.replace('./?v=4')}
let state={story:0,step:0,solved:0,title:null,body:null};
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved&&[saved.step,saved.story,saved.solved].every(Number.isInteger)&&saved.story>=0&&saved.story<stories.length&&saved.step>=0&&saved.solved>=saved.step&&saved.solved<=10&&[saved.title,saved.body].every(x=>x===null||typeof x==='string')) state=saved;
}catch{}
if(reviewOnly)state={story:0,step:6,solved:6,reading:true,title:null,body:null};
let canSave=true;
function save(){if(reviewOnly)return;try{localStorage.setItem(key,JSON.stringify(state))}catch{canSave=false}}
const level=i=>i<3?0:i<6?1:i<10?2:3;
const combine=s=>[s.problem,'그래서 '+s.opinion,'왜냐하면 '+s.end];
// Keep the same five sentences throughout reading, selecting and revising.
function sampleLines(b,n){
 const lines=[['problem',b.problem,'어떤 문제가 생겼는지 알려 주는 문장이에요.']];
 if(b.detail)lines.push(['detail',b.detail,'실제로 겪은 일을 예로 들었어요.']);
 lines.push(['opinion',(n>=8?'그래서 ':'또는 ')+b.opinion,'문제를 해결하기 위한 의견이에요. 그 의견을 뒷받침하는 이유를 찾아봐요.'],
  ['reason',n>=10?'왜냐하면 '+b.end:b.wrongReason,'‘왜냐하면’은 이유를 말할 때 써요. 여기서는 이어주는 말이 잘 어울려요.']);
 if(b.action)lines.push(['action',b.action,'의견을 실천하는 방법을 구체적으로 설명했어요.']);
 lines.push(['promise',b.promise,'친구가 앞으로 실천할 일을 다짐했어요.']);
 return lines;
}
function findSentence(b,i){
 const link=i===6;
 const lines=sampleLines(b,i);
 const correct=lines.findIndex(([role])=>role===(link?'opinion':'reason'));
 const indexes=[correct,...lines.map((_,j)=>j).filter(j=>j!==correct)];
 return {
  tag:'고칠 곳 찾기',
  title:link?'이어주는 말이 어색한 문장은 무엇인가요?':'의견과 어울리지 않는 문장은 무엇인가요?',
  guide:link?'앞 문장과 연결이 자연스럽지 않은 문장을 골라요.':'의견을 뒷받침하지 못하는 이유를 찾아보세요.',
  options:indexes.map(j=>lines[j][1]),hints:indexes.slice(1).map(j=>lines[j][2]),
  yes:link?'잘 찾았어요! ‘또는’은 둘 중 하나를 고를 때 쓰는 말이에요.':'맞아요. 의견과 관련 없는 이유가 들어갔어요.',
  order:lines.map((_,j)=>indexes.indexOf(j)),find:true
 };
}
function exercise(s,b,i){
 if(i===6||i===8)return findSentence(b,i);
 const [p,o,r]=[s.problem,s.opinion,s.reason];
 const altEnd=s.reason.replace('있습니다.', '있지만요.');
 const problems=[
 ['문제 상황',s.place+' 해결해야 할 문제는 무엇인가요?',
 '불편하거나 고쳐야 할 일이 드러난 문장을 골라요.',
 [p,o,s.plain],['무엇을 해야 하는지 알려 주는 의견이에요.','어떤 모습인지 알려 주지만 불편한 일은 드러나지 않아요.'],
 '어떤 일이 생겨서 불편한지 잘 찾았어요.'],
 ['의견','이 문제를 해결하려면 어떻게 해야 할까요?',
 '우리 학생들이 직접 실천할 수 있는 방법을 골라요.',
 [o,s.adult,s.other],['학생들이 직접 할 수 있는 일인지 생각해 봐요.','좋은 생각이지만 수첩 속 문제를 해결할 수 있을까요?'],
 '우리가 직접 실천할 수 있는 의견이에요.'],
 ['이유','왜 그렇게 해야 할까요?',
 '의견대로 행동하면 어떤 점이 좋아지는지 생각해 봐요.',
 [r,s.off,o],['이유를 의견과 나란히 놓고 읽어 보세요. 서로 잘 어울리나요?','의견을 되풀이했어요. 그렇게 하면 무엇이 좋을까요?'],
 '의견을 뒷받침하는 이유를 잘 찾았어요.'],
 ['이어주는 말','문제 상황에서 의견으로 어떻게 이어 갈까요?',
 '앞의 문제 때문에 이런 의견을 냈다는 뜻을 담아 보세요.',
 ['그래서','하지만','왜냐하면'],['‘하지만’은 앞의 내용과 반대되는 말을 할 때 써요.','‘왜냐하면’ 뒤에는 이유가 나와요. 지금은 의견을 말할 차례예요.'],
 '‘그래서’로 문제 상황과 해결 방법을 이었어요.'],
 ['이어주는 말','의견 다음에 이유를 밝힐 때 어떤 말을 쓸까요?',
 '“왜 그렇게 생각하나요?”에 답하는 말이에요.',
 ['왜냐하면','그러나','또는'],['‘그러나’는 앞의 내용과 다른 이야기를 꺼낼 때 써요.','‘또는’은 여럿 가운데 하나를 고를 때 써요.'],
 '‘왜냐하면’으로 이유를 시작해요. 이제 끝맺음도 바꿔 봐요.'],
 ['문장 바꾸기','‘왜냐하면’에 어울리게 문장을 어떻게 바꿀까요?',
 '수첩의 이유를 읽고, 문장 끝을 자연스럽게 바꿔 보세요.',
 [s.end,r.replace('있습니다.','있을까요?'),altEnd],
 ['물어보는 말로 끝났어요. 이유를 설명하는 말로 바꿔요.','‘있지만요’ 뒤에는 다른 말이 더 필요해요. 이유를 또렷하게 끝맺어 보세요.'],
 '‘있습니다’를 ‘있기 때문입니다’로 바꾸면 자연스러워요.'],
 null, // Handled by findSentence.
 ['고쳐 쓰기','이어주는 말을 어떻게 바꾸면 좋을까요?',
 '문제 상황에 알맞은 해결 방법을 이어 보세요.',
 ['그래서 '+b.opinion,'하지만 '+b.opinion,'또는 '+b.opinion],
 ['반대되는 내용을 말하는 부분이 아니에요.','두 가지 중 하나를 고르는 내용이 아니에요.'],
 '문제 상황에 이어 의견을 자연스럽게 제시했어요.'],
 null, // Handled by findSentence.
 ['고쳐 쓰기','어떤 이유로 바꾸면 의견이 더 잘 드러날까요?',
 '의견대로 실천할 때 좋은 점이 나타나는 문장을 골라요.',
 ['왜냐하면 '+b.end,b.distract,b.wrongReason],
 ['같은 장소에 관한 말이어도 의견과 이어져야 해요.','처음 글에 있던 이유예요. 의견을 뒷받침할 다른 이유를 골라요.'],
 '고쳐쓰기 성공! 고친 예시 글을 다시 읽어 보세요.']
 ];
 const [tag,title,guide,options,hints,yes]=problems[i];
 const order=[[0,2,1],[2,1,0],[1,0,2],[2,0,1],[0,1,2],[1,2,0]][(i+state.story*2)%6];
 return {tag,title,guide,options,hints,yes,order};
}
function notebook(s,b,n,i){
 const k=level(i);
 let content='',message='',pic=k;
 if(k===0){
  content='<div class="rows">'+labels.map((a,j)=>'<div class="row '+(j<n?'filled':'')+'"><b>'+a+'</b>'+(j<n?'<span>'+[s.problem,s.opinion,s.reason][j]+'</span>':'<span class="blank" aria-label="빈칸"></span>')+'</div>').join('')+'</div>';
  message=['고른 문장이 여기에<br>차곡차곡 모여요!','이제 우리가 할 수 있는<br>일을 생각해 봐요!','왜 그렇게 생각하는지<br>알려 주세요!','세 문장을 한 편의<br>글로 이어 볼까요?'][Math.min(n,3)];
 }else if(k===1){
  const gap='<span class="gap">?</span>';
  const first=n>=4?'<mark>그래서</mark>':gap;
  const second=n>=5?'<mark>왜냐하면</mark>':i===3?'':gap;
  const tail=n>=6?s.end.replace('있기 때문입니다.','<mark>있기 때문입니다.</mark>'):n===5?s.reason.replace('있습니다.','<del>있습니다.</del> '+gap):s.reason;
  content='<div class="prose"><p>'+s.problem+'</p><p>'+first+' '+s.opinion+'</p><p>'+second+' '+tail+'</p></div>';
  message=n>=6?'완성된 글을 소리 내어<br>읽어 보세요!':i===4&&n===5?'문장 끝도 이어서<br>바꿔 볼 거예요.':'빈칸에 들어갈 말을<br>생각해 봐요!';
 }else{
  const target=i<8?'opinion':'reason';
  const found=n>=(i<8?7:9);
  const fixed=n>=(i<8?8:10);
  content='<div class="prose">'+sampleLines(b,n).map(([role,t],j)=>'<p class="'+(role===target&&found?(fixed?'fixed':'found'):'')+'"><span class="num">'+(j+1)+'</span>'+t+'</p>').join('')+'</div>';
  message=n>=10?'두 곳 모두 고쳤어요!':found&&!fixed?'표시한 문장을<br>더 좋게 고쳐 봐요!':'이번에는 친구의 글을<br>함께 살펴봐요!';
  pic=n>=10?2:1;
 }
 $('notes').innerHTML='<div class="rings">'+'<i></i>'.repeat(8)+'</div><h2>'+svg('note')+(k===2?'친구의 예시 글':'나의 글쓰기 수첩')+'</h2>'+content+'<div class="buddy">'+sticker(pic)+'<div>'+message+'</div></div>';
}
function readSample(b){
 const text=sampleLines(b,6).map(line=>'<span>'+line[1]+'</span>').join(' ');
 $('activity').innerHTML='<section class="paper reading"><div class="readhead"><div><div class="meta"><strong>고쳐쓰기 · 글 읽기</strong></div>'+
  '<h2 tabindex="-1" id="question">친구가 쓴 다섯 문장을 천천히 읽어 봐요.</h2></div>'+sticker(0)+'</div>'+
  '<article aria-label="친구의 예시 글"><p>'+text+'</p></article>'+
  '<div class="actions"><button class="btn" id="prev">'+svg('back')+(reviewOnly?'첫 화면':'이전')+'</button><button class="btn primary" id="next">다음으로'+svg('arrow')+'</button></div></section>';
 $('prev').onclick=reviewOnly?home:()=>go(5);
 $('next').onclick=()=>go(6,false);
 $('question').focus({preventScroll:true});
}
function render(scroll=false){
 $('redo').hidden=reviewOnly;
 const i=state.step, k=level(i), s=stories[state.story], b=stories[(state.story+1)%stories.length];
 const done=state.solved>i;
 const progress=i-[0,3,6,10][k]+1;
 const count=[3,3,4,1][k];
 $('road').innerHTML=reviewOnly?'<li class="current"><b>'+svg('note')+'</b>고쳐쓰기 연습</li>':stages.map((name,j)=>'<li class="'+(j===k?'current':j<k?'past':'')+'" '+(j===k?'aria-current="step"':'')+'><b>'+(j<k?svg('tick'):j+1)+'</b>'+name+'</li>').join('');
 document.body.dataset.stage=k;
 if(k===3){finish(s);return}
 if(i===6&&state.reading){readSample(b);return}
 const q=exercise(s,b,i);
 $('activity').innerHTML='<section class="paper '+(q.find?'finding':'')+'"><div class="meta"><div><strong>'+q.tag+'</strong><span>'+progress+' / '+count+'</span></div><button id="change" aria-label="소재 바꾸기, 현재 '+s.name+'">'+s.name+svg('down')+'</button></div>'+
 '<h2 tabindex="-1" id="question">'+q.title+'</h2><p class="guide">'+q.guide+'</p>'+
 '<div class="options" role="group" aria-labelledby="question">'+q.order.map((a,j)=>'<button class="option" data-a="'+a+'"><b>'+(j+1)+'</b><span>'+q.options[a]+'</span></button>').join('')+'</div>'+
 '<div id="feedback" role="status"></div><div class="actions"><button class="btn" id="prev">'+svg('back')+(i===0?'이야기 고르기':'이전')+'</button><button class="btn primary" id="next">'+(i===9?(reviewOnly?'첫 화면으로':'내 글 완성하기'):'다음으로')+svg('arrow')+'</button></div></section>'+(q.find?'':'<aside id="notes" aria-live="polite"></aside>');
 if(k===2){
  $('change').innerHTML=svg('note')+'글 다시 읽기';
  $('change').setAttribute('aria-label','친구의 글 다시 읽기');
 }
 const options=Array.from(document.querySelectorAll('.option'));
 function feedback(ok,msg){
  $('feedback').className=ok?'good':'try';
  $('feedback').innerHTML=(ok?svg('tick'):'<b>!</b>')+msg;
 }
 function choose(opt){
  const a=Number(opt.dataset.a);
  if(state.solved>i&&a!==0)return;
  options.forEach((el,j)=>{el.className='option';el.firstChild.textContent=j+1});
  if(a===0){
   state.solved=Math.max(state.solved,i+1);
   opt.classList.add('right');opt.firstChild.innerHTML=svg('tick');
   options.forEach(el=>el.disabled=true);
   feedback(true,q.yes);save();
   if(!q.find)notebook(s,b,i+1,i);
   $('next').focus({preventScroll:true});
  }else{
   opt.classList.add('wrong');opt.firstChild.innerHTML=svg('x');
   feedback(false,q.hints[a-1]);
  }
 }
 options.forEach(opt=>opt.onclick=()=>choose(opt));
 if(done)choose(options.find(o=>o.dataset.a==='0'));
 else if(!q.find)notebook(s,b,i,i);
 $('change').onclick=k===2?()=>go(6,true):picker;
 $('prev').onclick=i===0?picker:()=>i===6?go(6,true):go(i-1);
 $('next').onclick=()=>{
  if(state.solved<=i){if(!$('feedback').textContent)feedback(false,'알맞은 문장이나 말을 먼저 골라 주세요.');return}
  if(reviewOnly&&i===9){home();return}
  go(i+1,i===5);
 };
 if(scroll)$('question').focus({preventScroll:true});
}
function go(i,reading=false){
 if(i<0||i>state.solved)return;
 state.step=i;state.reading=i===6&&reading;save();render(true);
 window.scrollTo(0,matchMedia('(max-width:760px)').matches&&i>0?$('road').offsetTop-5:0);
}
function finish(s){
 $('activity').innerHTML='<section class="paper final"><div class="endhead">'+sticker(2)+'<div><h2>나의 의견 글이 완성됐어요!</h2><p>글을 다시 읽고 내 말로 고치거나 실천할 다짐을 덧붙여 보세요.</p></div></div>'+
 '<label for="title">글 제목</label><input id="title" maxlength="70">'+
 '<label for="body">내가 쓴 글</label><textarea id="body" maxlength="1400"></textarea><p class="guide">다짐 예시 · '+s.promise+'</p>'+
 '<div class="checklist">'+['문제가 잘 드러나요.','의견과 이유가 어울려요.','문장이 자연스럽게 이어져요.'].map(x=>'<label><input type="checkbox">'+x+'</label>').join('')+'</div>'+
 '<div class="actions"><button class="btn" id="prev">'+svg('back')+'이전</button><button class="btn" id="reread">고쳐쓰기 다시 보기</button><button class="btn" id="again">다른 소재로 쓰기</button><button class="btn primary" id="send">'+svg('print')+'인쇄하기</button></div><small id="saveInfo" role="status"></small></section>';
 $('title').value=state.title??s.title;$('body').value=state.body??combine(s).join(' ');
 function update(){
  state.title=$('title').value;state.body=$('body').value;save();
  $('saveInfo').textContent=canSave?'이 기기에 자동으로 저장돼요. 처음부터 다시 하면 지워져요.':'자동 저장을 사용할 수 없어요. 인쇄해서 보관하세요.';
  $('print').replaceChildren();
  for(const [tag,str] of [['h1',state.title],['div','학년　　　 반　　　 이름　　　　　　　 '],['p',state.body]]){
   const el=document.createElement(tag);el.textContent=str;$('print').append(el);
  }
 }
 $('title').oninput=$('body').oninput=update;update();
 $('prev').onclick=()=>go(9);$('again').onclick=picker;
 $('reread').onclick=()=>go(6,true);
 $('send').onclick=()=>{if(!$('body').value.trim()){ $('saveInfo').textContent='인쇄할 글을 먼저 써 주세요.';$('body').focus();return }window.print()};
}
function dialog(title,html){
 $('box').innerHTML='<button class="close" aria-label="닫기">'+svg('x')+'</button><h2 id="mtitle">'+title+'</h2>'+html;
 $('box').querySelector('.close').onclick=()=>$('modal').close();
 if(!$('modal').open)$('modal').showModal();
}
function reset(j){
 function clear(){
  state={story:j??0,step:0,solved:0,title:null,body:null};
  $('modal').close();
  if(j===null){save();picker()}
  else go(0);
 }
 if(!state.solved)return clear();
 dialog('처음부터 다시 쓸까요?', '<p>지금까지 고른 문장과 직접 쓴 글이 지워져요. 필요한 글은 먼저 인쇄해 두세요.</p><div class="actions"><button id="cancel" class="btn">취소</button><button id="ok" class="btn primary">다시 쓰기</button></div>');
 $('ok').onclick=clear;$('cancel').onclick=()=>$('modal').close();
}
const storyIcons=[
 '<path fill="#ffaaa8" d="M7 21q0-5 5-5h7q3 9 11 4l12 10 10 3q7 2 7 11H7z"/><path fill="#fffefa" d="M7 41h52v6q0 3-4 3H10q-3 0-3-3zM42 30q-6 2-7 11h24q0-8-9-9Z"/><path d="m31 24-5 5m10-1-5 5M6 9l4 2m9-6v4"/>',
 '<circle cx="32" cy="32" r="24" fill="#fff"/><path d="m32 20 11 8-4 13H25l-4-13zM23 10l9 6 9-6q-9-4-18 0M8 29l7-6-1 13-4 3m46-10-7-6 1 13 4 3M19 52l3-5 10 6-1 3m14-4-3-5-10 6 1 3" fill="#659bb5"/><path d="M32 16v4m11 8 6-5m-28 5-6-5m10 18-3 6m17-6 3 6"/>',
 '<path d="M4 17q15-3 28 5 14-8 28-5v36q-14-3-28 4-12-7-28-4z" fill="#89ceb3"/><path d="M8 11q14-1 24 6 10-7 24-6v36q-13-1-24 6-11-7-24-6z" fill="#fffef5"/><path d="M32 17v36M14 21l11 3m-11 5 11 3m14-8 11-3M39 32l11-3"/><path fill="#ff9fb2" d="M42 13v10l4-3 4 2V11Z"/>',
 '<rect x="3" y="10" width="58" height="44" rx="9" fill="#ffdb78"/><rect x="9" y="16" width="12" height="9" rx="3" fill="#ff9c7e"/><rect x="26" y="16" width="12" height="9" rx="3" fill="#a8d781"/><rect x="43" y="16" width="12" height="9" rx="3" fill="#ffbc78"/><path d="M11 35q-2-5 6-5 6-5 10 1 5-1 5 8t-10 9q-17 0-11-13Z" fill="#fff"/><ellipse cx="46" cy="39" rx="10" ry="9" fill="#ffbe84"/><path d="M43 36l2 1m4 4h1M17 39l1-1m6 5h1"/>'
];
function picker(){
 document.body.dataset.stage='start';
 $('road').replaceChildren();
 $('print').replaceChildren();
 $('redo').hidden=!state.solved;
 const choices=stories.map((s,j)=>{
  const resume=state.solved>0&&j===state.story;
  return '<button class="story"><svg viewBox="0 0 64 64" aria-hidden="true">'+storyIcons[j]+'</svg><span>'+s.name+
   (resume?'<small>'+(state.step===10?'완성한 글 보기':'이어서 쓰기')+'</small>':'')+'</span>'+svg('arrow')+'</button>';
 }).join('');
 $('activity').innerHTML='<section class="paper start"><h2 id="choose" tabindex="-1">'+svg('star')+'어떤 이야기를 써 볼까요?'+svg('star')+'</h2><p class="guide">쓰고 싶은 이야기를 하나 골라요.</p><div class="picker" role="group" aria-labelledby="choose">'+choices+'</div></section>';
 document.querySelectorAll('.picker button').forEach((el,j)=>el.onclick=()=>{
  if(!state.solved||state.story!==j){reset(j);return}
  // Re-enter revision through reading even with progress from an older version.
  if(level(state.step)===2)go(6,true);
  else go(state.step);
 });
 $('choose').focus({preventScroll:true});
 window.scrollTo(0,0);
}
$('redo').onclick=()=>reset(null);
$('help').onclick=()=>{
 dialog('이렇게 글을 써요', '<ol class="tips"><li><b>생각 고르기</b>문제 상황, 우리가 할 일, 그렇게 해야 하는 이유를 차례로 골라요.</li><li><b>문장 잇기</b>이어주는 말을 넣고 문장 끝을 알맞게 바꿔요.</li><li><b>고쳐 쓰기</b>먼저 친구가 쓴 다섯 문장을 차분히 읽어요. 다음으로 넘어가 어색한 문장을 찾고 고쳐요.</li><li><b>글 완성</b>내 글을 읽고 내 말로 고쳐요. 완성한 글은 인쇄할 수 있어요.</li></ol><p>첫 화면에서 쓰고 싶은 이야기를 골라요. 쓰던 글은 같은 이야기를 고르면 이어서 쓸 수 있어요.</p><button class="btn primary" id="ok">알겠어요</button>');
 $('ok').onclick=()=>$('modal').close();
};
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').close()});
if(reviewOnly)go(6,true);
else picker();
