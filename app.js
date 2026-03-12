'use strict';

// ── SQUADS ────────────────────────────────
const SQUADS = [
  {name:'RED',    age:'6-7 лет',   max:30, color:'#ef4444'},
  {name:'YELLOW', age:'7-8 лет',   max:30, color:'#eab308'},
  {name:'ORANGE', age:'8-9 лет',   max:30, color:'#f97316'},
  {name:'GREEN',  age:'6-9 лет',   max:30, color:'#22c55e'},
  {name:'BRONZE', age:'10-11 лет', max:30, color:'#b45309'},
  {name:'BROWN',  age:'14-15 лет', max:30, color:'#92400e'},
  {name:'PURPLE', age:'6-9 лет',   max:30, color:'#a855f7'},
  {name:'GOLD',   age:'12-13 лет', max:30, color:'#ca8a04'},
  {name:'CYAN',   age:'14-15 лет', max:30, color:'#0891b2'},
  {name:'KHAKI',  age:'6-9 лет',   max:30, color:'#65a30d'},
  {name:'WHITE',  age:'14-16 лет', max:30, color:'#94a3b8'},
  {name:'BLACK',  age:'14-16 лет', max:30, color:'#475569'},
  {name:'VIOLET', age:'13-14 лет', max:30, color:'#7c3aed'},
  {name:'GRAY',   age:'14-16 лет', max:30, color:'#6b7280'},
  {name:'LIME',   age:'15-16 лет', max:30, color:'#84cc16'},
  {name:'SILVER', age:'11-12 лет', max:30, color:'#64748b'},
];

// ── SHIFTS ────────────────────────────────
const SHIFTS = {
  '1':{name:'Terra',      emoji:'🌿', desc:'Режим выживания on. Джунгли, карты сокровищ и вайб Jumanji с драйвом Uncharted. Ищем артефакты и проходим квесты!'},
  '2':{name:'Arcana',     emoji:'🪄', desc:'Дуэли на палочках, турнир факультетов и квиддич. Фанатам Harry Potter, The Chronicles of Narnia и The Lord of the Rings рекомендовано!'},
  '3':{name:'Aiko',       emoji:'🗾', desc:'Рай для фанатов аниме. Прокачка скиллов, кланы и битвы в стиле Attack on Titan, Jujutsu Kaisen, Solo Leveling и эстетика миров Hayao Miyazaki.'},
  '4':{name:'Lumina',     emoji:'🎬', desc:'Камера, мотор! Снимаем свои блокбастеры и шагаем по красной дорожке за личным лагерным «Оскаром».'},
  '5':{name:'Nova',       emoji:'🦸', desc:'Marvel или DC? Решим в честном баттле. Собираем команду супергероев и спасаем мультивселенную в эпичной битве.'},
  '6':{name:'Mindora',    emoji:'🔎', desc:'Тем, кто любит загадки. Расследования в духе Stranger Things, секретные лаборатории и баттлы умов против ChatGPT.'},
  '7':{name:'Infinity',   emoji:'🌌', desc:'Герои Terra, маги Arcana, воины Aiko, звёзды Lumina, суперкоманды Nova и стратеги Mindora – всё в одной смене.'},
  '8':{name:'Homecoming', emoji:'🌍', desc:'Возвращение на Землю. Собираем лучшие моменты, устраиваем грандиозный бал и красиво закрываем сезон.'},
};

// ── RANDOM HELPERS ─────────────────────────
const MN = ['Алексей','Дмитрий','Иван','Сергей','Артём','Никита','Андрей','Егор','Владимир','Максим'];
const FN = ['Мария','Анна','Екатерина','Ольга','Юлия','Наталья','Алина','Дарья','Елена','Татьяна'];
const ML = ['Иванов','Петров','Сидоров','Козлов','Смирнов','Попов','Лебедев','Новиков','Волков','Морозов'];
const FL = ['Иванова','Петрова','Сидорова','Козлова','Смирнова','Попова','Лебедева','Новикова','Волкова','Морозова'];
const rnd = a => a[Math.floor(Math.random()*a.length)];
const rndPhone = () => {
  const ops=['90','91','93','94','95','97','98','99','33','71'];
  return `+998 ${rnd(ops)} ${~~(Math.random()*900+100)}-${~~(Math.random()*90+10)}-${~~(Math.random()*90+10)}`;
};

// ── COUNSELORS: generated once, editable ──
// Structure: COUNSELORS[squadName][shift] = [{name,phone,gender}, {name,phone,gender}]
let COUNSELORS = {};
function initCounselors() {
  SQUADS.forEach(sq => {
    COUNSELORS[sq.name] = {};
    for(let s=1;s<=8;s++) {
      COUNSELORS[sq.name][s] = [
        {name:`${rnd(ML)} ${rnd(MN)}`, phone:rndPhone(), gender:'М'},
        {name:`${rnd(FL)} ${rnd(FN)}`, phone:rndPhone(), gender:'Ж'},
      ];
    }
  });
}

// ── STATE ──────────────────────────────────
let children = [];
let activePage = 'dashboard';
let dbShift = '1';    // dashboard active shift
let regShift = '1';   // registration active shift
let editingId = null;
let qrChild = null;
let renamingKey = null; // {squad, shift, idx}
let currentPage = 1;
const PAGE_SIZE = 25;

// ── STORAGE ────────────────────────────────
function save() {
  try {
    localStorage.setItem('hs_children', JSON.stringify(children));
    localStorage.setItem('hs_counselors', JSON.stringify(COUNSELORS));
  } catch(e){}
}
function load() {
  try {
    const c = localStorage.getItem('hs_children');
    if(c) children = JSON.parse(c);
    const v = localStorage.getItem('hs_counselors');
    if(v) COUNSELORS = JSON.parse(v);
    else initCounselors();
  } catch(e){ children=[]; initCounselors(); }
}

// ── UTILS ──────────────────────────────────
function genId() { return Date.now().toString(36)+Math.random().toString(36).slice(2); }
function calcAge(bd) {
  if(!bd) return null;
  const b=new Date(bd),t=new Date();
  let a=t.getFullYear()-b.getFullYear();
  if(t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate())) a--;
  return a>=0?a:null;
}
function fmtDate(d) {
  if(!d) return '—';
  const p=d.split('-');
  return p.length===3?`${p[2]}.${p[1]}.${p[0]}`:d;
}
function squadColor(n) { return SQUADS.find(s=>s.name===n)?.color||'#94a3b8'; }

let toastTmr;
function toast(msg, type='info') {
  const el=document.getElementById('toast');
  el.textContent=msg; el.className=`toast ${type} show`;
  clearTimeout(toastTmr);
  toastTmr=setTimeout(()=>el.classList.remove('show'), 2800);
}

// ══════════════════════════════════════════
// SIDEBAR NAVIGATION
// ══════════════════════════════════════════
function switchPage(page) {
  activePage = page;
  document.querySelectorAll('.sidebar-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.page===page);
  });
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  if(page==='dashboard') { syncDbShift(dbShift); renderDashboard(); }
  if(page==='registration') renderRegistration();
}

document.querySelectorAll('.sidebar-btn').forEach(btn => {
  btn.addEventListener('click', () => switchPage(btn.dataset.page));
});

// Sidebar shift clicks → go to dashboard + select shift
document.getElementById('sidebar-shifts').addEventListener('click', e => {
  const btn = e.target.closest('.sidebar-shift');
  if(!btn) return;
  dbShift = btn.dataset.shift;
  // Also sync registration shift
  regShift = dbShift;
  syncDbShift(dbShift);
  switchPage('dashboard');
  renderDashboard();
  // Update registration shift selector too
  document.getElementById('f-shift').value = dbShift;
  syncRegTitle();
});

function syncDbShift(shift) {
  document.querySelectorAll('.sidebar-shift').forEach(b =>
    b.classList.toggle('active', b.dataset.shift===shift)
  );
}

// ── SIDEBAR SQUADS MINI ────────────────────
function renderSidebarSquads() {
  const el = document.getElementById('sidebar-squads');
  el.innerHTML = SQUADS.map(sq => {
    const cnt = children.filter(c=>c.squad===sq.name).length;
    return `<div class="sq-mini-row">
      <div class="sq-mini-dot" style="background:${sq.color}"></div>
      <div class="sq-mini-name">${sq.name}</div>
      <div class="sq-mini-count">${cnt}</div>
    </div>`;
  }).join('');
}

// ── SIDEBAR SHIFT COUNTS ───────────────────
function renderSidebarCounts() {
  for(let s=1;s<=8;s++) {
    const cnt = children.filter(c=>String(c.shift)===String(s)).length;
    const el = document.getElementById(`ss-count-${s}`);
    if(el) { el.textContent=cnt; el.className=`ss-count ${cnt===0?'zero':''}`; }
  }
}

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
function renderDashboard() {
  const sh = SHIFTS[dbShift];
  document.getElementById('hero-badge').textContent = `Смена ${dbShift}`;
  document.getElementById('hero-title').textContent = `${sh.emoji} ${sh.name}`;
  document.getElementById('hero-desc').textContent = sh.desc;

  const sc = children.filter(c=>String(c.shift)===String(dbShift));
  const boys = sc.filter(c=>c.gender==='М').length;
  const girls = sc.filter(c=>c.gender==='Ж').length;
  const sent = sc.filter(c=>c.status==='Отправлен').length;
  const activeSquads = new Set(sc.map(c=>c.squad).filter(Boolean));

  document.getElementById('db-total').textContent = sc.length;
  document.getElementById('db-gender').textContent = `${boys} мальч. · ${girls} дев.`;
  document.getElementById('db-squads-cnt').textContent = activeSquads.size;
  document.getElementById('db-counselors-cnt').textContent = activeSquads.size*2;
  document.getElementById('db-sent').textContent = sent;
  document.getElementById('db-sent-pct').textContent = sc.length?`${Math.round(sent/sc.length*100)}%`:'0%';

  renderDbSquads(sc, activeSquads);
  renderDbCounselors(activeSquads);
  renderDbChildren(sc);
}

function renderDbSquads(sc, activeSquads) {
  const el = document.getElementById('db-squad-rows');
  // Show ALL 16 squads always
  const show = SQUADS;
  el.innerHTML = show.map(sq=>{
    const cnt = sc.filter(c=>c.squad===sq.name).length;
    return `<div class="db-squad-row">
      <div class="db-sq-left">
        <div class="db-sq-dot" style="background:${sq.color}"></div>
        <div><div class="db-sq-name" style="color:${sq.color}">${sq.name}</div><div class="db-sq-age">${sq.age}</div></div>
      </div>
      <div class="db-sq-right">
        <div class="db-sq-count" style="color:${sq.color}">${cnt}</div>
        <div class="db-sq-max">из ${sq.max}</div>
      </div>
    </div>`;
  }).join('');
}

function renderDbCounselors(activeSquads) {
  const el = document.getElementById('db-counselor-rows');
  // Show ALL squads in counselors section
  const showSquads = SQUADS;
  if(!showSquads.length){ el.innerHTML='<div class="db-empty"><div class="ei">👨‍🏫</div><p>Нет вожатых</p></div>'; return; }

  el.innerHTML = showSquads.map(sq=>{
    const color = sq.color;
    const pair = COUNSELORS[sq.name]?.[dbShift]||[];
    const personHtml = (c,idx) => {
      if(!c) return '';
      const border = idx===0?color:'#94a3b8';
      return `<div class="db-voj-person" style="border-left-color:${border}">
        <button class="db-voj-edit" data-squad="${sq.name}" data-shift="${dbShift}" data-idx="${idx}" title="Изменить имя">✏️</button>
        <div class="db-voj-gender">${c.gender==='М'?'👨':'👩'}</div>
        <div class="db-voj-name" data-squad="${sq.name}" data-shift="${dbShift}" data-idx="${idx}">${c.name}</div>
        <div class="db-voj-phone">${c.phone}</div>
      </div>`;
    };
    return `<div class="db-voj-row">
      <div>
        <span class="db-voj-squad-label" style="background:${color}22;color:${color};border:1px solid ${color}44">${sq.name}</span>
      </div>
      <div class="db-voj-pair">
        ${personHtml(pair[0],0)}
        ${personHtml(pair[1],1)}
      </div>
    </div>`;
  }).join('');

  // Rename buttons
  el.querySelectorAll('.db-voj-edit').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      openRenameModal(btn.dataset.squad, btn.dataset.shift, parseInt(btn.dataset.idx));
    });
  });
}

function renderDbChildren(sc) {
  const el = document.getElementById('db-child-rows');
  if(!sc.length){ el.innerHTML='<div class="db-empty"><div class="ei">👶</div><p>Нет детей</p></div>'; return; }
  el.innerHTML = sc.slice(0,25).map(child=>{
    const name = [child.lastName,child.firstName].filter(Boolean).join(' ')||'—';
    const color = squadColor(child.squad);
    const ava = child.gender==='Ж'?'👧':'👦';
    const age = calcAge(child.birthdate);
    const sc2 = child.status==='Отправлен'?'badge-sent':'badge-unsent';
    return `<div class="db-child-row">
      <div class="db-child-ava">${ava}</div>
      <div class="db-child-info">
        <div class="db-child-name">${name}</div>
        <div class="db-child-meta" style="color:${color}"><strong>${child.squad||'—'}</strong>${age!==null?' · '+age+' лет':''}</div>
      </div>
      <div class="db-child-right">
        <span class="badge ${sc2}">${child.status==='Отправлен'?'✓':'—'}</span>
        <button class="db-qr-btn" onclick="openQRModal('${child.id}')" title="QR">📱</button>
      </div>
    </div>`;
  }).join('');
  if(sc.length>25) el.innerHTML+=`<div style="padding:10px 16px;text-align:center;font-size:12px;color:var(--text-3)">+ ещё ${sc.length-25}</div>`;
}

// Hero reg button
document.getElementById('hero-reg-btn').addEventListener('click', ()=>{
  regShift = dbShift;
  document.getElementById('f-shift').value = dbShift;
  syncRegTitle();
  switchPage('registration');
});

// ══════════════════════════════════════════
// RENAME COUNSELOR
// ══════════════════════════════════════════
function openRenameModal(squad, shift, idx) {
  renamingKey = {squad, shift: parseInt(shift), idx};
  const c = COUNSELORS[squad]?.[shift]?.[idx];
  if(!c) return;
  document.getElementById('rename-input').value = c.name;
  document.getElementById('rename-phone').value = c.phone;
  document.getElementById('modal-rename').classList.add('open');
  document.getElementById('rename-input').focus();
}
document.getElementById('rename-close').addEventListener('click',()=>document.getElementById('modal-rename').classList.remove('open'));
document.getElementById('rename-cancel').addEventListener('click',()=>document.getElementById('modal-rename').classList.remove('open'));
document.getElementById('modal-rename').addEventListener('click',e=>{
  if(e.target===document.getElementById('modal-rename')) document.getElementById('modal-rename').classList.remove('open');
});
document.getElementById('rename-save').addEventListener('click',()=>{
  if(!renamingKey) return;
  const {squad,shift,idx} = renamingKey;
  const name = document.getElementById('rename-input').value.trim();
  const phone = document.getElementById('rename-phone').value.trim();
  if(!name){ toast('Введите имя','error'); return; }
  if(!COUNSELORS[squad]) COUNSELORS[squad]={};
  if(!COUNSELORS[squad][shift]) COUNSELORS[squad][shift]=[];
  if(!COUNSELORS[squad][shift][idx]) COUNSELORS[squad][shift][idx]={gender:idx===0?'М':'Ж'};
  COUNSELORS[squad][shift][idx].name = name;
  if(phone) COUNSELORS[squad][shift][idx].phone = phone;
  save();
  document.getElementById('modal-rename').classList.remove('open');
  toast('Имя обновлено ✓','success');
  renderDashboard();
});

// ══════════════════════════════════════════
// REGISTRATION
// ══════════════════════════════════════════
function populateSquadSelects() {
  ['f-squad','ef-squad'].forEach(id=>{
    const el=document.getElementById(id); if(!el) return;
    el.innerHTML='';
    SQUADS.forEach(sq=>{ const o=document.createElement('option'); o.value=sq.name; o.textContent=sq.name; el.appendChild(o); });
  });
  const fsr=document.getElementById('filter-squad-right');
  if(fsr){ fsr.innerHTML='<option value="">Все отряды</option>'; SQUADS.forEach(sq=>{ const o=document.createElement('option'); o.value=sq.name; o.textContent=sq.name; fsr.appendChild(o); }); }
}

function syncRegTitle() {
  const sh = SHIFTS[regShift]||SHIFTS['1'];
  document.getElementById('table-title').textContent=`Смена ${regShift} · ${sh.name}`;
}

function getFiltered() {
  const search=document.getElementById('search-input').value.toLowerCase().trim();
  const squad=document.getElementById('filter-squad-right').value;
  const status=document.getElementById('filter-status-right').value;
  return children.filter(c=>{
    if(String(c.shift)!==String(regShift)) return false;
    if(search){ const n=`${c.lastName} ${c.firstName} ${c.middleName}`.toLowerCase(); if(!n.includes(search)&&!c.guardian?.toLowerCase().includes(search)) return false; }
    if(squad&&c.squad!==squad) return false;
    if(status&&c.status!==status) return false;
    return true;
  });
}

function renderTable() {
  const tbody=document.getElementById('children-tbody');
  const empty=document.getElementById('table-empty');
  const label=document.getElementById('table-count-label');
  const list=getFiltered();
  const total=list.length;
  const totalPages=Math.max(1,Math.ceil(total/PAGE_SIZE));
  if(currentPage>totalPages) currentPage=totalPages;
  const page=list.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);

  document.getElementById('btn-prev-page').disabled=currentPage<=1;
  document.getElementById('btn-next-page').disabled=currentPage>=totalPages;
  tbody.innerHTML='';

  if(!total){ empty.classList.add('show'); label.textContent='0 записей'; return; }
  empty.classList.remove('show');
  label.textContent=`${Math.min(PAGE_SIZE,page.length)} из ${total} записей`;

  page.forEach((child,i)=>{
    const idx=(currentPage-1)*PAGE_SIZE+i+1;
    const age=calcAge(child.birthdate);
    const color=squadColor(child.squad);
    const name=[child.lastName,child.firstName,child.middleName].filter(Boolean).join(' ')||'—';
    const sc=child.status==='Отправлен'?'badge-sent':'badge-unsent';
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td class="td-num">${idx}</td>
      <td><div class="squad-cell"><div class="squad-dot" style="background:${color}"></div>${child.squad||'—'}</div></td>
      <td class="child-name">${name}</td>
      <td style="text-align:center;font-size:17px">${child.gender==='Ж'?'👧':'👦'}</td>
      <td>${age!==null?age+' лет':'—'}</td>
      <td>${fmtDate(child.birthdate)}</td>
      <td>${child.contract||'—'}</td>
      <td><div class="contact-name">${child.guardian||'—'}</div><div class="contact-phone">${child.phone||''}</div></td>
      <td><span class="badge ${sc}">${child.status||'Не отправлен'}</span></td>
      <td><button class="qr-btn" data-qr="${child.id}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M17 20h3M20 17v3"/></svg>
      </button></td>
      <td><div class="row-actions">
        <button class="act-btn act-edit" data-edit="${child.id}">✏️</button>
        <button class="act-btn act-del" data-del="${child.id}">🗑️</button>
      </div></td>`;
    tbody.appendChild(tr);
  });
}

function renderRegistration() { syncRegTitle(); renderTable(); }

document.getElementById('children-tbody').addEventListener('click', e=>{
  const q=e.target.closest('[data-qr]');
  const ed=e.target.closest('[data-edit]');
  const dl=e.target.closest('[data-del]');
  if(q) openQRModal(q.dataset.qr);
  if(ed) openEditModal(ed.dataset.edit);
  if(dl){
    const c=children.find(x=>x.id===dl.dataset.del);
    if(c&&confirm(`Удалить ${[c.lastName,c.firstName].join(' ')}?`)){
      children=children.filter(x=>x.id!==dl.dataset.del);
      save(); renderAll(); toast('Удалено','error');
    }
  }
});

['search-input','filter-squad-right','filter-status-right'].forEach(id=>{
  document.getElementById(id)?.addEventListener('input',()=>{currentPage=1;renderTable();});
  document.getElementById(id)?.addEventListener('change',()=>{currentPage=1;renderTable();});
});
document.getElementById('btn-prev-page').addEventListener('click',()=>{if(currentPage>1){currentPage--;renderTable();}});
document.getElementById('btn-next-page').addEventListener('click',()=>{currentPage++;renderTable();});

// Shift selector in form
document.getElementById('f-shift').addEventListener('change',e=>{
  regShift=e.target.value; currentPage=1; syncRegTitle(); renderTable();
});

// ADD CHILD
document.getElementById('btn-add-child').addEventListener('click',()=>{
  const last=document.getElementById('f-last').value.trim();
  const first=document.getElementById('f-first').value.trim();
  if(!first&&!last){ toast('Введите ФИО','error'); return; }
  const squad=document.getElementById('f-squad').value;
  if(!squad){ toast('Выберите отряд','error'); return; }
  const child={
    id:genId(), shift:document.getElementById('f-shift').value, squad,
    gender:document.getElementById('f-gender').value,
    lastName:last, firstName:first,
    middleName:document.getElementById('f-middle').value.trim(),
    birthdate:document.getElementById('f-birthdate').value,
    contract:document.getElementById('f-contract').value.trim(),
    clientType:document.getElementById('f-client-type').value,
    guardian:document.getElementById('f-guardian').value.trim(),
    phone:document.getElementById('f-phone').value.trim(),
    status:'Не отправлен',
  };
  children.push(child);
  save(); renderAll();
  toast(`${[last,first].filter(Boolean).join(' ')} добавлен ✓`,'success');
  ['f-last','f-first','f-middle','f-birthdate','f-contract','f-guardian','f-phone'].forEach(id=>document.getElementById(id).value='');
});

// ══════════════════════════════════════════
// QR MODAL
// ══════════════════════════════════════════
function generateQR(text) {
  const img=document.createElement('img');
  img.crossOrigin='anonymous';
  img.src=`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}&bgcolor=ffffff&color=111827&qzone=1`;
  img.width=200; img.height=200; img.style.borderRadius='8px'; img.alt='QR';
  img.onerror=()=>{
    const d=document.createElement('div');
    d.style.cssText='width:200px;height:200px;background:#f3f4f6;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#6b7280;text-align:center;padding:20px';
    d.textContent='QR недоступен. Нужен интернет.';
    img.replaceWith(d);
  };
  return img;
}

function openQRModal(id) {
  qrChild=children.find(c=>c.id===id); if(!qrChild) return;
  const name=[qrChild.lastName,qrChild.firstName,qrChild.middleName].filter(Boolean).join(' ');
  document.getElementById('qr-name').textContent=name;
  const sh=SHIFTS[qrChild.shift]||{emoji:'',name:''};
  document.getElementById('qr-meta').textContent=`${qrChild.squad||'—'} · ${sh.emoji} ${sh.name} (Смена ${qrChild.shift||'—'})`;
  const disp=document.getElementById('qr-display');
  disp.innerHTML='';
  disp.appendChild(generateQR(`${name}|${qrChild.squad}|${qrChild.shift}|${qrChild.id}`));
  document.getElementById('modal-qr').classList.add('open');
}
window.openQRModal=openQRModal;

document.getElementById('qr-close').addEventListener('click',()=>document.getElementById('modal-qr').classList.remove('open'));
document.getElementById('modal-qr').addEventListener('click',e=>{if(e.target===document.getElementById('modal-qr'))document.getElementById('modal-qr').classList.remove('open');});

document.getElementById('btn-dl-qr').addEventListener('click',()=>{
  // Mark as Отправлен immediately on click
  if(qrChild&&qrChild.status!=='Отправлен'){
    qrChild.status='Отправлен';
    save(); renderAll();
  }

  const img=document.getElementById('qr-display').querySelector('img');
  if(!img){ toast('Отправлен ✓','success'); return; }

  // Try canvas download (needs CORS)
  const canvas=document.createElement('canvas');
  canvas.width=200; canvas.height=200;
  try {
    canvas.getContext('2d').drawImage(img,0,0,200,200);
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png');
    a.download=`QR_${[qrChild?.lastName,qrChild?.firstName].filter(Boolean).join('_')}.png`;
    a.click();
    toast('QR скачан · Статус: Отправлен ✓','success');
  } catch(e){
    // CORS blocked — open in new tab for manual save
    window.open(img.src,'_blank');
    toast('QR yangi tabda · Статус: Отправлен ✓','success');
  }
});

// ══════════════════════════════════════════
// EDIT MODAL
// ══════════════════════════════════════════
function openEditModal(id) {
  const c=children.find(x=>x.id===id); if(!c) return;
  editingId=id;
  document.getElementById('ef-shift').value=c.shift||'1';
  document.getElementById('ef-squad').value=c.squad||'';
  document.getElementById('ef-last').value=c.lastName||'';
  document.getElementById('ef-first').value=c.firstName||'';
  document.getElementById('ef-middle').value=c.middleName||'';
  document.getElementById('ef-gender').value=c.gender||'М';
  document.getElementById('ef-birthdate').value=c.birthdate||'';
  document.getElementById('ef-contract').value=c.contract||'';
  document.getElementById('ef-type').value=c.clientType||'Физическое';
  document.getElementById('ef-status').value=c.status||'Не отправлен';
  document.getElementById('ef-guardian').value=c.guardian||'';
  document.getElementById('ef-phone').value=c.phone||'';
  document.getElementById('modal-edit').classList.add('open');
}
const closeEdit=()=>{document.getElementById('modal-edit').classList.remove('open');editingId=null;};
document.getElementById('edit-close').addEventListener('click',closeEdit);
document.getElementById('edit-cancel').addEventListener('click',closeEdit);
document.getElementById('modal-edit').addEventListener('click',e=>{if(e.target===document.getElementById('modal-edit'))closeEdit();});
document.getElementById('edit-save').addEventListener('click',()=>{
  const idx=children.findIndex(c=>c.id===editingId); if(idx===-1) return;
  Object.assign(children[idx],{
    shift:document.getElementById('ef-shift').value,
    squad:document.getElementById('ef-squad').value,
    lastName:document.getElementById('ef-last').value.trim(),
    firstName:document.getElementById('ef-first').value.trim(),
    middleName:document.getElementById('ef-middle').value.trim(),
    gender:document.getElementById('ef-gender').value,
    birthdate:document.getElementById('ef-birthdate').value,
    contract:document.getElementById('ef-contract').value.trim(),
    clientType:document.getElementById('ef-type').value,
    status:document.getElementById('ef-status').value,
    guardian:document.getElementById('ef-guardian').value.trim(),
    phone:document.getElementById('ef-phone').value.trim(),
  });
  save(); renderAll(); closeEdit(); toast('Сохранено ✓','success');
});

// EXPORT
document.getElementById('btn-export-excel').addEventListener('click',()=>{
  const h=['Смена','Отряд','Фамилия','Имя','Отчество','Пол','Возраст','Дата рождения','Договор №','Тип','Контактное лицо','Телефон','Статус'];
  const rows=children.map(c=>[c.shift,c.squad,c.lastName,c.firstName,c.middleName,c.gender,calcAge(c.birthdate)??'',c.birthdate,c.contract,c.clientType,c.guardian,c.phone,c.status].map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`));
  const csv=[h.join(','),...rows.map(r=>r.join(','))].join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='HappySummer.csv'; a.click();
  toast('CSV скачан','success');
});
document.getElementById('btn-scan-qr').addEventListener('click',()=>toast('Используйте камеру для сканирования QR','info'));

// ══════════════════════════════════════════
// RENDER ALL
// ══════════════════════════════════════════
function renderAll() {
  renderSidebarCounts();
  renderSidebarSquads();
  if(activePage==='dashboard') renderDashboard();
  if(activePage==='registration') renderRegistration();
}

// ── DEMO DATA ──────────────────────────────
function addDemoData() {
  const items=[
    ['Иванов','Иван','М','2016-05-15','1','RED'],
    ['Петрова','Анна','Ж','2015-08-22','1','SILVER'],
    ['Сидоров','Максим','М','2014-01-10','1','RED'],
    ['Кузнецова','Ольга','Ж','2017-11-05','2','SILVER'],
    ['Смирнов','Алексей','М','2016-03-30','2','RED'],
    ['Васильева','Мария','Ж','2015-06-12','3','SILVER'],
  ];
  items.forEach(([ln,fn,g,bd,sh,sq])=>{
    children.push({
      id:genId(), shift:sh, squad:sq, gender:g,
      lastName:ln, firstName:fn, middleName:'',
      birthdate:bd, contract:`${~~(Math.random()*9000+1000)}/25`,
      clientType:'Физическое',
      guardian:`Родитель ${ln}`,
      phone:rndPhone(),
      status:Math.random()>.5?'Отправлен':'Не отправлен',
    });
  });
  save();
}

// ── INIT ───────────────────────────────────
load();
if(!COUNSELORS||!Object.keys(COUNSELORS).length) initCounselors();
if(!children.length) addDemoData();
populateSquadSelects();
document.getElementById('f-shift').value='1';
syncRegTitle();
renderAll();
switchPage('dashboard');