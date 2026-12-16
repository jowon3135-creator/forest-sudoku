// 지울 때 답이 하나로 결정되는 칸만 지운다. 역순으로 풀면 모든 빈칸의 답이 유일하다.
function shuffle(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function puzzle(n) {
  const height = ({4:2,6:2,8:2,9:3,10:2})[n] || 1;
  const width = n / height;
  const range = k => Array.from({length:k}, (_, i) => i);
  function grouped(k) {
    return shuffle(range(n / k)).flatMap(g => shuffle(range(k)).map(i => g*k+i));
  }
  const symbols = shuffle(range(n).map(i => i+1));
  const columns = grouped(width);
  const answer = grouped(height).flatMap(r => columns.map(c =>
    symbols[(r*width + Math.floor(r/height) + c) % n]));
  const group = i => Math.floor(Math.floor(i/n)/height)*height + Math.floor((i%n)/width);
  const indices = range(n*n);
  const peers = indices.map(i => indices.filter(j => i !== j &&
    (Math.floor(i/n) === Math.floor(j/n) || i%n === j%n || group(i) === group(j))));
  const clues = answer.slice();
  let blanks = 0;
  for (const i of shuffle(indices)) {
    if (new Set(peers[i].map(j => clues[j]).filter(Boolean)).size !== n-1) continue;
    clues[i] = 0;
    if (++blanks >= Math.round(n*n*0.52)) break;
  }
  return {n,height,width,answer,clues,peers};
}
