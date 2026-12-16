// Vector rig adapted from the supplied chiikawa success/rethink sway poses.
function vectorFriend(stage, kind, duration) {
  const happy=kind==='success', sad=kind==='rethink', still=kind==='ready';
  const sides=draw=>[1,-1].map(s=>'<g transform="translate('+(s===1?0:480)+' 0) scale('+s+' 1)">'+draw(s)+'</g>').join('');
  const star='M0 -23 Q4 -3 18 0 Q4 4 0 23 Q-4 4 -18 0 Q-4 -3 0 -23Z';
  const deco=Array.from({length:14},(_,i)=>{
    const color=['#f2a735','#fa9197','#53bbac','#b69bdf'][i%4];
    return '<g class="spark">'+(i%3===0?'<path d="'+star+'" stroke="#e59724" stroke-width="4" fill="#ffe684"/>':'<rect x="-4" y="-9" width="8" height="18" rx="4" fill="'+color+'"/>')+'</g>';
  }).join('');
  stage.innerHTML=`<svg viewBox="0 0 480 490" aria-hidden="true">
    <defs>
      <radialGradient id="fur" cx=".46" cy=".32" r=".69"><stop stop-color="#fff"/><stop offset=".67" stop-color="#fffefb"/><stop offset=".91" stop-color="#fff6f1"/><stop offset="1" stop-color="#f7dfd6"/></radialGradient>
      <radialGradient id="blush"><stop stop-color="#ff969c"/><stop offset=".75" stop-color="#ffb7b9"/><stop offset="1" stop-color="#ffcace"/></radialGradient>
      <linearGradient id="iris" x2="0" y2="1"><stop stop-color="#311e19"/><stop offset=".7" stop-color="#523227"/><stop offset="1" stop-color="#916044"/></linearGradient>
      <linearGradient id="drop" x2=".3" y2="1"><stop stop-color="#d4f5ff"/><stop offset="1" stop-color="#87d0f5"/></linearGradient>
    </defs>
    <ellipse class="shadow" cx="240" cy="459" rx="113" ry="14" fill="#9e684c" opacity=".18"/>
    ${happy?deco:""}
    <g stroke="#512d20" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="url(#fur)">
      <g class="body">
        ${sides(()=>'<path class="foot" d="M139 391C116 466 182 473 187 402Z"/>')}

        <g class="outer">
          <path d="M115 331 C16 288 46 150 111 119 C83 78 146 46 163 90 Q240 64 317 90 C334 46 397 78 369 119 C434 150 464 288 365 331 C380 398 325 429 240 429 S100 398 115 331Z"/>

          <g class="head">
          ${sides(()=>`
            <path d="${happy?'M155 163 Q169 150 184 153':sad?'M154 180 Q174 179 187 165':'M154 166 Q169 158 181 161'}" fill="none" stroke-width="6"/>
            <g class="eye">
              <circle cx="184" cy="220" r="18" stroke="none" fill="url(#iris)"/>
              <ellipse cx="182" cy="214" rx="8" ry="6" transform="rotate(-14 182 214)" fill="white" stroke="none"/>
              <path d="M179 228 Q184 231 189 227" fill="none" stroke="#ffecda" stroke-width="3"/>
            </g>
            <ellipse cx="130" cy="250" rx="33" ry="24" stroke="none" fill="url(#blush)"/>
            <path d="M119 242l-9 15m24 -15l-9 15m24 -15l-9 15" stroke="#8d503b" stroke-width="4.5"/>
          `)}
          ${happy?'<g class="mouth"><path d="M222 251 C217 312 261 312 258 251 L240 245Z" fill="#df8170"/><path d="M226 272Q241 265 253 275Q239 313 226 272" fill="#ffbdb1" stroke="none"/></g><path d="M234 310q6 4 12 0" fill="none" stroke-width="5"/>':''}
          <path d="M215 245 C218 257 240 253 240 240 C240 253 262 257 265 245" fill="${happy?'#fff':'none'}" stroke-width="6.5"/>
          ${sad?'<g class="tear"><path d="M303 236 C298 247 282 268 303 272 C324 269 310 248 303 236Z" fill="url(#drop)" stroke="#74bddd" stroke-width="4"/><ellipse cx="300" cy="262" rx="3" ry="5" stroke="none" fill="white"/></g>':''}
          </g>
        </g>
        ${sides(()=>'<path class="arm" fill="#fffaf5"/>')}
      </g>
    </g>
    ${still?'<path transform="translate(420 130)" d="'+star+'" stroke="#eba034" stroke-width="4" fill="#ffe587"/>':''}
  </svg>`;
  const all=name=>Array.from(stage.querySelectorAll('.'+name));
  const parts=Object.fromEntries(['body','head','shadow','arm','foot','eye','mouth','tear','spark'].map(k=>[k,all(k)]));
  const move=(el,x,y,r=0,a=1,b=a,cx=240,cy=240)=>el.setAttribute('transform',`translate(${cx+x} ${cy+y}) rotate(${r}) scale(${a} ${b}) translate(${-cx} ${-cy})`);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin=performance.now();
  let frame;
  function draw(time){
    const t=reduce ? .26 : Math.min(1,(time-begin)/duration);
    const wave=Math.sin(t*Math.PI*2), phase=(t*3)%1;
    const jump=happy?4*phase*(1-phase):0;
    const bounce=happy?Math.pow(1-jump,5):0;
    move(parts.body[0],0,-57*jump,happy?wave*5:sad?wave*2:0,1+.045*bounce,1-.07*bounce,240,452);
    move(parts.head[0],0,sad?5*wave:0,sad?-5*wave:happy?wave*2:-4,1,1,240,323);
    move(parts.shadow[0],0,0,0,1-.31*jump,1-.45*jump,240,459);
    for(const el of parts.eye) move(el,0,0,0,1,1-.96*Math.pow(Math.max(0,Math.cos((t-.58)*Math.PI*4)),60),184,220);
    for(const el of parts.mouth) move(el,0,0,0,1,.87+.13*jump,240,250);
    for(const el of parts.tear){
      const fall=(t*2+.15)%1;
      el.setAttribute('opacity',Math.min(1,fall*6,(1-fall)*5));
      move(el,fall*7,48*fall*fall,0,.55+fall*.65,.6+fall*.65,303,236);
    }
    parts.foot.forEach((el,i)=>move(el,0,0,jump*(i?23:30),1,1,150,410));
    for(const arm of parts.arm){
      const lift=jump*42;
      arm.setAttribute('d',happy?`M111 359 C52 ${340-lift} 73 ${278-lift} 132 ${320-lift*.65}`:
        `M190 362 C${243+wave*2} 346 251 ${297+wave*6} 209 ${311+wave*5} Q192 319 174 325`);
    }
    parts.spark.forEach((el,i)=>{
      const p=(t*2+i*.137)%1;
      const x=240+(i%2?1:-1)*(150+53*Math.sin(p*3.14)+18*Math.cos(i*4)),y=350-265*Math.sin(p*3.14)+i%4*26;
      move(el,x,y,i%3?p*360:12*wave,Math.sin(p*3.14),Math.sin(p*3.14),0,0);
    });
    if(!reduce&&!still&&t<1)frame=requestAnimationFrame(draw);
  }
  draw(begin);
  return ()=>cancelAnimationFrame(frame);
}

// One independent draw per result. The retry prompt isn't a new result.
const cast = [
  ['chiikawa','치이카와'], ['hachiware','하치와레'], ['usagi','우사기'],
  ['momonga','모몽가'], ['kurimanju','쿠리만쥬']
];
const clipPath=(id,kind)=>'animations/'+id+'-'+kind+'.webp';
// Warm the HTTP cache without holding ten decoded sprite sheets in memory.
window.addEventListener('load',async()=>{
  for(const kind of ['rethink','success']){
    for(const [id] of cast){
      try{
        const response=await fetch(clipPath(id,kind),{cache:'force-cache',priority:'low'});
        await response.blob();
      }catch{/* The dialog also loads its own clip on demand. */}
    }
  }
});
function friend(stage,kind,duration){
  if(kind==='ready')return vectorFriend(stage,kind,duration);
  const [id,name]=cast[Math.floor(Math.random()*cast.length)];
  const big=id==='chiikawa', width=big?480:384, height=big?566:434;
  const count=big?30:kind==='success'?18:17;
  const sheet=new Image();
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',name);
  const ctx=canvas.getContext('2d');
  stage.replaceChildren();
  stage.dataset.actor=id;
  stage.dataset.event=kind;
  let stopped=false, frame, previous=-1, fallback;
  const started=performance.now();
  sheet.onload=()=>{
    if(stopped)return;
    stage.replaceChildren(canvas);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw=now=>{
      if(stopped)return;
      const progress=Math.min(1,(now-started)/duration);
      const idx=reduced?Math.floor(count*.6):Math.min(count-1,Math.floor(progress*count/.81));
      if(idx!==previous){
        ctx.drawImage(sheet,(idx%6)*width,Math.floor(idx/6)*height,width,height,0,0,width,height);
        previous=idx;
      }
      if(!reduced && idx<count-1)frame=requestAnimationFrame(draw);
    };
    draw(performance.now());
  };
  sheet.onerror=()=>{if(!stopped)fallback=vectorFriend(stage,kind,duration);};
  sheet.src=clipPath(id,kind);
  return ()=>{
    stopped=true;
    sheet.onload=sheet.onerror=null;
    cancelAnimationFrame(frame);
    fallback?.();
    stage.replaceChildren();
    delete stage.dataset.actor;
    delete stage.dataset.event;
  };
}
