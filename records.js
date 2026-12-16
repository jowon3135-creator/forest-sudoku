// Separate from the legacy account database. One key per completed round.
const sessionWins = new Map();
let records, temporary = false, refreshId = 0;
function openRecords(){
  if(records) return records;
  records = new Promise((resolve,reject)=>{
    const req = indexedDB.open('forest-sudoku-device',1);
    req.onupgradeneeded = ()=>{
      req.result.createObjectStore('wins',{keyPath:'id'}).createIndex('size','size');
    };
    req.onerror = ()=>reject(req.error);
    req.onsuccess = ()=>resolve(req.result);
  });
  return records;
}
async function refreshCounts(){
  const id = ++refreshId;
  const counts = Array(11).fill(0);
  try {
    if(temporary) throw new Error("Session only");
    const db = await openRecords();
    await new Promise((resolve,reject)=>{
      const tx = db.transaction('wins');
      const index = tx.objectStore('wins').index('size');
      for(let n=3;n<=10;n++){
        const req = index.count(n);
        req.onsuccess = ()=>counts[n]=req.result;
      }
      tx.oncomplete = resolve;
      tx.onabort = reject;
    });
  } catch {
    if(records && !temporary){
      try {
        await records;
        if(id===refreshId) $('mode').textContent='기록을 불러오지 못했어요. 화면을 다시 열어 주세요.';
        return;
      } catch {}
    }
    temporary = true;
    counts.fill(0);
    for(const n of sessionWins.values()) counts[n]++;
  }
  if(id!==refreshId) return;
  document.querySelectorAll('#sizes span').forEach((el,i)=>el.textContent='완료 '+counts[i+3]+'개');
  $('mode').textContent = temporary
    ? '기기에 저장할 수 없어요. 이 탭을 새로 고치거나 닫으면 기록이 사라져요.'
    : '완료 기록은 이 기기의 이 브라우저에 저장돼요.';
}
async function recordWin(id,size){
  if(temporary){ sessionWins.set(id,size); return; }
  const db = await openRecords();
  await new Promise((resolve,reject)=>{
    const tx = db.transaction('wins','readwrite');
    tx.oncomplete = resolve;
    tx.onabort = reject;
    tx.objectStore('wins').put({id,size});
  });
}
window.addEventListener('pageshow',event=>{if(event.persisted && !$('menu').hidden) refreshCounts();});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden && !$('menu').hidden) refreshCounts();
});
