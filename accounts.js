const cloud = Boolean(SCHOOL.url || SCHOOL.key);
let student, token, database;
async function db() {
  if (!database) database = new Promise((resolve,reject) => {
    const r = indexedDB.open('forest-sudoku',1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('users');
      r.result.createObjectStore('wins',{keyPath:'id'}).createIndex('student','student');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return database;
}
async function operation(store,mode,action) {
  const connection = await db();
  return new Promise((resolve,reject) => {
    const t = connection.transaction(store,mode);
    const r = action(t.objectStore(store));
    t.oncomplete = () => resolve(r.result);
    t.onabort = () => reject(t.error);
  });
}
async function digest(password,salt) {
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},key,256);
  return Array.from(new Uint8Array(bits)).join('.');
}
async function api(path,body,access,method) {
  const headers = {apikey:SCHOOL.key,'Content-Type':'application/json'};
  if (access) headers.Authorization = 'Bearer '+access;
  const res = await fetch(SCHOOL.url.replace(/\/$/,'')+path,{
    method:method || (body ? 'POST':'GET'),headers,body:body ? JSON.stringify(body):undefined
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(res.status === 429 ? '잠시 후에 다시 시도해 주세요.' :
      data.code === 'user_already_exists' ? '이미 사용 중인 아이디예요.' :
      data.code === 'invalid_credentials' ? '아이디와 비밀번호를 확인해 주세요.' :
      '연결 또는 계정 설정을 확인해 주세요.');
  }
  return res.status === 204 ? null : res.text().then(t => t ? JSON.parse(t) : null);
}
async function authenticate(id,password,join) {
  if (cloud) {
    const path = join ? '/signup' : '/token?grant_type=password';
    const result = await api('/auth/v1'+path,{email:id+'@students.example.org',password});
    if (!result.access_token) throw new Error('선생님께 계정 가입 설정을 확인해 달라고 해 주세요.');
    token = result;
  } else if (join) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await digest(password,salt);
    try { await operation('users','readwrite',s => s.add({salt,hash},id)); }
    catch(e) { if(e.name==='ConstraintError') throw new Error('이미 사용 중인 아이디예요.'); throw e; }
  } else {
    const record = await operation('users','readonly',s=>s.get(id));
    if (!record || await digest(password,record.salt)!==record.hash)
      throw new Error('아이디와 비밀번호를 확인해 주세요.');
  }
  student = id;
}
async function accessToken() {
  if (Date.now()/1000 > token.expires_at-60)
    token = await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:token.refresh_token});
  return token.access_token;
}
async function totals() {
  const counts = {};
  if (cloud) {
    const rows = await api('/rest/v1/rpc/my_sudoku_counts',{},await accessToken());
    for (const row of rows) counts[row.size] = Number(row.total);
  } else {
    const rows = await operation('wins','readonly',s=>s.index('student').getAll(student));
    for (const row of rows) counts[row.size] = (counts[row.size]||0)+1;
  }
  return counts;
}
async function recordWin(id,size) {
  if (cloud) await api('/rest/v1/rpc/finish_sudoku',{p_id:id,p_size:size},await accessToken());
  else await operation('wins','readwrite',s=>s.put({id,size,student}));
}
