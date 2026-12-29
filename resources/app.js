(function(){
'use strict';

/* =========================================================
   Atom: notas no estilo Discord, guardadas no computador
   ========================================================= */

const NATIVE = typeof window.NL_OS !== 'undefined' && typeof window.Neutralino !== 'undefined';
const IS_CAP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const $ = id => document.getElementById(id);
const h = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pad = n => String(n).padStart(2, '0');
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIAG = NATIVE && (window.NL_ARGS || []).includes('--diag');
const diag = (...a) => { if (DIAG) try { Neutralino.debug.log(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); } catch(e){} };
if (DIAG) { addEventListener('error', e => diag('ERR', e.message, e.filename, e.lineno)); addEventListener('unhandledrejection', e => diag('REJ', String(e.reason && (e.reason.message || e.reason.code) || e.reason))); }

const COLORS = ['', '#e8694c', '#e0a43a', '#4fae6a', '#4a8fd8', '#9a6ee0', '#d65c9a', '#3fb0b0', '#949ba4'];
const TCOLORS = [
  ['vermelho', '#cc3d33', '#ff7b6b'], ['laranja', '#c9661a', '#ffa15c'], ['amarelo', '#a87a00', '#f2c94c'],
  ['verde', '#2b8a4b', '#6fd08c'], ['azul', '#2c68bf', '#7cb2ff'], ['roxo', '#7a48c0', '#bc96ff'], ['rosa', '#bf3f7c', '#ff8dc2']
];
const TC_NAMES = TCOLORS.map(c => c[0]);
(function injectTextColors(){
  const light = TCOLORS.map(c => '.tc-' + c[0] + '{color:' + c[1] + '}').join('');
  const darkFor = pre => TCOLORS.map(c => pre + ' .tc-' + c[0] + '{color:' + c[2] + '}').join('');
  const st = document.createElement('style');
  st.textContent = light + darkFor(':root[data-theme="dark"]') +
    '@media (prefers-color-scheme: dark){' + darkFor(':root:not([data-theme="light"])') + '}';
  document.head.appendChild(st);
})();

const I = {
  download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3-1-7Z"/></svg>',
  palette:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.4-1.2.4-2.4 1.7-2.4H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>',
  move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M14 7l5 5-5 5"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  rename:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></svg>',
  image:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/></svg>'
};
function avatarHTML(){
  if (state && state.avatar && IMG.has(state.avatar)) return '<img class="av" src="' + IMG.get(state.avatar) + '" alt="">';
  const n = (settings.name || 'Eu').trim();
  return '<span class="avdef">' + esc((n[0] || 'E').toUpperCase()) + '</span>';
}

/* ---------------- Markdown estilo Discord ---------------- */
function inline(raw){
  const store = [];
  const keep = html => { store.push(html); return '\u0001' + (store.length - 1) + '\u0001'; };
  let t = esc(raw);
  t = t.replace(/`([^`\n]+)`/g, (m, c) => keep('<code>' + c + '</code>'));
  t = t.replace(/\[([^\]]+)\]\(pdf:(arq_[\w.-]+#[\w.-]*)\)/g, (m, txt, ref) => keep('<span class="pdfref" role="link" tabindex="0" data-ref="' + ref + '" title="Abrir o PDF neste ponto">' + txt + '</span>'));
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, txt, url) => keep('<a href="' + url + '" rel="noopener">' + txt + '</a>'));
  t = t.replace(/https?:\/\/[^\s<\u0001]+/g, m => {
    const trail = (m.match(/[.,;:!?)]+$/) || [''])[0];
    const url = m.slice(0, m.length - trail.length);
    return keep('<a href="' + url + '" rel="noopener">' + url + '</a>') + trail;
  });
  t = t.replace(new RegExp('\\{(' + TC_NAMES.join('|') + ')\\}(.+?)\\{\\/\\}', 'g'), '<span class="tc tc-$1">$2</span>');
  t = t.replace(/\|\|(.+?)\|\|/g, '<span class="spoiler"><span>$1</span></span>');
  t = t.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/__(.+?)__/g, '<u>$1</u>');
  t = t.replace(/\*(?!\s)([^*\n]+?)\*/g, '<em>$1</em>');
  t = t.replace(/(^|[^\w])_(?!\s)([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');
  t = t.replace(/~~(.+?)~~/g, '<s>$1</s>');
  t = t.replace(/==(.+?)==/g, '<mark>$1</mark>');
  return t.replace(/\u0001(\d+)\u0001/g, (m, i) => store[+i]);
}
const tblRow = r => r.trim().replace(/^\|/, '').replace(/(^|[^\\])\|$/, '$1').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
const tblAlign = c => /^:-+:$/.test(c) ? 'center' : /-:$/.test(c) ? 'right' : '';
function md(src){
  const L = String(src).replace(/\r/g, '').split('\n');
  const out = [];
  const isFence = l => /^```/.test(l.trim());
  const isHead = l => /^#{1,3} \S/.test(l);
  const isSub = l => /^-# \S/.test(l);
  const isHr = l => /^\s*(-{3,}|\*{3,})\s*$/.test(l);
  const isQuote = l => /^>( |$)/.test(l);
  const isCheck = l => /^\s*[-*] \[( |x|X)\] /.test(l);
  const isList = l => /^\s*[-*•] /.test(l) && !isCheck(l);
  const isOl = l => /^\s*\d+[.)] /.test(l);
  const isSep = l => l.includes('|') && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
  const isTable = n => n + 1 < L.length && /\|/.test(L[n]) && isSep(L[n + 1]);
  const isBlock = (l, n) => isFence(l) || isHead(l) || isSub(l) || isHr(l) || isQuote(l) || isCheck(l) || isList(l) || isOl(l) || (n !== undefined && isTable(n));
  let i = 0, m;
  while (i < L.length){
    const l = L[i];
    if (isFence(l)){
      const buf = []; i++;
      while (i < L.length && !isFence(L[i])) { buf.push(L[i]); i++; }
      i++;
      out.push('<pre><button class="copycode" title="Copiar o bloco">Copiar</button><code>' + esc(buf.join('\n')) + '</code></pre>');
      continue;
    }
    if (isTable(i)){
      const row = tblRow, from = i, head = row(l), al = row(L[i + 1]).map(tblAlign);
      const td = (tag, c, k) => '<' + tag + (al[k] ? ' style="text-align:' + al[k] + '"' : '') + '>' + inline(c) + '</' + tag + '>';
      let html = '<div class="tblwrap"><table><thead><tr>' + head.map((c, k) => td('th', c, k)).join('') + '</tr></thead><tbody>';
      i += 2;
      while (i < L.length && L[i].trim() && /\|/.test(L[i]) && !isFence(L[i])){
        const r = row(L[i]); html += '<tr>' + head.map((x, k) => td('td', r[k] || '', k)).join('') + '</tr>'; i++;
      }
      out.push('<div class="tbl"><button class="tbledit" data-from="' + from + '" data-to="' + i + '" title="Editar tabela" aria-label="Editar tabela">' + I.edit + '</button>' + html + '</tbody></table></div></div>'); continue;
    }
    if ((m = l.match(/^(#{1,3}) (.+)/))){ const n = m[1].length; out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); i++; continue; }
    if ((m = l.match(/^-# (.+)/))){ out.push('<p class="sub">' + inline(m[1]) + '</p>'); i++; continue; }
    if (isHr(l)){ out.push('<hr>'); i++; continue; }
    if (isQuote(l)){
      const buf = [];
      while (i < L.length && isQuote(L[i])) { buf.push(inline(L[i].replace(/^> ?/, ''))); i++; }
      out.push('<blockquote>' + buf.join('<br>') + '</blockquote>'); continue;
    }
    if (isCheck(l)){
      const buf = [];
      while (i < L.length && isCheck(L[i])){
        const mm = L[i].match(/^\s*[-*] \[( |x|X)\] (.*)/);
        const on = mm[1] !== ' ';
        buf.push('<li class="' + (on ? 'done' : '') + '"><label><input type="checkbox" data-line="' + i + '"' + (on ? ' checked' : '') + '><span>' + inline(mm[2]) + '</span></label></li>');
        i++;
      }
      out.push('<ul class="checks">' + buf.join('') + '</ul>'); continue;
    }
    if (isList(l)){
      const buf = [];
      while (i < L.length && isList(L[i])) { buf.push('<li>' + inline(L[i].replace(/^\s*[-*•] /, '')) + '</li>'); i++; }
      out.push('<ul>' + buf.join('') + '</ul>'); continue;
    }
    if (isOl(l)){
      const buf = [];
      while (i < L.length && isOl(L[i])) { buf.push('<li>' + inline(L[i].replace(/^\s*\d+[.)] /, '')) + '</li>'); i++; }
      out.push('<ol>' + buf.join('') + '</ol>'); continue;
    }
    if (!l.trim()){ out.push('<div class="gap"></div>'); i++; continue; }
    const buf = [inline(l)]; i++;
    while (i < L.length && L[i].trim() && !isBlock(L[i], i)) { buf.push(inline(L[i])); i++; }
    out.push('<p>' + buf.join('<br>') + '</p>');
  }
  return out.join('');
}

/* ---------------- Estado ---------------- */
let state = null;
const IMG = new Map();            // id da imagem -> url para mostrar
const pending = {}, drafts = {};  // por tema: imagens ainda não enviadas, rascunho
let searchTerm = '';

function seed(){
  const now = Date.now();
  return {
    version: 3, title: 'Atom', active: 'tema-importante',
    categories: [{ id: 'cat-pessoal', name: 'Pessoal' }, { id: 'cat-trabalho', name: 'Trabalho' }],
    columns: [
      { id: 'tema-importante', name: 'importante', color: COLORS[1], cat: 'cat-pessoal', cards: [
        { id: 'exemplo1', created: now - 60000, text: '# Bem-vindo ao Atom ⚛️\nEscreva na caixa lá embaixo e aperte **Enter**. Cada nota fica guardada aqui, como uma mensagem.\n-# Shift + Enter pula linha, igual ao Discord' },
        { id: 'exemplo2', created: now - 50000, color: COLORS[2], text: 'Selecione um trecho enquanto escreve para aparecer a barrinha: **negrito**, *itálico*, {verde}cores{/}, ==marca-texto== e ||spoiler||.' },
        { id: 'exemplo3', created: now - 40000, text: 'Passe o mouse numa nota para **fixar**, mudar a cor, mover para outro tema, editar ou apagar. Clique com o botão direito para ver tudo.\nTambém dá para arrastar a nota pelo átomo até um tema da esquerda.' }
      ]},
      { id: 'tema-tarefas', name: 'tarefas', color: COLORS[3], cat: 'cat-trabalho', cards: [
        { id: 'exemplo4', created: now - 30000, text: '## Esta semana\n- [x] Instalar o Atom\n- [ ] Criar os meus temas\n- [ ] Colar uma imagem com Ctrl + V' }
      ]},
      { id: 'tema-links', name: 'links', color: COLORS[4], cat: 'cat-pessoal', cards: [
        { id: 'exemplo5', created: now - 20000, text: '[Google Acadêmico](https://scholar.google.com)\nLinks abrem no seu navegador.' }
      ]}
    ]
  };
}
function normalize(s){
  if (!s || !Array.isArray(s.columns)) s = seed();
  s.version = 3;
  s.title = s.title || 'Atom';
  if (!Array.isArray(s.categories)){
    // primeira vez com categorias: cria Pessoal e Trabalho e põe os temas em Pessoal
    s.categories = [{ id: 'cat-pessoal', name: 'Pessoal' }, { id: 'cat-trabalho', name: 'Trabalho' }];
    s.columns.forEach(c => { if (c.cat === undefined) c.cat = 'cat-pessoal'; });
  }
  s.categories = s.categories.filter(Boolean).map(c => ({ id: c.id || uid(), name: (c.name || 'Categoria').trim() || 'Categoria', collapsed: !!c.collapsed }));
  const catIds = new Set(s.categories.map(c => c.id));
  s.columns = s.columns.map(c => ({
    id: c.id || uid(), name: (c.name || 'tema').trim() || 'tema', color: c.color || '', cat: catIds.has(c.cat) ? c.cat : null,
    cards: (c.cards || []).map(k => ({ ...k, id: k.id || uid(), text: k.text || '', images: Array.isArray(k.images) ? k.images : [] }))
  }));
  if (!s.columns.length) s.columns.push({ id: uid(), name: 'geral', color: COLORS[1], cards: [] });
  if (!s.columns.some(c => c.id === s.active)) s.active = s.columns[0].id;
  s.avatar = typeof s.avatar === 'string' ? s.avatar : '';
  s.tasks = (Array.isArray(s.tasks) ? s.tasks : []).filter(t => t && typeof t.text === 'string').map(t => ({ id: t.id || uid(), text: t.text, done: !!t.done, due: /^\d{4}-\d\d-\d\d$/.test(t.due || '') ? t.due : '', created: t.created || Date.now(), doneAt: t.doneAt || 0, open: t.open !== false,
    subs: (Array.isArray(t.subs) ? t.subs : []).filter(x => x && typeof x.text === 'string').map(x => ({ id: x.id || uid(), text: x.text, done: !!x.done })) }));
  if (s.view !== 'tasks') s.view = '';
  return s;
}
const activeCol = () => state.columns.find(c => c.id === state.active) || state.columns[0];
const findCol = id => state.columns.find(c => c.id === id);
function findCard(id){
  for (const col of state.columns){
    const idx = col.cards.findIndex(c => c.id === id);
    if (idx > -1) return { col, card: col.cards[idx], idx };
  }
  return null;
}
const snapshot = () => JSON.stringify(state);
function insertByTime(col, card){
  const t = card.created || 0;
  let i = col.cards.length;
  while (i > 0 && (col.cards[i - 1].created || 0) > t) i--;
  col.cards.splice(i, 0, card);
}
function usedImages(){
  const s = new Set();
  state.columns.forEach(c => c.cards.forEach(k => (k.images || []).forEach(id => s.add(id))));
  if (state.avatar) s.add(state.avatar);
  Object.values(pending).forEach(list => (list || []).forEach(id => s.add(id)));
  return s;
}

/* ---------------- Armazenamento ---------------- */
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/bmp': 'bmp' };
const MIME = Object.fromEntries(Object.entries(EXT).map(([k, v]) => [v, k]));
const mimeOf = dataURL => (String(dataURL).match(/^data:([^;,]+)/) || [])[1] || 'image/png';
const extOf = id => (String(id).match(/\.([a-z0-9]+)$/i) || [])[1];
// Anexos que não são imagem (PDF, Word, planilhas...): ficam junto das imagens, com id arq_*
const isFile = id => /^arq_/.test(id);
const FILE_MAX = 25 * 1024 * 1024;
const FMIME = { pdf:'application/pdf', doc:'application/msword', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt:'application/vnd.ms-powerpoint',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation', odt:'application/vnd.oasis.opendocument.text',
  ods:'application/vnd.oasis.opendocument.spreadsheet', odp:'application/vnd.oasis.opendocument.presentation', rtf:'application/rtf',
  txt:'text/plain', csv:'text/csv', md:'text/markdown', json:'application/json', xml:'application/xml', html:'text/html',
  zip:'application/zip', rar:'application/vnd.rar', '7z':'application/x-7z-compressed', mp3:'audio/mpeg', wav:'audio/wav', m4a:'audio/mp4',
  mp4:'video/mp4', mov:'video/quicktime', stl:'model/stl', step:'application/step', stp:'application/step', '3mf':'model/3mf', dwg:'image/vnd.dwg', dxf:'image/vnd.dxf' };
const mimeOfId = id => isFile(id) ? (FMIME[(extOf(id) || '').toLowerCase()] || 'application/octet-stream') : (MIME[extOf(id)] || 'image/png');
const FMETA = {};   // id -> { n: nome original, s: tamanho }
const fileInfo = (id, card) => (card && card.files && card.files[id]) || FMETA[id] || { n: 'arquivo.' + (extOf(id) || 'bin'), s: 0 };
const fmtSize = b => !b ? '' : b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB';
const safeName = n => String(n || 'arquivo').replace(/[<>:"/\\|?*%^\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(-120) || 'arquivo';
function fileKind(id){
  const e = (extOf(id) || '').toLowerCase();
  if (e === 'pdf') return ['PDF', '#e5534b'];
  if (/^(doc|docx|odt|rtf)$/.test(e)) return ['DOC', '#4f8fea'];
  if (/^(xls|xlsx|ods|csv)$/.test(e)) return ['XLS', '#3fb950'];
  if (/^(ppt|pptx|odp)$/.test(e)) return ['PPT', '#e8893a'];
  if (/^(zip|rar|7z)$/.test(e)) return ['ZIP', '#a371f7'];
  if (/^(mp3|wav|m4a)$/.test(e)) return ['SOM', '#d2a8ff'];
  if (/^(mp4|mov)$/.test(e)) return ['VID', '#f778ba'];
  return [(e || 'ARQ').toUpperCase().slice(0, 4), '#8b949e'];
}
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

const settings = {};
let saveTimer = null, savePending = false;

const NativeStore = {
  base: '', dataDir: '', lastMtime: 0,
  fs: () => Neutralino.filesystem,
  async mkdirp(p){
    const parts = p.split('/'); let cur = p.startsWith('/') ? '' : null;
    for (const part of parts){
      if (part === '') continue;
      cur = cur === null ? part : cur + '/' + part;
      if (/^[A-Za-z]:$/.test(cur)) continue;
      try { await this.fs().getStats(cur); } catch(e){ try { await this.fs().createDirectory(cur); } catch(e2){ diag('mkdir fail', cur, e2 && (e2.code || e2.message)); } }
    }
  },
  oldBase: '',
  async findBase(){
    const root = (await Neutralino.os.getPath('data')).replace(/\\/g, '/').replace(/\/$/, '');
    this.base = root + '/Atom'; this.oldBase = root + '/Caderno';
    // Mudou de nome (Caderno -> Atom): leva as notas para a pasta nova
    if (!(await this.exists(this.base)) && await this.exists(this.oldBase)){
      try { await this.fs().move(this.oldBase, this.base); }
      catch(e){ this.base = this.oldBase; }
    }
  },
  async exists(p){ try { await this.fs().getStats(p); return true; } catch(e){ return false; } },
  async readJSON(p){ try { return JSON.parse(await this.fs().readFile(p)); } catch(e){ return null; } },
  async init(){
    if (!this.base) await this.findBase();
    await this.mkdirp(this.base);
    Object.assign(settings, (await this.readJSON(this.base + '/config.json')) || {});
    // pasta antiga (nome Caderno) dentro do caminho salvo: ajusta para a nova
    if (settings.dataDir && this.oldBase && settings.dataDir.startsWith(this.oldBase + '/')) { settings.dataDir = this.base + settings.dataDir.slice(this.oldBase.length); await this.writeSettings(); }
    this.dataDir = settings.dataDir || this.base + '/notas';
    return this.openDir(this.dataDir);
  },
  async openDir(dir){
    this.dataDir = dir;
    await this.mkdirp(dir + '/imagens'); await this.mkdirp(dir + '/backups');
    let s = await this.readJSON(dir + '/caderno.json');
    if (!s) s = await this.readJSON(dir + '/caderno.json.tmp');
    try { this.lastMtime = (await this.fs().getStats(dir + '/caderno.json')).modifiedAt; } catch(e){ this.lastMtime = 0; }
    state = normalize(s);
    await this.loadImages();
    this.dailyBackup();
    return !!s;
  },
  async loadImages(){
    IMG.forEach(url => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); });
    IMG.clear();
    for (const id of usedImages()){
      try {
        const buf = await this.fs().readBinaryFile(this.dataDir + '/imagens/' + id);
        if (isFile(id) && !FMETA[id]) FMETA[id] = { s: buf.byteLength };
        IMG.set(id, URL.createObjectURL(new Blob([buf], { type: mimeOfId(id) })));
      } catch(e){}
    }
  },
  async writeState(){
    const f = this.dataDir + '/caderno.json';
    await this.fs().writeFile(f + '.tmp', JSON.stringify(state));
    try { await this.fs().remove(f); } catch(e){}
    await this.fs().move(f + '.tmp', f);
    try { this.lastMtime = (await this.fs().getStats(f)).modifiedAt; } catch(e){}
  },
  async writeSettings(){ try { await this.fs().writeFile(this.base + '/config.json', JSON.stringify(settings, null, 2)); } catch(e){} },
  async addImage(dataURL){
    const mime = mimeOf(dataURL), id = 'img_' + uid() + '.' + (EXT[mime] || 'png');
    const buf = await (await fetch(dataURL)).arrayBuffer();
    await this.fs().writeBinaryFile(this.dataDir + '/imagens/' + id, buf);
    IMG.set(id, URL.createObjectURL(new Blob([buf], { type: mime })));
    return id;
  },
  async putImage(id, buf){
    await this.fs().writeBinaryFile(this.dataDir + '/imagens/' + id, buf);
    IMG.set(id, URL.createObjectURL(new Blob([buf], { type: mimeOfId(id) })));
  },
  async readLocal(name){ try { return await this.fs().readFile(this.base + '/' + name); } catch(e){ return null; } },
  async writeLocal(name, txt){ try { await this.fs().writeFile(this.base + '/' + name, txt); } catch(e){} },
  async dailyBackup(){
    try {
      const d = new Date(), name = 'caderno-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.json';
      const dir = this.dataDir + '/backups', main = this.dataDir + '/caderno.json';
      if (!(await this.exists(main)) || await this.exists(dir + '/' + name)) return;
      await this.fs().copy(main, dir + '/' + name);
      const list = (await this.fs().readDirectory(dir)).map(e => e.entry).filter(n => /^caderno-\d{4}-\d\d-\d\d\.json$/.test(n)).sort();
      for (const old of list.slice(0, Math.max(0, list.length - 30))) await this.fs().remove(dir + '/' + old);
    } catch(e){}
  },
  async gc(){
    try {
      const used = usedImages();
      const files = (await this.fs().readDirectory(this.dataDir + '/imagens')).map(e => e.entry);
      for (const f of files) if (/^(img|arq)_/.test(f) && !used.has(f)) await this.fs().remove(this.dataDir + '/imagens/' + f);
    } catch(e){}
  },
  async externalChange(){
    try { const st = await this.fs().getStats(this.dataDir + '/caderno.json'); return st.modifiedAt > this.lastMtime + 500; } catch(e){ return false; }
  }
};

const WebStore = {
  db: null,
  ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } },
  async init(){
    Object.assign(settings, JSON.parse(this.ls('caderno.settings') || '{}'));
    let s = null;
    try { s = JSON.parse(this.ls('caderno.v3')); } catch(e){}
    if (!s) { try { s = JSON.parse(this.ls('caderno.v1')); } catch(e){} }
    state = normalize(s);
    this.db = await new Promise(res => {
      try { const r = indexedDB.open('caderno-imagens', 1); r.onupgradeneeded = () => r.result.createObjectStore('imgs'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }
      catch(e){ res(null); }
    });
    if (this.db) await new Promise(res => {
      try {
        const rq = this.db.transaction('imgs').objectStore('imgs').openCursor();
        rq.onsuccess = () => { const c = rq.result; if (c){ IMG.set(c.key, c.value); c.continue(); } else res(); };
        rq.onerror = () => res();
      } catch(e){ res(); }
    });
    return !!s;
  },
  async writeState(){ this.ls('caderno.v3', JSON.stringify(state)); },
  async writeSettings(){ this.ls('caderno.settings', JSON.stringify(settings)); },
  async addImage(dataURL){
    const id = 'img_' + uid() + '.' + (EXT[mimeOf(dataURL)] || 'png');
    IMG.set(id, dataURL);
    try { this.db && this.db.transaction('imgs', 'readwrite').objectStore('imgs').put(dataURL, id); } catch(e){}
    return id;
  },
  async putImage(id, buf){
    const url = await blobToDataURL(new Blob([buf], { type: mimeOfId(id) }));
    IMG.set(id, url);
    try { this.db && this.db.transaction('imgs', 'readwrite').objectStore('imgs').put(url, id); } catch(e){}
  },
  async readLocal(name){ return this.ls('atom.local.' + name); },
  async writeLocal(name, txt){ this.ls('atom.local.' + name, txt); },
  async gc(){
    const used = usedImages();
    [...IMG.keys()].forEach(id => { if (!used.has(id)) { IMG.delete(id); try { this.db.transaction('imgs', 'readwrite').objectStore('imgs').delete(id); } catch(e){} } });
  },
  async externalChange(){ return false; }
};
// Android (Capacitor): arquivos na pasta privada do app
const CapFS = () => window.Capacitor.Plugins.Filesystem;
const CapStore = {
  async read(path){ try { return (await CapFS().readFile({ path, directory: 'DATA', encoding: 'utf8' })).data; } catch(e){ return null; } },
  async write(path, data){ await CapFS().writeFile({ path, directory: 'DATA', data, encoding: 'utf8', recursive: true }); },
  async imgUrl(id){ const r = await CapFS().getUri({ path: 'atom/notas/imagens/' + id, directory: 'DATA' }); return window.Capacitor.convertFileSrc(r.uri); },
  async init(){
    try { Object.assign(settings, JSON.parse((await this.read('atom/config.json')) || '{}')); } catch(e){}
    let s = null; try { s = JSON.parse(await this.read('atom/notas/caderno.json')); } catch(e){}
    state = normalize(s);
    await this.loadImages();
    return !!s;
  },
  async loadImages(){
    IMG.clear();
    for (const id of usedImages()){ try { await CapFS().stat({ path: 'atom/notas/imagens/' + id, directory: 'DATA' }); IMG.set(id, await this.imgUrl(id)); } catch(e){} }
  },
  async writeState(){ await this.write('atom/notas/caderno.json', JSON.stringify(state)); },
  async writeSettings(){ try { await this.write('atom/config.json', JSON.stringify(settings)); } catch(e){} },
  async putB64(id, data){ await CapFS().writeFile({ path: 'atom/notas/imagens/' + id, directory: 'DATA', data, recursive: true }); IMG.set(id, await this.imgUrl(id)); },
  async addImage(dataURL){ const id = 'img_' + uid() + '.' + (EXT[mimeOf(dataURL)] || 'png'); await this.putB64(id, dataURL.split(',')[1]); return id; },
  async putImage(id, buf){ await this.putB64(id, b64(new Uint8Array(buf))); },
  async readLocal(name){ return this.read('atom/' + name); },
  async writeLocal(name, txt){ try { await this.write('atom/' + name, txt); } catch(e){} },
  async gc(){
    try {
      const used = usedImages();
      const r = await CapFS().readdir({ path: 'atom/notas/imagens', directory: 'DATA' });
      for (const f of r.files){ const n = typeof f === 'string' ? f : f.name; if (/^(img|arq)_/.test(n) && !used.has(n)) await CapFS().deleteFile({ path: 'atom/notas/imagens/' + n, directory: 'DATA' }); }
    } catch(e){}
  },
  async externalChange(){ return false; }
};
const Store = NATIVE ? NativeStore : IS_CAP ? CapStore : WebStore;
const TOUCH = matchMedia('(hover:none)').matches;
let APP_VERSION = window.NL_APPVERSION || '';
// Salvar um arquivo na pasta Documentos/Atom do celular
async function capSaveFile(name, data, isBase64){
  await CapFS().writeFile({ path: 'Atom/' + name, directory: 'DOCUMENTS', data, recursive: true, ...(isBase64 ? {} : { encoding: 'utf8' }) });
  toast('Salvo em Documentos/Atom/' + name);
}
function openExternal(url){
  if (NATIVE) Neutralino.os.open(url);
  else if (IS_CAP) window.location.href = url;
  else window.open(url, '_blank', 'noopener');
}

function save(){
  savePending = true;
  if (typeof scheduleSync === 'function') scheduleSync();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 350);
}
async function saveNow(){
  clearTimeout(saveTimer);
  if (!savePending) return;
  savePending = false;
  try { await Store.writeState(); }
  catch(e){ toast('Não consegui salvar. Confira a pasta das notas nas Configurações.'); }
}
function saveSettings(){ Store.writeSettings(); }

/* ---------------- Imagens ---------------- */
function readAsURL(f){ return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); }); }
async function processImage(file){
  const url = await readAsURL(file);
  if (/gif|svg/.test(file.type)) return url;
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const max = 2000; let w = img.naturalWidth, hh = img.naturalHeight;
  if (w <= max && hh <= max && file.size < 600000) return url;
  const k = Math.min(1, max / Math.max(w, hh)); w = Math.round(w * k); hh = Math.round(hh * k);
  const c = document.createElement('canvas'); c.width = w; c.height = hh;
  c.getContext('2d').drawImage(img, 0, 0, w, hh);
  let out = c.toDataURL('image/webp', 0.88);
  if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', 0.88);
  return out;
}
async function addFiles(files){
  const ids = [];
  for (const f of [...files]){
    const asImage = f.type.startsWith('image/') && !/svg/.test(f.type);
    if (asImage){
      try { ids.push(await Store.addImage(await processImage(f))); continue; } catch(e){}   // se não abrir como imagem, vai como arquivo
    }
    if (f.size > FILE_MAX){ toast('"' + f.name + '" é maior que 25 MB. Arquivos até 25 MB.'); continue; }
    try {
      const ext = ((f.name.match(/\.([a-z0-9]{1,8})$/i) || [])[1] || 'bin').toLowerCase();
      const id = 'arq_' + uid() + '.' + ext;
      await Store.putImage(id, await f.arrayBuffer());
      FMETA[id] = { n: safeName(f.name), s: f.size };
      ids.push(id);
    } catch(e){ toast('Não consegui anexar "' + f.name + '"'); }
  }
  return ids;
}
// Tabela copiada do Excel, Google Sheets ou de uma página: vira tabela no formato das notas
function clipTable(e){
  const cd = e.clipboardData; if (!cd) return '';
  let rows = null;
  const txt = cd.getData('text/plain') || '';
  const lines = txt.replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  if (lines.length >= 2 && lines.every(l => l.includes('\t'))){
    const n = lines[0].split('\t').length;
    if (n >= 2 && lines.every(l => l.split('\t').length === n)) rows = lines.map(l => l.split('\t'));
  }
  if (rows) return mdTable(rows.map(r => r.map(c => mdCell(c))));
  // trecho copiado de uma página (ex.: do chat) com tabela: converte tudo, mantendo negrito, títulos e listas
  const html = cd.getData('text/html') || '';
  if (/<table/i.test(html)){
    const out = htmlToMd(new DOMParser().parseFromString(html, 'text/html').body).replace(/\n{3,}/g, '\n\n').trim();
    if (out) return out;
  }
  return '';
}
const mdCell = c => String(c == null ? '' : c).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|').trim() || ' ';
function mdTable(rows){
  const w = Math.max(...rows.map(r => r.length));
  const line = r => '| ' + Array.from({ length: w }, (x, k) => r[k] || ' ').join(' | ') + ' |';
  return [line(rows[0]), '| ' + Array(w).fill('---').join(' | ') + ' |', ...rows.slice(1).map(line)].join('\n');
}
function htmlToMd(node){
  const inl = n => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.textContent.replace(/\s+/g, ' ');
    if (c.nodeType !== 1) return '';
    const t = c.tagName, x = inl(c);
    if (/^(STRONG|B)$/.test(t)) return x.trim() ? '**' + x.trim() + '**' : x;
    if (/^(EM|I)$/.test(t)) return x.trim() ? '*' + x.trim() + '*' : x;
    if (t === 'CODE') return '`' + c.textContent + '`';
    if (t === 'A' && /^https?:/.test(c.getAttribute('href') || '')) return '[' + x.trim() + '](' + c.getAttribute('href') + ')';
    if (t === 'BR') return '\n';
    return x;
  }).join('');
  const blk = n => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.textContent.trim() ? c.textContent.replace(/\s+/g, ' ') : '';
    if (c.nodeType !== 1) return '';
    const t = c.tagName;
    if (/^H[1-6]$/.test(t)) return '\n\n' + '#'.repeat(Math.min(3, +t[1])) + ' ' + inl(c).trim() + '\n\n';
    if (t === 'P') return '\n\n' + inl(c).trim() + '\n\n';
    if (t === 'TABLE'){
      const rows = [...c.querySelectorAll('tr')].map(tr => [...tr.children].filter(x => /^(TD|TH)$/.test(x.tagName)).map(x => mdCell(inl(x))));
      return rows.length ? '\n\n' + mdTable(rows) + '\n\n' : '';
    }
    if (t === 'UL' || t === 'OL') return '\n\n' + [...c.children].filter(x => x.tagName === 'LI').map((li, k) => (t === 'OL' ? (k + 1) + '. ' : '- ') + inl(li).trim()).join('\n') + '\n\n';
    if (t === 'PRE') return '\n\n```\n' + c.textContent.replace(/\n$/, '') + '\n```\n\n';
    if (t === 'BLOCKQUOTE') return '\n\n' + inl(c).trim().split('\n').map(l => '> ' + l).join('\n') + '\n\n';
    if (t === 'HR') return '\n\n---\n\n';
    if (/^(DIV|SECTION|ARTICLE|MAIN|SPAN|BODY|TBODY)$/.test(t)) return blk(c);
    return inl(c);
  }).join('');
  return blk(node);
}
function insertAtCursor(el, text){
  const before = el.value.slice(0, el.selectionStart), after = el.value.slice(el.selectionEnd);
  const t = (before && !before.endsWith('\n') ? '\n' : '') + text + (after.startsWith('\n') ? '' : '\n');
  el.focus();
  if (!document.execCommand('insertText', false, t)) el.setRangeText(t, el.selectionStart, el.selectionEnd, 'end');
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function clipImages(e){
  const out = [];
  for (const it of (e.clipboardData ? e.clipboardData.items : [])) if (it.kind === 'file') { const f = it.getAsFile(); if (f) out.push(f); }
  return out;
}
const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
function imgGrid(ids){
  const list = (ids || []).filter(id => !isFile(id) && IMG.has(id));
  if (!list.length) return '';
  return '<div class="imgs n' + Math.min(list.length, 3) + '">' + list.map(id => '<img data-img="' + id + '" src="' + IMG.get(id) + '" alt="" draggable="false">').join('') + '</div>';
}
function filesHTML(card){
  const list = (card.images || []).filter(isFile);
  if (!list.length) return '';
  return '<div class="files">' + list.map(id => {
    const f = fileInfo(id, card), [k, c] = fileKind(id), ok = IMG.has(id);
    return '<div class="file' + (ok ? '' : ' off') + '" data-file="' + id + '" title="' + (ok ? 'Abrir ' : 'Ainda baixando: ') + esc(f.n) + '">' +
      '<span class="fic" style="--fc:' + c + '">' + k + '</span>' +
      '<span class="fmeta"><b>' + esc(f.n) + '</b><small>' + (ok ? fmtSize(f.s || (FMETA[id] || {}).s) || k.toLowerCase() : 'sincronizando…') + '</small></span>' +
      (ok ? '<button class="fsave" data-fsave="' + id + '" title="Salvar uma cópia">' + I.download + '</button>' : '') + '</div>';
  }).join('') + '</div>';
}
const attachHTML = card => imgGrid(card.images) + filesHTML(card);
function thumbHTML(id){
  if (!isFile(id)) return '<div class="thumb"><img src="' + IMG.get(id) + '" alt=""><button data-rm="' + id + '" title="Remover">' + I.trash + '</button></div>';
  const [k, c] = fileKind(id), f = fileInfo(id);
  return '<div class="thumb fthumb" title="' + esc(f.n) + '"><span class="fic" style="--fc:' + c + '">' + k + '</span><small>' + esc(f.n) + '</small><button data-rm="' + id + '" title="Remover">' + I.trash + '</button></div>';
}
// Abrir um anexo no programa padrão do aparelho
async function openFile(id, card, outside){
  if (!IMG.has(id)) return toast('Esse arquivo ainda está vindo da sincronia');
  if (!outside && /\.pdf$/i.test(id)) return openPdf(id, card);
  const name = safeName(fileInfo(id, card).n);
  try {
    if (NATIVE){
      const dir = NativeStore.base + '/abertos', to = dir + '/' + name;
      await NativeStore.mkdirp(dir);
      // se a cópia anterior estiver aberta (ex.: no Word), só abre de novo
      try { await Neutralino.filesystem.remove(to); await Neutralino.filesystem.copy(NativeStore.dataDir + '/imagens/' + id, to); } catch(e){}
      if (window.NL_OS === 'Windows') await Neutralino.os.execCommand('cmd /c start "" "' + to.replace(/\//g, '\\') + '"', { background: true });
      else await Neutralino.os.execCommand('xdg-open "' + to + '"', { background: true });
    } else if (IS_CAP){
      const to = 'abertos/' + name;
      try { await CapFS().deleteFile({ path: to, directory: 'CACHE' }); } catch(e){}
      await CapFS().copy({ from: 'atom/notas/imagens/' + id, directory: 'DATA', to, toDirectory: 'CACHE' });
      const uri = (await CapFS().getUri({ path: to, directory: 'CACHE' })).uri;
      try { await window.Capacitor.Plugins.FileOpener.open({ filePath: uri, contentType: mimeOfId(id), openWithDefault: true }); }
      catch(e){ toast(String(e && (e.code || e.message)).includes('8') ? 'Nenhum app do celular abre esse tipo de arquivo' : 'Não consegui abrir o arquivo'); }
    } else {
      const a = document.createElement('a'); a.href = IMG.get(id); a.download = name; a.click();
    }
  } catch(e){ toast('Não consegui abrir o arquivo'); }
}
// Salvar uma cópia do anexo onde a pessoa quiser
async function saveFileCopy(id, card){
  if (!IMG.has(id)) return;
  const name = safeName(fileInfo(id, card).n);
  try {
    if (NATIVE){
      let dir = ''; try { dir = (await Neutralino.os.getPath('downloads')).replace(/\\/g, '/'); } catch(e){}
      const to = await Neutralino.os.showSaveDialog('Salvar arquivo', { defaultPath: (dir ? dir + '/' : '') + name });
      if (!to) return;
      try { await Neutralino.filesystem.remove(to); } catch(e){}
      await Neutralino.filesystem.copy(NativeStore.dataDir + '/imagens/' + id, to); toast('Arquivo salvo');
    } else if (IS_CAP){
      await CapFS().copy({ from: 'atom/notas/imagens/' + id, directory: 'DATA', to: 'Atom/' + name, toDirectory: 'DOCUMENTS' });
      toast('Salvo em Documentos/Atom/' + name);
    } else { const a = document.createElement('a'); a.href = IMG.get(id); a.download = name; a.click(); }
  } catch(e){ toast('Não consegui salvar o arquivo'); }
}
let imgCb = null;
function pickImages(cb){ imgCb = cb; $('imgIn').value = ''; $('imgIn').click(); }
$('imgIn').addEventListener('change', async () => { const cb = imgCb; imgCb = null; const ids = await addFiles($('imgIn').files); if (cb) cb(ids); });
/* ---------------- Leitor de PDF (pdf.js, sem internet) ---------------- */
const PV = { lib: null, doc: null, task: null, id: '', card: null, zoom: 1, n: 0, io: null };
const pvOn = () => $('pv').classList.contains('on');
// Lado a lado (PDF à direita das notas) só quando há largura; senão o PDF fica no lugar das notas, com a caixa de escrever embaixo
const pvWide = () => $('main').offsetWidth >= 860;
const pvSide = () => !!settings.pdfSide && pvWide();
function pvPlace(){
  const m = $('main'), on = pvOn(), side = on && pvSide();
  m.classList.toggle('pdfin', on && !side); m.classList.toggle('pdfside', side);
  if (side) m.style.setProperty('--pvw', Math.round(Math.max(360, Math.min(m.offsetWidth - 380, m.offsetWidth * (settings.pdfW || .5)))) + 'px');
  $('pvSplit').hidden = !pvWide(); $('pvSplit').classList.toggle('on', side);
  $('pvSplit').title = side ? 'Usar a área toda das notas' : 'Ver lado a lado com as notas';
}
function pvLeave(){ if (pvOn() && !pvSide()) closePdf(); }   // ao ir para outro lugar, as notas voltam a aparecer
async function openPdf(id, card, ref){
  if (pvOn() && PV.id === id && PV.doc){ if (ref) pvGo(ref); return; }
  const was = pvOn(), top = was ? PV.feedTop : feed.scrollTop;
  closePdf(true); const n = ++PV.n;
  Object.assign(PV, { id, card, zoom: 1, feedTop: top, sent: false, go: ref || null, mark: null });
  $('pvName').textContent = fileInfo(id, card).n; $('pvPage').textContent = '';
  $('pvBody').innerHTML = '<div class="pvmsg">Abrindo…</div>';
  $('pv').classList.toggle('dark', settings.pdfDark !== false); $('pv').classList.add('on'); pvPlace();
  try {
    if (!PV.lib){
      const base = new URL('js/pdf/', document.baseURI).href;
      PV.lib = await import(base + 'pdf.js'); PV.lib.GlobalWorkerOptions.workerSrc = base + 'worker.js'; PV.base = base;
    }
    const data = new Uint8Array(await (await fetch(IMG.get(id))).arrayBuffer());
    if (n !== PV.n) return;
    PV.task = PV.lib.getDocument({ data, isEvalSupported: false, standardFontDataUrl: PV.base + 'fonts/' });
    const doc = await PV.task.promise; if (n !== PV.n) return;
    PV.doc = doc; await pvLayout(); if (PV.go){ const g = PV.go; PV.go = null; pvGo(g); }
  } catch(e){
    if (n !== PV.n) return;
    diag('pdf', String(e && (e.name + ' ' + e.message)));
    $('pvBody').innerHTML = '<div class="pvmsg">' + (e && e.name === 'PasswordException' ? 'Este PDF tem senha.' : 'Não consegui mostrar este PDF aqui.') + '<br><button class="btn" id="pvAlt">Abrir em outro programa</button></div>';
    $('pvAlt').addEventListener('click', () => openFile(id, card, true));
  }
}
function closePdf(swap){
  const was = pvOn(), inPlace = $('main').classList.contains('pdfin');
  PV.n++; $('pv').classList.remove('on'); $('pvBody').innerHTML = ''; $('pvQuote').hidden = true;
  if (swap !== true){ pvPlace(); if (was && inPlace) feed.scrollTop = PV.sent ? feed.scrollHeight : PV.feedTop; }
  if (PV.io) PV.io.disconnect(); if (PV.task) PV.task.destroy().catch(() => {});
  PV.io = PV.task = PV.doc = null;
}
async function pvLayout(){
  const n = PV.n, doc = PV.doc, body = $('pvBody'), keep = body.scrollHeight ? body.scrollTop / body.scrollHeight : 0;
  if (PV.io) PV.io.disconnect();
  const first = await doc.getPage(1); if (n !== PV.n || PV.doc !== doc) return;
  const fit = Math.min(body.clientWidth - (innerWidth < 720 ? 12 : 48), 900), v1 = first.getViewport({ scale: 1 });
  const wrap = h('div', 'pvpages'); PV.scale = fit / v1.width * PV.zoom;
  for (let i = 1; i <= doc.numPages; i++){ const d = h('div', 'pvpage'); d.dataset.p = i; d.style.width = v1.width * PV.scale + 'px'; d.style.height = v1.height * PV.scale + 'px'; wrap.appendChild(d); }
  body.replaceChildren(wrap); body.scrollTop = keep * body.scrollHeight;
  $('pvZoom').textContent = Math.round(PV.zoom * 100) + '%';
  PV.io = new IntersectionObserver(es => es.forEach(e => {
    const d = e.target;
    if (e.isIntersecting){ if (!d.dataset.ok){ d.dataset.ok = 1; pvPage(d).catch(x => diag('pdf page', String(x))); } }
    else if (doc.numPages > 12 && d.dataset.ok){ delete d.dataset.ok; delete d.dataset.txt; d.replaceChildren(); }   // documentos longos não enchem a memória
  }), { root: body, rootMargin: '900px 0px' });
  [...wrap.children].forEach(d => PV.io.observe(d)); pvCount();
}
async function pvPage(d){
  const n = PV.n, scale = PV.scale, page = await PV.doc.getPage(+d.dataset.p), vp = page.getViewport({ scale });
  const stale = () => n !== PV.n || scale !== PV.scale || !d.dataset.ok || !d.isConnected;
  if (stale()) return;
  d.style.width = vp.width + 'px'; d.style.height = vp.height + 'px';
  const k = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(16e6 / (vp.width * vp.height)));
  const light = document.createElement('canvas'); light.width = Math.round(vp.width * k); light.height = Math.round(vp.height * k); light.className = 'pvl';
  await page.render({ canvasContext: light.getContext('2d', { willReadFrequently: true }), viewport: vp, transform: [k, 0, 0, k, 0, 0] }).promise;
  if (stale()) return;
  const dark = pvDark(light, await page.getOperatorList(), page.getViewport({ scale: scale * k })); if (stale()) return;
  const txt = h('div', 'textLayer'); txt.style.setProperty('--scale-factor', scale);
  d.replaceChildren(light, dark, txt);
  await new PV.lib.TextLayer({ textContentSource: page.streamTextContent(), container: txt, viewport: vp }).render();
  d.dataset.txt = 1; pvMark(d);
  for (const a of await page.getAnnotations()){
    if (a.subtype !== 'Link' || !/^https?:/.test(a.url || '')) continue;
    const [x1, y1, x2, y2] = vp.convertToViewportRectangle(a.rect), l = h('a', 'pvlink'); l.href = a.url; l.rel = 'noopener'; l.title = a.url;
    Object.assign(l.style, { left: Math.min(x1, x2) + 'px', top: Math.min(y1, y2) + 'px', width: Math.abs(x2 - x1) + 'px', height: Math.abs(y2 - y1) + 'px' }); d.appendChild(l);
  }
}
// Versão escura da página. Fotos (MEV, por exemplo) ficam com as cores originais; só páginas, textos e desenhos de fundo claro escurecem.
function pvDark(src, ops, vp){
  const O = PV.lib.OPS, mul = PV.lib.Util.transform, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.className = 'pvd';
  const g = c.getContext('2d'); g.filter = 'invert(.88) hue-rotate(180deg)'; g.drawImage(src, 0, 0); g.filter = 'none';
  let m = vp.transform; const st = [], sg = src.getContext('2d');
  ops.fnArray.forEach((f, i) => {
    const a = ops.argsArray[i];
    if (f === O.save) st.push(m); else if (f === O.restore) m = st.pop() || m;
    else if (f === O.transform) m = mul(m, a);
    else if (f === O.paintFormXObjectBegin){ st.push(m); if (a && a[0]) m = mul(m, a[0]); }
    else if (f === O.paintFormXObjectEnd) m = st.pop() || m;
    else if (f === O.paintImageXObject || f === O.paintInlineImageXObject){
      const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]];
      const x = Math.max(0, Math.floor(Math.min(...xs))), y = Math.max(0, Math.floor(Math.min(...ys)));
      const w = Math.min(c.width, Math.ceil(Math.max(...xs))) - x, hh = Math.min(c.height, Math.ceil(Math.max(...ys))) - y;
      if (w < 4 || hh < 4) return;
      const px = sg.getImageData(x, y, w, hh).data, step = Math.max(1, Math.floor(w * hh / 20000)) * 4; let clear = 0, all = 0;
      for (let j = 0; j < px.length; j += step){ all++; if (Math.min(px[j], px[j + 1], px[j + 2]) > 205) clear++; }
      if (clear / all < .6) g.drawImage(src, x, y, w, hh, x, y, w, hh);
    }
  });
  return c;
}
function pvCount(){
  const b = $('pvBody'), mid = b.getBoundingClientRect().top + b.clientHeight / 3, ps = [...b.querySelectorAll('.pvpage')]; if (!ps.length) return;
  PV.at = ps.filter(p => p.getBoundingClientRect().top <= mid).length || 1; $('pvPage').textContent = PV.at + ' de ' + ps.length;
}
const pvNow = () => PV.at || 1;
function pvZoom(z){ z = Math.max(.5, Math.min(4, z)); if (!PV.doc || z === PV.zoom) return; PV.zoom = z; pvLayout(); }
$('pvBody').addEventListener('scroll', pvCount, { passive: true });
$('pvBody').addEventListener('wheel', e => { if (e.ctrlKey){ e.preventDefault(); pvZoom(PV.zoom + (e.deltaY < 0 ? .15 : -.15)); } }, { passive: false });
$('pvIn').addEventListener('click', () => pvZoom(PV.zoom + .25)); $('pvOut').addEventListener('click', () => pvZoom(PV.zoom - .25));
$('pvTone').addEventListener('click', () => { settings.pdfDark = $('pv').classList.toggle('dark'); saveSettings(); });
$('pvSave').addEventListener('click', () => saveFileCopy(PV.id, PV.card)); $('pvExt').addEventListener('click', () => openFile(PV.id, PV.card, true));
/* ---- citar um trecho do PDF: página, linha e link que volta para o ponto exato ---- */
const pvSpans = d => [...d.querySelectorAll('.textLayer span:not(.markedContent)')].filter(x => x.textContent.trim());
// linha = trechos na mesma altura, na ordem de leitura do PDF (em duas colunas, a contagem segue para a segunda)
function pvLines(spans){
  let y = null, hh = 0, n = 0;
  return spans.map(x => {
    const r = x.getBoundingClientRect(), b = r.top + r.height / 2;
    if (y === null || Math.abs(b - y) > Math.max(hh, r.height) * .5){ n++; y = b; hh = r.height; }
    return n;
  });
}
function pvSelection(){
  const sel = getSelection(); if (!pvOn() || !sel.rangeCount || sel.isCollapsed) return null;
  const rg = sel.getRangeAt(0); if (!$('pvBody').contains(rg.commonAncestorContainer)) return null;
  const text = sel.toString().replace(/\s+/g, ' ').trim(); if (!text) return null;
  for (const d of $('pvBody').querySelectorAll('.pvpage[data-txt]')){
    if (!rg.intersectsNode(d)) continue;
    const spans = pvSpans(d), hit = [];
    spans.forEach((x, i) => {
      if (!rg.intersectsNode(x)) return;
      if (x.contains(rg.startContainer) && rg.startOffset >= x.textContent.length || x.contains(rg.endContainer) && rg.endOffset === 0 && rg.endContainer !== rg.startContainer) return;
      hit.push(i);
    });
    if (!hit.length) continue;
    const ln = pvLines(spans), a = hit[0], b = hit[hit.length - 1];
    return { p: +d.dataset.p, l1: ln[a], l2: ln[b], a, b, text };
  }
  return null;
}
const pvWhere = x => 'p. ' + x.p + (x.l1 ? (x.l2 > x.l1 ? ', linhas ' + x.l1 + ' a ' + x.l2 : ', linha ' + x.l1) : '');
function pvCite(x){
  if (state.view === 'tasks' || searchTerm) openChannel(state.active);
  const name = fileInfo(PV.id, PV.card).n.replace(/[\[\]()*_~|`]/g, ' ').replace(/\s+/g, ' ').trim();
  const link = '[' + name + ' · ' + pvWhere(x) + '](pdf:' + PV.id + '#' + x.p + (x.l1 ? '.' + x.l1 + '-' + x.l2 + '.' + x.a + '-' + x.b : '') + ')';
  const q = x.text ? '> ' + (x.text.length > 400 ? x.text.slice(0, 400).trim() + '…' : x.text) + '\n' : '';
  ta.setSelectionRange(ta.value.length, ta.value.length); insertAtCursor(ta, link + '\n' + q);
  ta.setSelectionRange(ta.value.length, ta.value.length); ta.scrollTop = ta.scrollHeight;
  getSelection().rangeCount && $('pvBody').contains(getSelection().anchorNode) && getSelection().removeAllRanges(); $('pvQuote').hidden = true; ta.focus();
}
function pvSelUpdate(){
  const x = pvSelection(), b = $('pvQuote'); PV.sel = x || (document.activeElement === b ? PV.sel : null);
  b.hidden = !x; if (x) b.textContent = 'Anotar este trecho (' + pvWhere(x) + ')';
}
{ let t = 0; document.addEventListener('selectionchange', () => { if (!pvOn()) return; clearTimeout(t); t = setTimeout(pvSelUpdate, 120); }); }
$('pvQuote').addEventListener('mousedown', e => e.preventDefault());
$('pvQuote').addEventListener('click', () => { const x = pvSelection() || PV.sel; if (x) pvCite(x); });
$('pvRef').addEventListener('click', () => { if (PV.doc) pvCite({ p: pvNow() }); });
// abre a partir de um link da nota: rola até a página e destaca as linhas
// rola só o leitor (scrollIntoView mexeria na janela inteira)
function pvScroll(el, off){ const b = $('pvBody'); b.scrollTop += el.getBoundingClientRect().top - b.getBoundingClientRect().top - off; }
function pvGo(ref){
  const m = String(ref).match(/^(\d+)(?:\.\d+-\d+\.(\d+)-(\d+))?$/); if (!m) return;
  const d = $('pvBody').querySelector('.pvpage[data-p="' + m[1] + '"]'); if (!d) return;
  $('pvBody').querySelectorAll('.pvhit').forEach(x => x.classList.remove('pvhit'));
  PV.mark = { p: +m[1], a: m[2] ? +m[2] : null, b: +m[3], go: true };
  pvScroll(d, 8); if (d.dataset.txt) pvMark(d);
}
function pvMark(d){
  const k = PV.mark; if (!k || k.p !== +d.dataset.p || k.a === null) return;
  const hit = pvSpans(d).slice(k.a, k.b + 1); hit.forEach(x => x.classList.add('pvhit'));
  if (k.go && hit[0]){ k.go = false; pvScroll(hit[0], $('pvBody').clientHeight / 3); }
}
function openRef(ref){
  const [id, at] = ref.split('#');
  if (!IMG.has(id)) return toast('Este PDF não está mais nas notas, ou ainda está vindo da sincronia');
  let card = null; state.columns.forEach(c => c.cards.forEach(k => { if (k.files && k.files[id]) card = k; }));
  openPdf(id, card, at);
}
document.addEventListener('click', e => { const r = e.target.closest('.pdfref'); if (r && !e.target.closest('.result')){ e.preventDefault(); e.stopPropagation(); openRef(r.dataset.ref); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('pdfref')){ e.preventDefault(); openRef(e.target.dataset.ref); } });
$('pvSplit').addEventListener('click', () => { settings.pdfSide = !settings.pdfSide; saveSettings(); const inPlace = pvSide(); pvPlace(); if (inPlace) feed.scrollTop = PV.sent ? feed.scrollHeight : PV.feedTop; });
// divisória arrastável
$('pvGrip').addEventListener('pointerdown', e => {
  e.preventDefault(); const g = $('pvGrip'); g.setPointerCapture(e.pointerId);
  const mv = ev => { const r = $('main').getBoundingClientRect(); settings.pdfW = Math.max(.25, Math.min(.75, (r.right - ev.clientX) / r.width)); pvPlace(); };
  const up = () => { g.removeEventListener('pointermove', mv); saveSettings(); };
  g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up, { once: true }); g.addEventListener('pointercancel', up, { once: true });
});
$('pvX').addEventListener('click', () => closePdf());
document.addEventListener('keydown', e => { if (pvOn() && e.key === 'Escape' && !menu && !editing && !document.querySelector('dialog[open]') && !$('lb').classList.contains('on') && !(/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.value)){ e.stopPropagation(); e.preventDefault(); closePdf(); } }, true);
{ let t = 0, w = 0; new ResizeObserver(() => { const x = $('pvBody').clientWidth; if (!PV.doc || !x || Math.abs(x - w) < 2) return; w = x; clearTimeout(t); t = setTimeout(() => PV.doc && pvLayout(), 180); }).observe($('pvBody')); addEventListener('resize', () => { if (pvOn()) pvPlace(); }); }

function openLightbox(src, id){ const img = $('lb').querySelector('img'); img.src = src; img.dataset.img = id || ''; $('lb').classList.add('on'); }
const closeLightbox = () => $('lb').classList.remove('on');
$('lb').addEventListener('contextmenu', e => { e.preventDefault(); const img = $('lb').querySelector('img'); imgMenu({ x: e.clientX, y: e.clientY }, img.src, img.dataset.img, true); });
async function imageToPng(src){
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return new Promise(res => c.toBlob(res, 'image/png'));
}
async function copyImage(src){
  try {
    const blob = await imageToPng(src);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Imagem copiada. Agora é só colar (Ctrl + V) em outro chat');
  } catch(e){ toast('Não consegui copiar a imagem'); }
}
async function saveImage(src, id){
  const ext = extOf(id) || 'png';
  const d = new Date(), fname = 'imagem_' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + 'h' + pad(d.getMinutes()) + '.' + ext;
  try {
    const buf = await (await fetch(src)).arrayBuffer();
    if (NATIVE){
      let dir = ''; try { dir = (await Neutralino.os.getPath('downloads')).replace(/\\/g, '/'); } catch(e){}
      let path = await Neutralino.os.showSaveDialog('Salvar imagem', { defaultPath: (dir ? dir + '/' : '') + fname, filters: [{ name: 'Imagem', extensions: [ext] }] });
      if (!path) return;
      if (!new RegExp('\\.' + ext + '$', 'i').test(path)) path += '.' + ext;
      await Neutralino.filesystem.writeBinaryFile(path, buf);
      toast('Imagem salva: ' + path.split(/[\\/]/).pop());
    } else if (IS_CAP){
      await capSaveFile(fname, b64(new Uint8Array(buf)), true);
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf])); a.download = fname;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  } catch(e){ toast('Não consegui salvar a imagem'); }
}
const ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>';
const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
function imgMenu(at, src, id, inLightbox){
  openMenu(at, m => {
    item(m, I.copy, 'Copiar imagem', () => copyImage(src));
    if (!inLightbox) item(m, ZOOM, 'Ver em tamanho grande', () => openLightbox(src, id));
    item(m, DOWN, 'Salvar imagem como…', () => saveImage(src, id));
  });
}
$('lb').addEventListener('click', closeLightbox);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('lb').classList.contains('on')){ e.stopPropagation(); closeLightbox(); } }, true);

/* ---------------- Datas ---------------- */
function dayLabel(d){
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const that = new Date(d); that.setHours(0, 0, 0, 0);
  const diff = Math.round((today - that) / 86400000);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Ontem';
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: that.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
}
const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
function stamp(d){
  const l = dayLabel(d);
  return (l === 'Hoje' || l === 'Ontem') ? l + ' às ' + hm(d) : d.toLocaleDateString('pt-BR') + ' ' + hm(d);
}

/* ---------------- Barra lateral ---------------- */
const chansEl = $('chans');
const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
let machineName = '';
const findCat = id => state.categories.find(c => c.id === id);
function chanEl(col){
  const el = h('div', 'chan' + (col.id === state.active && !searchTerm && state.view !== 'tasks' ? ' active' : ''));
  el.dataset.id = col.id; el.dataset.cat = col.cat || ''; el.draggable = true;
  el.style.setProperty('--c', col.color || 'var(--faint)');
  el.innerHTML = '<span class="hash">#</span><span class="name"></span><span class="count">' + col.cards.length + '</span><button class="more" title="Opções do tema">' + I.dots + '</button>';
  el.querySelector('.name').textContent = col.name;
  if (col.id !== state.active && ((drafts[col.id] || '').trim() || (pending[col.id] || []).length)) el.querySelector('.name').insertAdjacentHTML('afterend', '<span class="draftmark" title="Tem rascunho aqui">✎</span>');
  el.addEventListener('click', e => {
    if (e.target.closest('.more')) { e.stopPropagation(); chanMenu(e.target.closest('.more'), col); return; }
    if (el.querySelector('[contenteditable="true"]')) return;
    openChannel(col.id);
  });
  el.addEventListener('dblclick', () => renameChannel(col));
  el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); chanMenu({ x: e.clientX, y: e.clientY }, col); });
  return el;
}
function catEl(cat){
  const el = h('div', 'cat' + (cat.collapsed ? ' closed' : ''));
  el.dataset.cat = cat.id; el.draggable = true;
  el.innerHTML = CHEV + '<span class="cname"></span><button class="cadd" title="Novo tema nesta categoria">' + PLUS + '</button><button class="cmore" title="Opções da categoria">' + I.dots + '</button>';
  el.querySelector('.cname').textContent = cat.name;
  el.addEventListener('click', e => {
    if (e.target.closest('.cadd')){ e.stopPropagation(); addChannel(cat.id); return; }
    if (e.target.closest('.cmore')){ e.stopPropagation(); catMenu(e.target.closest('.cmore'), cat); return; }
    if (el.querySelector('[contenteditable="true"]')) return;
    cat.collapsed = !cat.collapsed; save(); renderSidebar();
  });
  el.addEventListener('dblclick', e => { if (!e.target.closest('button')) renameCategory(cat); });
  el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); catMenu({ x: e.clientX, y: e.clientY }, cat); });
  return el;
}
function renderSidebar(){
  chansEl.innerHTML = '';
  state.columns.filter(c => !c.cat).forEach(col => chansEl.appendChild(chanEl(col)));
  state.categories.forEach(cat => {
    chansEl.appendChild(catEl(cat));
    state.columns.filter(c => c.cat === cat.id).forEach(col => {
      if (cat.collapsed && col.id !== state.active) return;
      chansEl.appendChild(chanEl(col));
    });
  });
  $('appTitle').textContent = settings.machineLabel || machineName || 'Atom';
  $('appTitle').title = $('appTitle').textContent + ' (' + (NATIVE ? 'nome deste computador' : 'nome do Atom') + '). Dois cliques para renomear.';
  document.title = 'Atom';
  renderTaskCard();
}
function openChannel(id, opts = {}){
  pvLeave();
  stashDraft();
  state.active = id; state.view = ''; save();
  if (searchTerm && !opts.keepSearch) { searchTerm = ''; $('q').value = ''; }
  $('app').classList.remove('show-side');
  closePins();
  renderAll({ toBottom: !opts.focusId });
  loadDraft();
  if (opts.focusId) jumpTo(opts.focusId);
  else if (!opts.noFocus && !matchMedia('(hover:none)').matches) $('ta').focus();
}
function addChannel(catId){
  stashDraft();
  if (catId === undefined) catId = activeCol() ? activeCol().cat : null;
  const cat = catId && findCat(catId); if (cat) cat.collapsed = false;
  const col = { id: uid(), name: 'novo-tema', color: COLORS[(state.columns.length % (COLORS.length - 2)) + 1], cat: catId || null, cards: [] };
  state.columns.push(col); state.active = col.id; save();
  renderAll({ toBottom: true }); loadDraft();
  renameChannel(col);
}
function renameChannel(col){
  const el = chansEl.querySelector('.chan[data-id="' + col.id + '"] .name'); if (!el) return;
  startRename(el, v => { col.name = v || col.name; save(); renderAll(); });
}
function deleteChannel(col){
  if (state.columns.length === 1) { toast('Precisa ficar pelo menos um tema'); return; }
  if (col.cards.length && !confirm('Excluir o tema "' + col.name + '" e suas ' + col.cards.length + ' nota(s)?')) return;
  const snap = snapshot();
  state.columns = state.columns.filter(c => c !== col);
  if (state.active === col.id) state.active = state.columns[0].id;
  save(); renderAll({ toBottom: true }); loadDraft();
  toast('Tema excluído', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ toBottom: true }); });
}
function startRename(node, commit){
  const old = node.textContent;
  node.contentEditable = 'true'; node.focus();
  const r = document.createRange(); r.selectNodeContents(node);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  let done = false;
  const end = ok => {
    if (done) return; done = true;
    node.contentEditable = 'false';
    const v = node.textContent.trim().replace(/\s+/g, ' ');
    if (ok) commit(v); else node.textContent = old;
  };
  const k = e => {
    if (e.key === 'Enter'){ e.preventDefault(); end(true); node.removeEventListener('keydown', k); }
    if (e.key === 'Escape'){ end(false); node.removeEventListener('keydown', k); }
  };
  node.addEventListener('keydown', k);
  node.addEventListener('blur', () => end(true), { once: true });
}
function addCategory(){
  const cat = { id: uid(), name: 'Nova categoria', collapsed: false };
  state.categories.push(cat); save(); renderSidebar();
  chansEl.scrollTop = chansEl.scrollHeight;
  renameCategory(cat);
}
function renameCategory(cat){
  const el = chansEl.querySelector('.cat[data-cat="' + cat.id + '"] .cname'); if (!el) return;
  startRename(el, v => { cat.name = v || cat.name; save(); renderSidebar(); });
}
function deleteCategory(cat){
  const snap = snapshot();
  state.columns.forEach(c => { if (c.cat === cat.id) c.cat = null; });
  state.categories = state.categories.filter(c => c !== cat);
  save(); renderSidebar();
  toast('Categoria excluída (os temas ficaram sem categoria)', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
}
function newMenu(anchor){
  openMenu(anchor, m => {
    item(m, PLUS, 'Novo tema', () => addChannel());
    item(m, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>', 'Nova categoria', addCategory);
  });
}
$('btnNew').addEventListener('click', e => { e.stopPropagation(); newMenu($('btnNew')); });
chansEl.addEventListener('contextmenu', e => { if (e.target === chansEl){ e.preventDefault(); newMenu({ x: e.clientX, y: e.clientY }); } });
$('appTitle').addEventListener('dblclick', () => startRename($('appTitle'), v => {
  settings.machineLabel = (v && v !== machineName) ? v : ''; saveSettings(); renderSidebar();
}));
$('btnBack').addEventListener('click', () => $('app').classList.toggle('show-side'));

/* ---------------- Cabeçalho ---------------- */
function renderTop(){
  const col = activeCol();
  const top = document.querySelector('.top');
  top.style.setProperty('--c', col.color || 'var(--faint)');
  $('btnPins').hidden = state.view === 'tasks' && !searchTerm;
  if (!searchTerm && state.view === 'tasks'){
    const st = taskStats();
    top.style.setProperty('--c', '#7ef0c1');
    $('topHash').textContent = '✓'; $('topName').textContent = 'Tarefas';
    $('topSub').textContent = st.total ? st.done + ' de ' + st.total + ' feitas' : 'Sua lista de coisas para fazer';
    return;
  }
  if (searchTerm){
    $('topHash').textContent = '🔎'; $('topName').textContent = 'Busca';
    $('topSub').textContent = '"' + searchTerm + '"';
  } else {
    $('topHash').textContent = '#'; $('topName').textContent = col.name;
    const pins = col.cards.filter(c => c.pinned).length;
    $('topSub').textContent = col.cards.length + (col.cards.length === 1 ? ' nota' : ' notas');
    $('pinCount').hidden = !pins; $('pinCount').textContent = pins;
  }
  $('ta').placeholder = 'Escrever em #' + col.name;
}

/* ---------------- Notas (feed) ---------------- */
const feed = $('feed');
let stick = false;
function renderAll(opts){
  const tasks = state.view === 'tasks' && !searchTerm;
  $('composer').hidden = tasks; $('taskComposer').hidden = !tasks;
  renderSidebar(); renderTop(); renderFeed(opts);
}
function renderFeed(opts = {}){
  const atBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80;
  const keep = feed.scrollTop;
  feed.innerHTML = '';
  if (searchTerm) { renderResults(); return; }
  if (state.view === 'tasks') { renderTasks(); return; }
  const col = activeCol();
  const w = h('div', 'welcome');
  w.style.setProperty('--c', col.color || 'var(--faint)');
  w.innerHTML = '<div class="big">#</div><h2></h2><p>' + (col.cards.length ? 'Tudo o que você guardou em #' + esc(col.name) + '.' : 'Este tema ainda está vazio. Escreva a primeira nota lá embaixo.') + '</p>';
  w.querySelector('h2').textContent = col.name;
  feed.appendChild(w);
  let prev = null, prevDay = null;
  col.cards.forEach(card => {
    const d = card.created ? new Date(card.created) : null;
    if (d && d.toDateString() !== prevDay){
      const div = h('div', 'day'); div.textContent = dayLabel(d); feed.appendChild(div);
      prevDay = d.toDateString(); prev = null;
    }
    const head = !prev || !card.created || !prev.created || card.created - prev.created > 7 * 60000 || !!card.pinned !== !!prev.pinned;
    feed.appendChild(renderMsg(card, head));
    ensureEmbeds(card);
    prev = card;
  });
  stick = !!(opts.toBottom || (atBottom && !opts.keepScroll));
  if (stick) feed.scrollTop = feed.scrollHeight; else feed.scrollTop = keep;
}
feed.addEventListener('load', e => { if (e.target.tagName === 'IMG' && stick) feed.scrollTop = feed.scrollHeight; }, true);
feed.addEventListener('scroll', () => { stick = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80; });

function renderMsg(card, head){
  const el = h('div', 'msg' + (head ? ' head' : '') + (card.color ? ' colored' : ''));
  el.dataset.id = card.id;
  if (card.color) el.style.setProperty('--mc', card.color);
  const d = card.created ? new Date(card.created) : null;
  const full = d ? d.toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' }) : '';
  el.innerHTML =
    '<div class="gut" draggable="true" title="Arraste até um tema para mover">' +
      (head ? avatarHTML() : (d ? '<span class="t" title="' + esc(full) + '">' + hm(d) + '</span>' : '')) +
    '</div>' +
    '<div class="body">' +
      (head ? '<div class="meta"><b>' + esc(settings.name || 'Eu') + '</b>' + (d ? '<time title="' + esc(full) + '">' + stamp(d) + '</time>' : '') + (card.pinned ? '<span class="pinned">' + I.pin + 'fixada</span>' : '') + '</div>' : '') +
      (card.text.trim() ? '<div class="md">' + md(card.text) + (card.updated ? '<span class="edited" title="Editada em ' + esc(new Date(card.updated).toLocaleString('pt-BR')) + '">(editada)</span>' : '') + '</div>' : '') +
      attachHTML(card) + embedsHTML(card) +
    '</div>' +
    '<div class="tools">' +
      '<button data-act="pin" title="' + (card.pinned ? 'Desafixar' : 'Fixar') + '">' + I.pin + '</button>' +
      '<button data-act="color" title="Cor da nota">' + I.palette + '</button>' +
      '<button data-act="move" title="Mover para outro tema">' + I.move + '</button>' +
      '<button data-act="edit" title="Editar">' + I.edit + '</button>' +
      '<button data-act="more" title="Mais">' + I.dots + '</button>' +
    '</div>';
  if (!head && card.pinned) el.querySelector('.body').insertAdjacentHTML('afterbegin', '');
  return el;
}

feed.addEventListener('click', e => {
  const msgEl = e.target.closest('.msg'); if (!msgEl) return;
  const f = findCard(msgEl.dataset.id); if (!f) return;
  const card = f.card;
  const box = e.target.closest('input[data-line]');
  if (box){
    const lines = card.text.split('\n'), n = +box.dataset.line;
    lines[n] = lines[n].replace(/\[( |x|X)\]/, m => m === '[ ]' ? '[x]' : '[ ]');
    card.text = lines.join('\n'); save(); renderFeed({ keepScroll: true }); return;
  }
  const te = e.target.closest('.tbledit'); if (te){ e.stopPropagation(); editTable(card, +te.dataset.from, +te.dataset.to); return; }
  const sp = e.target.closest('.spoiler'); if (sp){ sp.classList.toggle('open'); return; }
  const pic = e.target.closest('img[data-img]'); if (pic && !msgEl.classList.contains('editing')){ openLightbox(pic.src, pic.dataset.img); return; }
  const fsv = e.target.closest('[data-fsave]'); if (fsv){ e.stopPropagation(); saveFileCopy(fsv.dataset.fsave, card); return; }
  const fl = e.target.closest('[data-file]'); if (fl && !msgEl.classList.contains('editing')){ openFile(fl.dataset.file, card); return; }
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  e.stopPropagation();
  msgAction(btn.dataset.act, card, btn);
});
feed.addEventListener('click', e => {
  if (!TOUCH) return;
  const gut = e.target.closest('.gut'); if (!gut) return;
  const f = findCard(gut.closest('.msg').dataset.id); if (f) msgMenu({ x: e.clientX, y: e.clientY }, f.card);
});
feed.addEventListener('dblclick', e => {
  const msgEl = e.target.closest('.msg');
  if (!msgEl || e.target.closest('a,input,.spoiler,.tools,img,.edit-box,.tbledit')) return;
  const f = findCard(msgEl.dataset.id); if (!f) return;
  getSelection().removeAllRanges();
  const tb = e.target.closest('.tbl'), te = tb && tb.querySelector('.tbledit');
  if (te) editTable(f.card, +te.dataset.from, +te.dataset.to); else editMsg(f.card);
});
feed.addEventListener('contextmenu', e => {
  const pic = e.target.closest('img[data-img]');
  if (pic && !pic.closest('.editing')){ e.preventDefault(); imgMenu({ x: e.clientX, y: e.clientY }, pic.src, pic.dataset.img); return; }
  const msgEl = e.target.closest('.msg'); if (!msgEl || msgEl.classList.contains('editing')) return;
  if (e.target.closest('textarea')) return;
  const sel = getSelection();
  if (!TOUCH && sel && !sel.isCollapsed && msgEl.contains(sel.anchorNode)) return; // deixa copiar texto selecionado
  e.preventDefault();
  const f = findCard(msgEl.dataset.id); if (f) msgMenu({ x: e.clientX, y: e.clientY }, f.card);
});

function msgAction(act, card, anchor){
  if (act === 'pin'){ card.pinned = !card.pinned; save(); renderAll({ keepScroll: true }); toast(card.pinned ? 'Nota fixada' : 'Nota desafixada'); }
  if (act === 'color') colorMenu(anchor, card.color, c => { card.color = c; save(); renderFeed({ keepScroll: true }); }, true);
  if (act === 'move') moveMenu(anchor, card.id);
  if (act === 'edit') editMsg(card);
  if (act === 'more') msgMenu(anchor, card);
  if (act === 'copy') copyText(card.text);
  if (act === 'img') pickImages(ids => { if (!ids.length) return; card.images = (card.images || []).concat(ids); setFileMeta(card); save(); renderFeed({ keepScroll: true }); });
  if (act === 'del') deleteMsg(card.id);
}
function deleteMsg(id){
  const f = findCard(id); if (!f) return;
  const snap = snapshot();
  f.col.cards.splice(f.idx, 1);
  save(); renderAll({ keepScroll: true });
  toast('Nota apagada', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
}
function moveCard(id, colId){
  const f = findCard(id); const target = findCol(colId);
  if (!f || !target || f.col === target) return;
  const snap = snapshot();
  f.col.cards.splice(f.idx, 1); insertByTime(target, f.card);
  save(); renderAll({ keepScroll: true });
  toast('Movida para #' + target.name, 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
}
async function copyText(text){
  try { await navigator.clipboard.writeText(text); toast('Texto copiado'); }
  catch(e){
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); toast('Texto copiado'); } catch(_){ toast('Não consegui copiar'); }
    t.remove();
  }
}
function jumpTo(id){
  pvLeave();
  const el = feed.querySelector('.msg[data-id="' + id + '"]'); if (!el) return;
  stick = false;
  el.scrollIntoView({ block: 'center' });
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}

document.addEventListener('click', e => {
  const b = e.target.closest('.copycode'); if (!b) return;
  e.stopPropagation();
  const code = b.parentElement.querySelector('code');
  copyText(code ? code.textContent : '');
  b.textContent = 'Copiado ✓'; setTimeout(() => { b.textContent = 'Copiar'; }, 1500);
}, true);
/* ---------------- Prévia de links (como no Discord) ---------------- */
const SAFE_URL = /^https?:\/\/[A-Za-z0-9\-._~:/?#\[\]@!$&'()*+,;=%]+$/;
function urlsOf(text){
  const clean = String(text).replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ').replace(/\|\|[\s\S]*?\|\|/g, ' ');
  const out = [];
  (clean.match(/https?:\/\/[^\s<>"'`|]+/g) || []).forEach(u => {
    u = u.replace(/[.,;:!?)\]}*_~]+$/, '');
    if (SAFE_URL.test(u) && u.length < 1500 && !out.includes(u)) out.push(u);
  });
  return out.slice(0, 3);
}
function pruneEmbeds(card){
  if (!card.embeds) return;
  const keep = urlsOf(card.text);
  Object.keys(card.embeds).forEach(u => { if (!keep.includes(u)) delete card.embeds[u]; });
}
function embedsHTML(card){
  if (!card.embeds) return '';
  return urlsOf(card.text).map(u => {
    const e = card.embeds[u];
    if (!e || e.failed || e.hidden) return '';
    const big = e.image && e.large;
    let host = ''; try { host = new URL(u).hostname.replace(/^www\./, ''); } catch(_){}
    return '<div class="embed' + (e.image && !big ? ' thumb' : '') + '" style="--ec:' + (/^#[0-9a-f]{3,8}$/i.test(e.color || '') ? e.color : 'var(--deep)') + '" data-url="' + esc(u) + '">' +
      '<div class="e-main">' +
        '<div class="e-site">' + esc(e.site || host) + '</div>' +
        (e.title ? '<a class="e-title" href="' + esc(u) + '">' + esc(e.title) + '</a>' : '') +
        (e.desc ? '<div class="e-desc">' + esc(e.desc) + '</div>' : '') +
        (big ? '<img class="e-img" src="' + esc(e.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') +
      '</div>' +
      (e.image && !big ? '<img class="e-thumb" src="' + esc(e.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') +
      '<button class="e-x" title="Remover prévia">' + I.x + '</button>' +
    '</div>';
  }).join('');
}
const embedQueue = [], embedBusy = new Set();
let embedRunning = 0;
function ensureEmbeds(card){
  if (!(NATIVE || IS_CAP) || !card || !card.text) return;
  const urls = urlsOf(card.text); if (!urls.length) return;
  card.embeds = card.embeds || {};
  urls.forEach(u => {
    const e = card.embeds[u];
    if (e && (!e.failed || Date.now() - (e.at || 0) < 86400000)) return;
    const key = card.id + ' ' + u;
    if (embedBusy.has(key)) return;
    embedBusy.add(key); embedQueue.push({ id: card.id, url: u, key });
  });
  pumpEmbeds();
}
function pumpEmbeds(){
  while (embedRunning < 2 && embedQueue.length){
    const job = embedQueue.shift(); embedRunning++;
    fetchPreview(job.url).then(meta => {
      const f = findCard(job.id); if (!f) return;
      f.card.embeds = f.card.embeds || {};
      f.card.embeds[job.url] = meta ? { ...meta, at: Date.now() } : { failed: true, at: Date.now() };
      save();
      if (meta && !editing && !searchTerm && state.view !== 'tasks' && f.col.id === state.active) renderFeed();
    }).finally(() => { embedRunning--; embedBusy.delete(job.key); pumpEmbeds(); });
  }
}
async function fetchPreview(url){
  if (IS_CAP){
    try {
      const r = await window.Capacitor.Plugins.CapacitorHttp.request({ url, method: 'GET', responseType: 'text', connectTimeout: 10000, readTimeout: 12000,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)', 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8' } });
      if (!r || r.status >= 400 || typeof r.data !== 'string') return null;
      return parsePreview(r.data.slice(0, 800000), url);
    } catch(e){ return null; }
  }
  const fs = Neutralino.filesystem, dir = NativeStore.base + '/tmp';
  const id = uid(), cfg = dir + '/' + id + '.cfg', out = dir + '/' + id + '.html';
  try {
    await NativeStore.mkdirp(dir);
    await fs.writeFile(cfg, 'url = "' + url + '"\n');
    const cmd = 'curl -sL --compressed --max-time 12 --max-redirs 5 --max-filesize 5000000 ' +
      '-A "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)" -H "Accept-Language: pt-BR,pt;q=0.9,en;q=0.8" ' +
      '-o "' + out + '" -K "' + cfg + '"';
    await Neutralino.os.execCommand(cmd);
    let html = '';
    try { html = await fs.readFile(out); } catch(e){ return null; }
    return parsePreview(html.slice(0, 800000), url);
  } catch(e){ return null; }
  finally { try { await fs.remove(cfg); } catch(e){} try { await fs.remove(out); } catch(e){} }
}
function parsePreview(html, url){
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const meta = (...keys) => {
    for (const k of keys){
      const el = doc.querySelector('meta[property="' + k + '"]') || doc.querySelector('meta[name="' + k + '"]');
      const v = el && (el.getAttribute('content') || '').trim();
      if (v) return v;
    }
    return '';
  };
  const clip = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
  const title = clip(meta('og:title', 'twitter:title') || (doc.querySelector('title') || {}).textContent || '', 200);
  const desc = clip(meta('og:description', 'twitter:description', 'description'), 300);
  let image = meta('og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src');
  try { if (image) image = new URL(image, url).href; } catch(e){ image = ''; }
  if (image && !/^https?:/i.test(image)) image = '';
  const card = meta('twitter:card'), w = parseInt(meta('og:image:width'), 10) || 0;
  const large = card === 'summary_large_image' || (card !== 'summary' && w >= 400);
  const site = clip(meta('og:site_name', 'application-name'), 60);
  const color = meta('theme-color');
  if (!title && !desc && !image) return null;
  return { title, desc, image, large, site, color };
}
feed.addEventListener('click', e => {
  const big = e.target.closest('.embed .e-img'); if (big){ e.stopPropagation(); openLightbox(big.src); return; }
  const x = e.target.closest('.embed .e-x'); if (!x) return;
  e.stopPropagation();
  const msgEl = x.closest('.msg'), f = msgEl && findCard(msgEl.dataset.id); if (!f) return;
  const u = x.closest('.embed').dataset.url;
  if (f.card.embeds && f.card.embeds[u]){ f.card.embeds[u].hidden = true; save(); renderFeed({ keepScroll: true }); }
}, true);

/* ---------------- Editar nota ---------------- */
let editing = null;
function autosize(ta){ if (!ta.value){ ta.style.height = ''; return; } ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, innerHeight * 0.45) + 'px'; }
function editMsg(card){
  if (editing) editing.finish(true);
  const el = feed.querySelector('.msg[data-id="' + card.id + '"]'); if (!el) return;
  el.classList.add('editing');
  const body = el.querySelector('.body');
  body.querySelectorAll('.md,.imgs,.files').forEach(n => n.remove());
  let imgs = (card.images || []).filter(id => IMG.has(id));
  const box = h('div', 'edit-box');
  box.innerHTML = '<textarea rows="1"></textarea><div class="thumbs"></div>';
  const hint = h('div', 'edit-hint');
  hint.innerHTML = 'Esc para <a data-x="cancel">cancelar</a> · Enter para <a data-x="save">salvar</a> · Ctrl + V cola imagem ou arquivo';
  body.append(box, hint);
  const ta = box.querySelector('textarea'), th = box.querySelector('.thumbs');
  ta.value = card.text;
  Object.entries(card.files || {}).forEach(([id, f]) => { if (!FMETA[id]) FMETA[id] = f; });
  const draw = () => { th.innerHTML = imgs.map(thumbHTML).join(''); };
  draw();
  [th, hint].forEach(n => n.addEventListener('mousedown', e => e.preventDefault()));
  th.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b){ imgs = imgs.filter(x => x !== b.dataset.rm); draw(); ta.focus(); } });
  hint.addEventListener('click', e => { const a = e.target.closest('[data-x]'); if (a) finish(a.dataset.x === 'save'); });
  ta.addEventListener('paste', async e => {
    const tbl = clipTable(e); if (tbl){ e.preventDefault(); insertAtCursor(ta, tbl); return; }
    const files = clipImages(e); if (!files.length) return;
    if (!e.clipboardData.types.includes('text/plain')) e.preventDefault();
    imgs = imgs.concat(await addFiles(files)); draw();
  });
  let done = false;
  function finish(commit){
    if (done) return; done = true; editing = null;
    if (commit){
      const v = ta.value.replace(/\s+$/, '');
      if (!v.trim() && !imgs.length){ deleteMsg(card.id); return; }
      if (v !== card.text || imgs.join() !== (card.images || []).join()){ card.text = v; card.images = imgs; setFileMeta(card); card.updated = Date.now(); pruneEmbeds(card); save(); }
    }
    hideBar();
    renderFeed({ keepScroll: true });
  }
  editing = { finish, id: card.id };
  ta.addEventListener('input', () => autosize(ta));
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !TOUCH){ e.preventDefault(); finish(true); }
    else if (e.key === 'Escape'){ e.preventDefault(); finish(false); }
  });
  ta.addEventListener('blur', () => setTimeout(() => {
    if (done || !document.hasFocus() || el.contains(document.activeElement)) return;
    if (document.activeElement && document.activeElement.closest('.fmtbar')) return;
    finish(true);
  }, 0));
  autosize(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  const r = el.getBoundingClientRect(), fr = feed.getBoundingClientRect();
  if (r.bottom > fr.bottom) el.scrollIntoView({ block: 'end' });
}

/* ---------------- Caixa de escrever ---------------- */
const ta = $('ta'), pendEl = $('pend');
function stashDraft(){ if (!state) return; drafts[state.active] = ta.value; saveDrafts(); }
// Rascunhos: ficam salvos neste computador mesmo se o Atom for fechado
let draftTimer = null, draftsMtime = 0;
const draftsPath = () => NativeStore.dataDir + '/rascunhos.json';
function draftsPayload(){
  const d = {}; Object.keys(drafts).forEach(k => { if (drafts[k] && drafts[k].trim()) d[k] = drafts[k]; });
  const p = {}; Object.keys(pending).forEach(k => { if (pending[k] && pending[k].length) p[k] = pending[k]; });
  const fm = {}; Object.values(p).flat().filter(isFile).forEach(id => { if (FMETA[id]) fm[id] = FMETA[id]; });
  return JSON.stringify({ drafts: d, pending: p, task: $('taskIn').value || '', ...(Object.keys(fm).length ? { fmeta: fm } : {}) });
}
function saveDrafts(now){
  clearTimeout(draftTimer);
  if (typeof Sync !== 'undefined' && draftsPayload() !== Sync.lastDrafts){ Sync.draftsDirty = true; scheduleSync(); }
  const write = async () => {
    const txt = draftsPayload();
    if (NATIVE){ try { await Neutralino.filesystem.writeFile(draftsPath(), txt); draftsMtime = (await Neutralino.filesystem.getStats(draftsPath())).modifiedAt; } catch(e){} }
    else if (IS_CAP){ try { await CapStore.write('atom/notas/rascunhos.json', txt); } catch(e){} }
    else { try { localStorage.setItem('atom.drafts', txt); } catch(e){} }
  };
  if (now) return write();
  draftTimer = setTimeout(write, 500);
}
async function loadDrafts(){
  let raw = null;
  if (NATIVE){ try { raw = await Neutralino.filesystem.readFile(draftsPath()); draftsMtime = (await Neutralino.filesystem.getStats(draftsPath())).modifiedAt; } catch(e){} }
  else if (IS_CAP){ raw = await CapStore.read('atom/notas/rascunhos.json'); }
  else { try { raw = localStorage.getItem('atom.drafts'); } catch(e){} }
  applyDraftsJSON(raw);
}
function applyDraftsJSON(raw){
  try {
    const o = JSON.parse(raw || '{}');
    Object.keys(drafts).forEach(k => delete drafts[k]);
    Object.assign(drafts, o.drafts || {});
    Object.keys(pending).forEach(k => delete pending[k]);
    Object.assign(FMETA, o.fmeta || {});
    Object.entries(o.pending || {}).forEach(([k, list]) => { pending[k] = (list || []).filter(id => IMG.has(id)); });
    if (o.task) $('taskIn').value = o.task;
  } catch(e){}
}
function loadDraft(){ ta.value = drafts[state.active] || ''; autosize(ta); drawPending(); }
function drawPending(){
  const list = pending[state.active] || [];
  pendEl.innerHTML = list.map(thumbHTML).join('');
}
function addPending(ids){ if (!ids.length) return; pending[state.active] = (pending[state.active] || []).concat(ids); drawPending(); renderSidebar(); saveDrafts(); ta.focus(); }
pendEl.addEventListener('mousedown', e => { if (e.target.closest('[data-rm]')) e.preventDefault(); });
pendEl.addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  pending[state.active] = (pending[state.active] || []).filter(x => x !== b.dataset.rm); drawPending(); saveDrafts(); ta.focus();
});
$('btnAttach').addEventListener('click', () => pickImages(addPending));
$('btnSend').addEventListener('click', () => { send(); ta.focus(); });
ta.addEventListener('input', () => {
  const had = !!(drafts[state.active] || '').trim();
  autosize(ta); drafts[state.active] = ta.value; saveDrafts();
  if (had !== !!ta.value.trim()) renderSidebar();
});
ta.addEventListener('paste', async e => {
  const tbl = clipTable(e); if (tbl){ e.preventDefault(); insertAtCursor(ta, tbl); return; }
  const files = clipImages(e); if (!files.length) return;
  if (!e.clipboardData.types.includes('text/plain')) e.preventDefault();
  addPending(await addFiles(files));
});
ta.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !TOUCH){ e.preventDefault(); send(); }
  else if (e.key === 'ArrowUp' && !ta.value && !(pending[state.active] || []).length){
    const col = activeCol(), last = col.cards[col.cards.length - 1];
    if (last){ e.preventDefault(); editMsg(last); }
  }
});
// guarda nome e tamanho dos anexos dentro da nota (é isso que vai para os outros aparelhos)
function setFileMeta(card){
  const f = {}; (card.images || []).filter(isFile).forEach(id => { const m = fileInfo(id, card); f[id] = { n: m.n, s: m.s || 0 }; });
  if (Object.keys(f).length) card.files = f; else delete card.files;
}
function send(){
  const text = ta.value.replace(/\s+$/, '');
  const imgs = pending[state.active] || [];
  if (!text.trim() && !imgs.length) return;
  const col = activeCol();
  const card = { id: uid(), text, images: imgs, created: Date.now() }; setFileMeta(card);
  col.cards.push(card);
  delete pending[state.active]; delete drafts[state.active]; saveDrafts();
  ta.value = ''; autosize(ta); drawPending(); hideBar();
  save(); renderAll({ toBottom: true });
  if (pvOn() && !pvSide()){ PV.sent = true; toast('Nota salva em #' + col.name, 'Ver', closePdf); }
}

/* ---------------- Arrastar ---------------- */
let drag = null;
const line = h('div', 'chan-line');
feed.addEventListener('dragstart', e => {
  const gut = e.target.closest && e.target.closest('.gut'); if (!gut) return;
  const msgEl = gut.closest('.msg');
  drag = { type: 'msg', id: msgEl.dataset.id };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', (findCard(drag.id) || {}).card ? findCard(drag.id).card.text : '');
  try { e.dataTransfer.setDragImage(msgEl, 30, 20); } catch(_){}
  msgEl.style.opacity = '.45';
});
document.addEventListener('dragend', () => {
  feed.querySelectorAll('.msg').forEach(m => m.style.opacity = '');
  chansEl.querySelectorAll('.drop,.dragging').forEach(c => c.classList.remove('drop', 'dragging'));
  line.remove(); drag = null;
});
chansEl.addEventListener('dragstart', e => {
  const c = e.target.closest('.chan'), k = e.target.closest('.cat');
  if (c) drag = { type: 'chan', id: c.dataset.id };
  else if (k) drag = { type: 'cat', id: k.dataset.cat };
  else return;
  const node = c || k;
  e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', node.textContent);
  requestAnimationFrame(() => node.classList.add('dragging'));
});
let dropTarget = null;
function clearDrop(){ chansEl.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); line.remove(); dropTarget = null; }
chansEl.addEventListener('dragover', e => {
  if (!drag) return;
  e.preventDefault();
  if (drag.type === 'msg'){
    const c = e.target.closest('.chan');
    chansEl.querySelectorAll('.drop').forEach(x => x !== c && x.classList.remove('drop'));
    if (c) c.classList.add('drop');
    return;
  }
  clearDrop();
  if (drag.type === 'cat'){
    const heads = [...chansEl.querySelectorAll('.cat:not(.dragging)')];
    const before = heads.find(it => { const r = it.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    if (before) chansEl.insertBefore(line, before); else chansEl.appendChild(line);
    dropTarget = { before: before ? before.dataset.cat : null };
    return;
  }
  // arrastando um tema
  const head = e.target.closest('.cat');
  if (head){ head.classList.add('drop'); dropTarget = { into: head.dataset.cat }; return; }
  const items = [...chansEl.children].filter(n => (n.classList.contains('chan') && !n.classList.contains('dragging')) || n.classList.contains('cat'));
  const next = items.find(it => { const r = it.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
  if (next) chansEl.insertBefore(line, next); else chansEl.appendChild(line);
  if (next && next.classList.contains('chan')) dropTarget = { beforeChan: next.dataset.id };
  else {
    // fim do grupo que vem antes deste ponto
    const prevHeads = items.filter(it => it.classList.contains('cat') && (!next || items.indexOf(it) < items.indexOf(next)));
    dropTarget = { endOf: prevHeads.length ? prevHeads[prevHeads.length - 1].dataset.cat : null };
  }
});
chansEl.addEventListener('dragleave', e => { if (!chansEl.contains(e.relatedTarget)){ chansEl.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); line.remove(); } });
chansEl.addEventListener('drop', e => {
  if (!drag) return;
  e.preventDefault();
  const d = drag, t = dropTarget; drag = null; clearDrop();
  if (d.type === 'msg'){ const c = e.target.closest('.chan'); if (c) moveCard(d.id, c.dataset.id); return; }
  if (!t) return;
  if (d.type === 'cat'){
    const cat = findCat(d.id); if (!cat || t.before === cat.id) return;
    state.categories.splice(state.categories.indexOf(cat), 1);
    const i = t.before ? state.categories.findIndex(c => c.id === t.before) : -1;
    state.categories.splice(i < 0 ? state.categories.length : i, 0, cat);
    save(); renderSidebar(); return;
  }
  const col = findCol(d.id); if (!col) return;
  if (t.beforeChan === col.id) return;
  state.columns.splice(state.columns.indexOf(col), 1);
  if (t.beforeChan){
    const ref = findCol(t.beforeChan);
    col.cat = ref.cat; state.columns.splice(state.columns.indexOf(ref), 0, col);
  } else {
    const catId = t.into !== undefined ? t.into : t.endOf;
    col.cat = catId || null; state.columns.push(col);
    const cat = catId && findCat(catId); if (cat) cat.collapsed = false;
  }
  save(); renderSidebar();
});
// Imagens vindas do computador
const mainEl = $('main');
let dropDepth = 0;
mainEl.addEventListener('dragenter', e => { if (!drag && hasFiles(e)){ dropDepth++; mainEl.classList.add('dropping'); } });
mainEl.addEventListener('dragleave', e => { if (!drag && hasFiles(e)){ dropDepth = Math.max(0, dropDepth - 1); if (!dropDepth) mainEl.classList.remove('dropping'); } });
mainEl.addEventListener('dragover', e => { if (!drag && hasFiles(e)) e.preventDefault(); });
mainEl.addEventListener('drop', async e => {
  if (drag || !hasFiles(e)) return;
  e.preventDefault(); dropDepth = 0; mainEl.classList.remove('dropping');
  const files = [...e.dataTransfer.files];
  const ids = await addFiles(files);
  if (editing){
    const f = findCard(editing.id);
    if (f){ editing.finish(true); f.card.images = (f.card.images || []).concat(ids); setFileMeta(f.card); save(); renderFeed({ keepScroll: true }); return; }
  }
  addPending(ids);
});
document.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
document.addEventListener('drop', e => { if (hasFiles(e)) e.preventDefault(); });

/* ---------------- Menus ---------------- */
let menu = null;
function closeMenu(){ if (menu){ menu.remove(); menu = null; } }
function openMenu(anchor, build){
  closeMenu();
  menu = h('div', 'menu');
  build(menu);
  const host = anchor instanceof Element && anchor.closest('dialog[open]');
  (host || document.body).appendChild(menu);
  menu.place = () => placeMenu(anchor); menu.place();
}
function placeMenu(anchor){
  const w = menu.offsetWidth, hh = menu.offsetHeight;
  let x, y;
  if (anchor instanceof Element){ const r = anchor.getBoundingClientRect(); x = r.right - w; y = r.bottom + 6; if (y + hh > innerHeight - 8) y = r.top - hh - 6; }
  else { x = anchor.x; y = anchor.y; if (y + hh > innerHeight - 8) y = anchor.y - hh; }
  menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
  menu.style.top = Math.max(8, Math.min(innerHeight - hh - 8, y)) + 'px';
}
function item(parent, icon, label, fn, cls){
  const b = h('button', cls || '');
  b.innerHTML = (icon || '') + '<span class="lbl"></span>'; b.querySelector('.lbl').textContent = label;
  b.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); fn(); });
  parent.appendChild(b); return b;
}
const sep = p => p.appendChild(h('div', 'sep'));
document.addEventListener('mousedown', e => { if (menu && !menu.contains(e.target)) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu) closeMenu(); });
const menuShift = () => { if (menu && menu.classList.contains('keep')) menu.place(); else closeMenu(); };
addEventListener('resize', menuShift);
feed.addEventListener('scroll', menuShift);

function swatches(parent, current, pick, allowNone){
  const s = h('div', 'swatches');
  (allowNone ? COLORS : COLORS.slice(1)).forEach(c => {
    const b = h('button', 'swatch' + (c ? '' : ' none') + ((current || '') === c ? ' sel' : ''));
    if (c) b.style.background = c;
    b.title = c ? 'Cor' : 'Sem cor';
    b.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); pick(c); });
    s.appendChild(b);
  });
  parent.appendChild(s);
}
function colorMenu(anchor, current, pick, allowNone){
  openMenu(anchor, m => { m.insertAdjacentHTML('beforeend', '<div class="mt">Cor</div>'); swatches(m, current, pick, allowNone); });
}
function moveMenu(anchor, cardId){
  const f = findCard(cardId); if (!f) return;
  openMenu(anchor, m => {
    m.insertAdjacentHTML('beforeend', '<div class="mt">Mover para</div>');
    state.columns.forEach(c => {
      if (c === f.col) return;
      const b = item(m, '<span class="dot" style="background:' + (c.color || 'var(--faint)') + '"></span>', '#' + c.name, () => moveCard(cardId, c.id));
    });
    if (state.columns.length < 2) m.insertAdjacentHTML('beforeend', '<div class="mt">Crie outro tema primeiro</div>');
  });
}
function msgMenu(anchor, card){
  openMenu(anchor, m => {
    item(m, I.edit, 'Editar', () => editMsg(card));
    item(m, I.pin, card.pinned ? 'Desafixar' : 'Fixar no topo do tema', () => msgAction('pin', card));
    item(m, I.image, 'Anexar imagem ou arquivo', () => msgAction('img', card));
    item(m, I_TABLE, 'Inserir tabela', () => addTableTo(card.id, anchor));
    item(m, I.copy, 'Copiar texto', () => copyText(card.text));
    sep(m);
    m.insertAdjacentHTML('beforeend', '<div class="mt">Cor da nota</div>');
    swatches(m, card.color, c => { card.color = c; save(); renderFeed({ keepScroll: true }); }, true);
    m.insertAdjacentHTML('beforeend', '<div class="mt">Mover para</div>');
    const cur = findCard(card.id).col;
    state.columns.forEach(c => { if (c !== cur) item(m, '<span class="dot" style="background:' + (c.color || 'var(--faint)') + '"></span>', '#' + c.name, () => moveCard(card.id, c.id)); });
    sep(m);
    item(m, I.trash, 'Apagar nota', () => deleteMsg(card.id), 'danger');
  });
}
function chanMenu(anchor, col){
  openMenu(anchor, m => {
    item(m, I.rename, 'Renomear', () => renameChannel(col));
    m.insertAdjacentHTML('beforeend', '<div class="mt">Cor do tema</div>');
    swatches(m, col.color, c => { col.color = c; save(); renderAll({ keepScroll: true }); }, false);
    m.insertAdjacentHTML('beforeend', '<div class="mt">Mover para a categoria</div>');
    const setCat = id => { col.cat = id; state.columns.splice(state.columns.indexOf(col), 1); state.columns.push(col); const k = id && findCat(id); if (k) k.collapsed = false; save(); renderSidebar(); };
    state.categories.forEach(k => { if (k.id !== col.cat) item(m, I.move, k.name, () => setCat(k.id)); });
    if (col.cat) item(m, I.move, 'Sem categoria', () => setCat(null));
    sep(m);
    item(m, I.trash, 'Excluir tema', () => deleteChannel(col), 'danger');
  });
}
function catMenu(anchor, cat){
  openMenu(anchor, m => {
    item(m, PLUS, 'Novo tema aqui', () => addChannel(cat.id));
    item(m, I.rename, 'Renomear categoria', () => renameCategory(cat));
    item(m, CHEV, cat.collapsed ? 'Abrir categoria' : 'Recolher categoria', () => { cat.collapsed = !cat.collapsed; save(); renderSidebar(); });
    sep(m);
    item(m, I.trash, 'Excluir categoria', () => deleteCategory(cat), 'danger');
  });
}

/* ---------------- Barra de formatação ---------------- */
const FMT = {
  bold: ['**', '**', 'Negrito (Ctrl + B)', '<b>B</b>'],
  italic: ['*', '*', 'Itálico (Ctrl + I)', '<i style="font-family:Georgia,serif">I</i>'],
  underline: ['__', '__', 'Sublinhado (Ctrl + U)', '<u>U</u>'],
  strike: ['~~', '~~', 'Riscado', '<s>S</s>'],
  mark: ['==', '==', 'Marca-texto', '<span class="fb-mark">A</span>'],
  spoiler: ['||', '||', 'Spoiler (esconder)', '<span class="fb-spoil"></span>'],
  code: ['`', '`', 'Código', '<span style="font-family:Cascadia Mono,Consolas,monospace;font-size:12px">&lt;/&gt;</span>']
};
const PREFIX = /^(\s*(?:[-*•] \[[ xX]\] |[-*•] |\d+[.)] |#{1,3} |-# |> )?)(.*?)(\s*)$/;
const runAt = (s, ch, fromEnd) => { let n = 0; if (fromEnd) { for (let i = s.length - 1; i >= 0 && s[i] === ch; i--) n++; } else { for (let i = 0; i < s.length && s[i] === ch; i++) n++; } return n; };
function isWrapped(before, after, open, close){
  if (open === '*'){ const r = runAt(before, '*', true), l = runAt(after, '*', false); return (r === 1 || r === 3) && (l === 1 || l === 3); }
  if (open === '**') return runAt(before, '*', true) >= 2 && runAt(after, '*', false) >= 2;
  return before.endsWith(open) && after.startsWith(close);
}
function trimSel(text, a, b){ while (a < b && /\s/.test(text[a])) a++; while (b > a && /\s/.test(text[b - 1])) b--; return [a, b]; }
function wrapOp(open, close){
  return (text, a, b) => {
    [a, b] = trimSel(text, a, b); if (a === b) return null;
    const before = text.slice(0, a), sel = text.slice(a, b), after = text.slice(b);
    if (isWrapped(before, after, open, close))
      return { text: before.slice(0, -open.length) + sel + after.slice(close.length), a: a - open.length, b: b - open.length };
    if (sel.length > open.length + close.length && sel.startsWith(open) && sel.endsWith(close) && !(open === '*' && sel.startsWith('**'))){
      const inner = sel.slice(open.length, sel.length - close.length);
      return { text: before + inner + after, a, b: a + inner.length };
    }
    const lines = sel.split('\n').map(l => { if (!l.trim()) return l; const m = l.match(PREFIX); return m[2] ? m[1] + open + m[2] + close + m[3] : l; }).join('\n');
    return { text: before + lines + after, a, b: a + lines.length };
  };
}
const COLOR_OPEN = new RegExp('\\{(' + TC_NAMES.join('|') + ')\\}$');
function colorOp(name){
  return (text, a, b) => {
    [a, b] = trimSel(text, a, b); if (a === b) return null;
    const before = text.slice(0, a), sel = text.slice(a, b), after = text.slice(b);
    const m = before.match(COLOR_OPEN);
    if (m && after.startsWith('{/}')){
      const pre = before.slice(0, -m[0].length);
      if (m[1] === name) return { text: pre + sel + after.slice(3), a: pre.length, b: pre.length + sel.length };
      const o = '{' + name + '}';
      return { text: pre + o + sel + after, a: pre.length + o.length, b: pre.length + o.length + sel.length };
    }
    return wrapOp('{' + name + '}', '{/}')(text, a, b);
  };
}
const CLEAN_RE = new RegExp('\\*\\*|__|~~|==|\\|\\||`|\\*|\\{(?:' + TC_NAMES.join('|') + ')\\}|\\{\\/\\}', 'g');
function clearOp(text, a, b){
  [a, b] = trimSel(text, a, b); if (a === b) return null;
  let before = text.slice(0, a), after = text.slice(b);
  const sel = text.slice(a, b).replace(CLEAN_RE, '');
  let changed = true;
  while (changed){
    changed = false;
    for (const [o, c] of [['**','**'],['__','__'],['~~','~~'],['==','=='],['||','||'],['`','`'],['*','*']]){
      if (before.endsWith(o) && after.startsWith(c)){ before = before.slice(0, -o.length); after = after.slice(c.length); changed = true; }
    }
    const m = before.match(COLOR_OPEN);
    if (m && after.startsWith('{/}')){ before = before.slice(0, -m[0].length); after = after.slice(3); changed = true; }
  }
  return { text: before + sel + after, a: before.length, b: before.length + sel.length };
}
const fbar = h('div', 'fmtbar');
fbar.innerHTML =
  Object.entries(FMT).map(([k, v]) => '<button data-f="' + k + '" title="' + v[2] + '">' + v[3] + '</button>').join('') +
  '<span class="fb-sep"></span>' +
  TCOLORS.map(c => '<button data-c="' + c[0] + '" title="' + c[0][0].toUpperCase() + c[0].slice(1) + '"><span class="fb-dot tc-' + c[0] + '"></span></button>').join('') +
  '<span class="fb-sep"></span><button data-f="clear" title="Tirar formatação">' + I.x + '</button>';
document.body.appendChild(fbar);
let fTarget = null, pointerDown = false, lastUp = null, fTimer;
fbar.addEventListener('mousedown', e => e.preventDefault());
fbar.addEventListener('pointerdown', e => e.stopPropagation());
function hideBar(){ fbar.classList.remove('on'); fTarget = null; }
function currentTarget(){
  const ae = document.activeElement;
  if (ae && ae.tagName === 'TEXTAREA' && ae.closest('.main') && ae.selectionStart !== ae.selectionEnd) return { kind: 'ta', el: ae };
  const s = getSelection();
  if (s && !s.isCollapsed && s.rangeCount){
    const r = s.getRangeAt(0);
    const node = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    const mdEl = node && node.closest('.msg .md');
    if (mdEl && !mdEl.closest('.editing') && s.toString().trim()) return { kind: 'msg', id: mdEl.closest('.msg').dataset.id, text: s.toString(), rect: r.getBoundingClientRect() };
  }
  return null;
}
function placeBar(){
  const t = currentTarget();
  if (!t){ hideBar(); return; }
  fTarget = t; fbar.classList.add('on');
  let x, y;
  if (t.kind === 'msg'){ x = t.rect.left + t.rect.width / 2; y = t.rect.top; }
  else if (lastUp && Date.now() - lastUp.t < 1500 && t.el.contains(lastUp.el)){ x = lastUp.x; y = lastUp.y - 14; }
  else { const r = t.el.getBoundingClientRect(); x = r.left + Math.min(r.width / 2, 240); y = r.top; }
  const w = fbar.offsetWidth, hh = fbar.offsetHeight;
  let top = y - hh - 10; if (top < 8) top = y + 28;
  fbar.style.top = top + 'px';
  fbar.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
}
const scheduleBar = ms => { clearTimeout(fTimer); fTimer = setTimeout(placeBar, ms); };
document.addEventListener('pointerdown', () => { pointerDown = true; });
document.addEventListener('pointerup', e => { pointerDown = false; lastUp = { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target }; scheduleBar(10); });
document.addEventListener('selectionchange', () => {
  if (!currentTarget()){ clearTimeout(fTimer); hideBar(); return; }
  if (!pointerDown) scheduleBar(220);
});
feed.addEventListener('scroll', hideBar);
function applyToTextarea(t, op){
  const r = op(t.value, t.selectionStart, t.selectionEnd); if (!r) return;
  t.focus(); t.select();
  let ok = false;
  try { ok = document.execCommand('insertText', false, r.text); } catch(e){}
  if (!ok || t.value !== r.text){ t.value = r.text; t.dispatchEvent(new Event('input')); }
  t.setSelectionRange(r.a, r.b);
  autosize(t);
}
function applyFormat(op){
  const t = fTarget || currentTarget(); if (!t) return;
  if (t.kind === 'ta'){ applyToTextarea(t.el, op); scheduleBar(30); return; }
  const f = findCard(t.id); if (!f) return;
  const src = f.card.text, sel = t.text.trim(), i = src.indexOf(sel);
  if (i < 0 || src.indexOf(sel, i + 1) > -1){
    hideBar(); editMsg(f.card); toast('Selecione o trecho de novo aqui e escolha o formato'); return;
  }
  const r = op(src, i, i + sel.length); if (!r) return;
  f.card.text = r.text; f.card.updated = Date.now();
  getSelection().removeAllRanges(); hideBar();
  save(); renderFeed({ keepScroll: true });
}
fbar.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) applyFormat(colorOp(b.dataset.c));
  else if (b.dataset.f === 'clear') applyFormat(clearOp);
  else { const m = FMT[b.dataset.f]; applyFormat(wrapOp(m[0], m[1])); }
});
mainEl.addEventListener('keydown', e => {
  if (e.target.tagName !== 'TEXTAREA' || !(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = { b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()];
  if (!k) return;
  e.preventDefault();
  if (e.target.selectionStart !== e.target.selectionEnd) applyToTextarea(e.target, wrapOp(FMT[k][0], FMT[k][1]));
});

/* ---------------- Busca ---------------- */
const q = $('q');
let searchTimer;
q.addEventListener('input', () => {
  if (q.value) pvLeave();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const v = q.value.trim();
    if (v === searchTerm) return;
    searchTerm = v; closePins();
    renderAll({ toBottom: !v });
  }, 120);
});
q.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ q.value = ''; searchTerm = ''; renderAll({ toBottom: true }); ta.focus(); }
  if (e.key === 'Enter'){ const first = feed.querySelector('.result'); if (first) first.click(); }
});
function renderResults(){
  const term = norm(searchTerm), hits = [];
  state.columns.forEach(col => col.cards.forEach(card => { if (norm(card.text + ' ' + Object.values(card.files || {}).map(f => f.n).join(' ')).includes(term)) hits.push({ col, card }); }));
  hits.sort((a, b) => (b.card.created || 0) - (a.card.created || 0));
  const head = h('div', 'results-head');
  head.textContent = hits.length ? hits.length + (hits.length === 1 ? ' nota encontrada' : ' notas encontradas') : '';
  feed.appendChild(head);
  if (!hits.length){ const e = h('div', 'empty'); e.textContent = 'Nada encontrado para "' + searchTerm + '".'; feed.appendChild(e); return; }
  hits.slice(0, 200).forEach(({ col, card }) => {
    const r = h('div', 'result');
    r.style.setProperty('--c', col.color || 'var(--ink)');
    r.innerHTML = '<div class="rmeta"><b>#' + esc(col.name) + '</b>' + (card.created ? '<span>' + stamp(new Date(card.created)) + '</span>' : '') + (card.pinned ? '<span>📌</span>' : '') + '</div><div class="md">' + md(card.text) + '</div>' + attachHTML(card);
    r.addEventListener('click', e => { if (e.target.closest('a')) return; openChannel(col.id, { focusId: card.id }); });
    feed.appendChild(r);
  });
  feed.scrollTop = 0;
}

/* ---------------- Tarefas (agenda) ---------------- */
const isoDay = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayISO = () => isoDay(new Date());
const addDaysISO = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
function dueLabel(iso){
  if (!iso) return '';
  const t = todayISO();
  if (iso === t) return 'hoje';
  if (iso === addDaysISO(1)) return 'amanhã';
  if (iso === addDaysISO(-1)) return 'ontem';
  const d = new Date(iso + 'T12:00:00');
  const w = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  return w + ', ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + (d.getFullYear() !== new Date().getFullYear() ? '/' + d.getFullYear() : '');
}
function taskStats(list){
  list = list || state.tasks; const t = todayISO();
  const done = list.filter(x => x.done).length;
  const prog = x => x.done ? 1 : x.subs && x.subs.length ? x.subs.filter(y => y.done).length / x.subs.length : 0;
  const sum = list.reduce((a, x) => a + prog(x), 0);
  return { total: list.length, done, pct: list.length ? Math.round(sum / list.length * 100) : 0,
    today: list.filter(x => !x.done && x.due === t).length, late: list.filter(x => !x.done && x.due && x.due < t).length };
}
// Progresso por período: a tarefa conta na data marcada; sem data, conta no dia em que foi criada
function taskPeriods(){
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const sem = m < 6 ? 0 : 1;
  const ranges = [
    { key: 'week', label: 'Semana', from: isoDay(mon), to: isoDay(sun) },
    { key: 'month', label: now.toLocaleDateString('pt-BR', { month: 'long' }).replace(/^./, c => c.toUpperCase()), from: isoDay(new Date(y, m, 1)), to: isoDay(new Date(y, m + 1, 0)) },
    { key: 'sem', label: (sem + 1) + 'º semestre', from: isoDay(new Date(y, sem * 6, 1)), to: isoDay(new Date(y, sem * 6 + 6, 0)) }
  ];
  const dayOf = x => x.due || (x.created ? isoDay(new Date(x.created)) : '');
  return ranges.map(r => ({ ...r, st: taskStats(state.tasks.filter(x => { const d = dayOf(x); return d && d >= r.from && d <= r.to; })) }));
}
function periodsHTML(){
  return '<div class="tperiods">' + taskPeriods().map(p =>
    '<div class="tper' + (p.st.total ? '' : ' none') + '" title="' + esc(p.label) + ': ' + (p.st.total ? p.st.done + ' de ' + p.st.total + ' feitas' : 'nenhuma tarefa') + '">' +
      '<div class="tpl"><span>' + esc(p.label) + '</span><b>' + (p.st.total ? p.st.pct + '%' : '–') + '</b></div>' +
      '<div class="tbar"><div class="tfill" style="width:' + p.st.pct + '%"></div></div>' +
      '<small>' + (p.st.total ? p.st.done + ' de ' + p.st.total : 'sem tarefas') + '</small>' +
    '</div>').join('') + '</div>';
}
function renderTaskCard(){
  const st = taskStats();
  $('tpct').textContent = st.pct + '%';
  $('tfill').style.width = st.pct + '%';
  let sub = st.total ? st.done + ' de ' + st.total + ' feitas' : 'Nada por aqui ainda';
  if (st.late) sub += ' · ' + st.late + ' atrasada' + (st.late > 1 ? 's' : '');
  else if (st.today) sub += ' · ' + st.today + ' para hoje';
  $('tsub').textContent = sub;
  $('tsub').classList.toggle('late', !!st.late);
  $('tcard').classList.toggle('active', state.view === 'tasks' && !searchTerm);
}
function openTasks(){
  pvLeave();
  stashDraft();
  state.view = 'tasks'; save();
  if (searchTerm){ searchTerm = ''; $('q').value = ''; }
  $('app').classList.remove('show-side'); closePins();
  renderAll();
  if (!matchMedia('(hover:none)').matches) $('taskIn').focus();
}
$('tcard').addEventListener('click', openTasks);

function renderTasks(){
  const t = todayISO(), tm = addDaysISO(1);
  const list = state.tasks;
  const groups = [
    { key: 'late', title: 'Atrasadas', cls: 'late', items: list.filter(x => !x.done && x.due && x.due < t) },
    { key: 'today', title: 'Hoje', items: list.filter(x => x.due === t) },
    { key: 'tomorrow', title: 'Amanhã', items: list.filter(x => x.due === tm) },
    { key: 'next', title: 'Próximos dias', items: list.filter(x => x.due && x.due > tm).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0) },
    { key: 'nodate', title: 'Sem data', items: list.filter(x => !x.due) },
    { key: 'past', title: 'Feitas em dias anteriores', cls: 'past', items: list.filter(x => x.done && x.due && x.due < t) }
  ];
  const wrap = h('div', 'tasks');
  const st = taskStats();
  const head = h('div', 'thead');
  head.innerHTML = '<div class="tbig"><span class="ttitle">Tarefas</span></div><div class="tbar"><div class="tfill" style="width:' + st.pct + '%"></div></div>' +
    '<div class="tline"><span class="tsub">' + (st.total ? st.done + ' de ' + st.total + ' feitas' : 'Escreva lá embaixo o que você precisa fazer') + '</span><div class="tright">' + (st.done ? '<button class="tclear" id="tclear">Limpar feitas</button>' : '') + '<span class="tpct">' + st.pct + '%</span></div></div>' + (st.total ? periodsHTML() : '');
  wrap.appendChild(head);
  if (!list.length){
    const e = h('div', 'empty'); e.innerHTML = 'Nenhuma tarefa ainda.<br>Escreva na caixa lá embaixo e aperte Enter.'; wrap.appendChild(e);
  }
  groups.forEach(g => {
    if (!g.items.length) return;
    const sec = h('div', 'tsec' + (g.cls ? ' ' + g.cls : ''));
    const pending = g.items.filter(x => !x.done).length;
    sec.innerHTML = '<span>' + g.title + '</span><small>' + (g.key === 'past' ? g.items.length : pending ? pending + ' pendente' + (pending > 1 ? 's' : '') : 'tudo feito ✓') + '</small>';
    wrap.appendChild(sec);
    g.items.forEach(task => {
      wrap.appendChild(taskRow(task, g.key));
      if ((task.subs.length && task.open) || addingSub === task.id) wrap.appendChild(subList(task));
    });
  });
  feed.appendChild(wrap);
  const c = $('tclear');
  if (c) c.addEventListener('click', () => {
    const snap = snapshot(), n = state.tasks.filter(x => x.done).length;
    state.tasks = state.tasks.filter(x => !x.done); save(); renderAll({ keepScroll: true });
    toast(n + ' tarefa(s) feita(s) removida(s)', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
  });
}
const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
let addingSub = null;
const CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const STEP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v10a3 3 0 0 0 3 3h9M14 13l4 4-4 4"/></svg>';
function setTaskDone(task, v){
  task.done = v; task.doneAt = v ? Date.now() : 0;
  task.subs.forEach(x => x.done = v);
}
function afterTaskChange(delay){
  save(); renderTaskCard(); renderTop();
  setTimeout(() => renderFeed({ keepScroll: true }), delay || 0);
}
function startAddSub(task){
  addingSub = task.id; task.open = true;
  renderFeed({ keepScroll: true });
  const inp = feed.querySelector('.subadd input'); if (inp) inp.focus();
}
function taskRow(task, group){
  if (!Array.isArray(task.subs)) task.subs = [];
  const el = h('div', 'task' + (task.done ? ' done' : '') + (task.subs.length ? ' parent' : ''));
  el.dataset.id = task.id;
  const late = !task.done && task.due && task.due < todayISO();
  const showDate = task.due && (group === 'next' || group === 'late' || group === 'past');
  const nd = task.subs.filter(x => x.done).length, nt = task.subs.length;
  el.innerHTML =
    (nt ? '<button class="tfold' + (task.open ? ' open' : '') + '" title="' + (task.open ? 'Esconder etapas' : 'Mostrar etapas') + '">' + CHEV_R + '</button>' : '<span class="tfold-space"></span>') +
    '<button class="tchk" title="' + (task.done ? 'Desmarcar' : 'Marcar como feita') + '">' + CHECK + '</button>' +
    '<div class="ttext">' + inline(task.text) + '</div>' +
    (nt ? '<span class="tsteps' + (nd === nt ? ' all' : '') + '"><span class="tmini"><span style="width:' + Math.round(nd / nt * 100) + '%"></span></span>' + nd + '/' + nt + '</span>' : '') +
    (showDate ? '<span class="tdue' + (late ? ' late' : '') + '">' + dueLabel(task.due) + '</span>' : '') +
    '<div class="ttools"><button data-t="sub" title="Adicionar etapa">' + STEP + '</button><button data-t="date" title="Data">' + CAL + '</button><button data-t="edit" title="Editar">' + I.edit + '</button><button data-t="del" class="danger" title="Apagar">' + I.trash + '</button></div>';
  const fold = el.querySelector('.tfold');
  if (fold) fold.addEventListener('click', e => { e.stopPropagation(); task.open = !task.open; save(); renderFeed({ keepScroll: true }); });
  el.querySelector('.tchk').addEventListener('click', e => {
    e.stopPropagation();
    setTaskDone(task, !task.done);
    el.classList.toggle('done', task.done);
    if (task.done) el.classList.add('pop');
    afterTaskChange(task.done ? 420 : 0);
  });
  el.querySelector('[data-t="del"]').addEventListener('click', e => {
    e.stopPropagation();
    const snap = snapshot();
    state.tasks = state.tasks.filter(x => x !== task); save(); renderAll({ keepScroll: true });
    toast(nt ? 'Tarefa e suas ' + nt + ' etapas apagadas' : 'Tarefa apagada', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
  });
  el.querySelector('[data-t="sub"]').addEventListener('click', e => { e.stopPropagation(); startAddSub(task); });
  el.querySelector('[data-t="date"]').addEventListener('click', e => { e.stopPropagation(); dateMenu(e.currentTarget, task.due, v => { task.due = v; save(); renderAll({ keepScroll: true }); }); });
  el.querySelector('[data-t="edit"]').addEventListener('click', e => { e.stopPropagation(); editTask(el, task); });
  el.querySelector('.ttext').addEventListener('dblclick', () => editTask(el, task));
  el.addEventListener('contextmenu', e => {
    e.preventDefault();
    openMenu({ x: e.clientX, y: e.clientY }, m => {
      item(m, STEP, 'Adicionar etapa', () => startAddSub(task));
      item(m, I.edit, 'Editar', () => editTask(el, task));
      item(m, CAL, 'Mudar a data…', () => dateMenu({ x: e.clientX, y: e.clientY }, task.due, v => { task.due = v; save(); renderAll({ keepScroll: true }); }));
      item(m, I.copy, 'Copiar texto', () => copyText(task.text + (nt ? '\n' + task.subs.map(x => (x.done ? '- [x] ' : '- [ ] ') + x.text).join('\n') : '')));
      sep(m);
      item(m, I.trash, 'Apagar tarefa', () => el.querySelector('[data-t="del"]').click(), 'danger');
    });
  });
  return el;
}
function subList(task){
  const box = h('div', 'subs');
  task.subs.forEach(sub => box.appendChild(subRow(task, sub)));
  const add = h('div', 'subadd');
  if (addingSub === task.id){
    add.innerHTML = '<span class="sbullet"></span><input type="text" placeholder="Escreva a etapa e aperte Enter (Esc para terminar)">';
    const inp = add.querySelector('input');
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing){
        e.preventDefault();
        const v = inp.value.trim(); if (!v) { addingSub = null; renderFeed({ keepScroll: true }); return; }
        task.subs.push({ id: uid(), text: v, done: false });
        if (task.done){ task.done = false; task.doneAt = 0; }
        save(); renderTaskCard(); renderTop(); renderFeed({ keepScroll: true });
        const again = feed.querySelector('.subadd input'); if (again) again.focus();
      } else if (e.key === 'Escape'){ e.preventDefault(); addingSub = null; renderFeed({ keepScroll: true }); }
    });
    inp.addEventListener('blur', () => setTimeout(() => {
      if (addingSub !== task.id || document.activeElement === feed.querySelector('.subadd input')) return;
      const v = inp.value.trim();
      if (v){ task.subs.push({ id: uid(), text: v, done: false }); save(); renderTaskCard(); renderTop(); }
      addingSub = null; renderFeed({ keepScroll: true });
    }, 120));
  } else {
    add.innerHTML = '<button class="subnew">+ Adicionar etapa</button>';
    add.querySelector('button').addEventListener('click', () => startAddSub(task));
  }
  box.appendChild(add);
  return box;
}
function subRow(task, sub){
  const el = h('div', 'sub' + (sub.done ? ' done' : ''));
  el.innerHTML = '<button class="tchk small" title="' + (sub.done ? 'Desmarcar' : 'Marcar etapa como feita') + '">' + CHECK + '</button><div class="ttext">' + inline(sub.text) + '</div>' +
    '<div class="ttools"><button data-t="edit" title="Editar">' + I.edit + '</button><button data-t="del" class="danger" title="Apagar etapa">' + I.trash + '</button></div>';
  el.querySelector('.tchk').addEventListener('click', e => {
    e.stopPropagation();
    sub.done = !sub.done;
    el.classList.toggle('done', sub.done);
    if (sub.done) el.classList.add('pop');
    const all = task.subs.every(x => x.done);
    if (all && !task.done){ task.done = true; task.doneAt = Date.now(); toast('Todas as etapas feitas: "' + task.text + '" concluída ✓'); }
    else if (!all && task.done){ task.done = false; task.doneAt = 0; }
    afterTaskChange(sub.done ? 300 : 0);
  });
  el.querySelector('[data-t="del"]').addEventListener('click', e => {
    e.stopPropagation();
    const snap = snapshot();
    task.subs = task.subs.filter(x => x !== sub);
    if (task.subs.length && task.subs.every(x => x.done)){ task.done = true; task.doneAt = task.doneAt || Date.now(); }
    save(); renderAll({ keepScroll: true });
    toast('Etapa apagada', 'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ keepScroll: true }); });
  });
  const edit = () => editTask(el, sub);
  el.querySelector('[data-t="edit"]').addEventListener('click', e => { e.stopPropagation(); edit(); });
  el.querySelector('.ttext').addEventListener('dblclick', edit);
  el.addEventListener('contextmenu', e => {
    e.preventDefault(); e.stopPropagation();
    openMenu({ x: e.clientX, y: e.clientY }, m => {
      item(m, I.edit, 'Editar etapa', edit);
      item(m, STEP, 'Adicionar outra etapa', () => startAddSub(task));
      sep(m);
      item(m, I.trash, 'Apagar etapa', () => el.querySelector('[data-t="del"]').click(), 'danger');
    });
  });
  return el;
}
function editTask(el, task){
  const box = el.querySelector('.ttext'); if (!box || el.classList.contains('editing')) return;
  el.classList.add('editing');
  const inp = h('input', 'tedit'); inp.type = 'text'; inp.value = task.text;
  box.replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const end = ok => {
    if (done) return; done = true;
    const v = inp.value.trim();
    if (ok && v && v !== task.text){ task.text = v; save(); }
    renderFeed({ keepScroll: true });
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); end(true); } if (e.key === 'Escape'){ e.preventDefault(); end(false); } });
  inp.addEventListener('blur', () => end(true));
}
function pickDate(current, cb){
  const inp = h('input'); inp.type = 'date'; inp.value = current || todayISO();
  inp.style.cssText = 'position:fixed;left:50%;top:40%;opacity:0;width:1px;height:1px;pointer-events:none';
  document.body.appendChild(inp);
  inp.addEventListener('change', () => { if (inp.value) cb(inp.value); inp.remove(); });
  inp.addEventListener('blur', () => setTimeout(() => inp.remove(), 300));
  try { inp.showPicker(); } catch(e){ inp.style.cssText = ''; inp.focus(); }
}
function dateMenu(anchor, current, cb){
  openMenu(anchor, m => {
    m.insertAdjacentHTML('beforeend', '<div class="mt">Data da tarefa</div>');
    item(m, CAL, 'Hoje', () => cb(todayISO()));
    item(m, CAL, 'Amanhã', () => cb(addDaysISO(1)));
    item(m, CAL, 'Próxima semana', () => cb(addDaysISO(7)));
    item(m, CAL, 'Escolher no calendário…', () => pickDate(current, cb));
    if (current){ sep(m); item(m, I.x, 'Tirar a data', () => cb('')); }
  });
}
// Caixa de adicionar tarefa
let newDue = '';
function drawNewDue(){
  $('taskDue').textContent = newDue ? dueLabel(newDue) : 'Sem data';
  $('taskDue').classList.toggle('set', !!newDue);
}
$('taskDue').addEventListener('click', e => { e.stopPropagation(); dateMenu($('taskDue'), newDue, v => { newDue = v; drawNewDue(); $('taskIn').focus(); }); });
$('taskIn').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  const v = $('taskIn').value.trim(); if (!v) return;
  state.tasks.push({ id: uid(), text: v, done: false, due: newDue, created: Date.now(), doneAt: 0, open: true, subs: [] });
  $('taskIn').value = ''; newDue = ''; drawNewDue(); saveDrafts();
  save(); renderAll({ toBottom: true });
});
$('taskIn').addEventListener('input', () => saveDrafts());
$('taskAdd').addEventListener('click', () => { $('taskIn').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); $('taskIn').focus(); });
drawNewDue();
// Virou o dia com o Atom aberto: atualiza "hoje" e "atrasadas"
let lastDay = todayISO();
setInterval(() => { if (todayISO() !== lastDay){ lastDay = todayISO(); if (state) { renderTaskCard(); if (state.view === 'tasks') renderAll({ keepScroll: true }); drawNewDue(); } } }, 60000);

/* ---------------- Fixadas ---------------- */
const pinsEl = $('pins');
function closePins(){ pinsEl.classList.remove('on'); $('btnPins').classList.remove('on'); }
$('btnPins').addEventListener('click', e => {
  e.stopPropagation();
  if (pinsEl.classList.contains('on')){ closePins(); return; }
  const col = activeCol(), list = col.cards.filter(c => c.pinned);
  pinsEl.innerHTML = '<h3>📌 Fixadas em #' + esc(col.name) + '</h3>' + (list.length ? '' : '<div class="empty" style="padding:30px 16px">Nenhuma nota fixada ainda.<br>Passe o mouse numa nota e clique no alfinete.</div>');
  list.forEach(card => {
    const r = h('div', 'result');
    r.innerHTML = '<div class="rmeta">' + (card.created ? stamp(new Date(card.created)) : '') + '</div><div class="md">' + md(card.text) + '</div>' + attachHTML(card);
    r.addEventListener('click', () => { closePins(); jumpTo(card.id); });
    pinsEl.appendChild(r);
  });
  pinsEl.classList.add('on'); $('btnPins').classList.add('on');
});
document.addEventListener('mousedown', e => { if (pinsEl.classList.contains('on') && !pinsEl.contains(e.target) && !e.target.closest('#btnPins')) closePins(); });

/* ---------------- Toast ---------------- */
let toastTimer;
function toast(msg, actLabel, act){
  const t = $('toast'), b = $('toastAct');
  $('toastMsg').textContent = msg;
  b.style.display = actLabel ? '' : 'none'; b.textContent = actLabel || '';
  b.onclick = () => { t.classList.remove('on'); act && act(); };
  t.classList.add('on'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), actLabel ? 6000 : 2200);
}

/* ---------------- Tema claro/escuro ---------------- */
function applyTheme(){
  const t = settings.theme || 'dark';
  if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  document.querySelectorAll('#setTheme button').forEach(b => b.classList.toggle('sel', b.dataset.v === t));
}
$('btnTheme').addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  settings.theme = cur === 'dark' ? 'light' : 'dark'; applyTheme(); saveSettings();
});

/* ---------------- Diálogos ---------------- */
/* ---------------- Tabelas: seletor de quadradinhos e editor ---------------- */
const I_TABLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.8h17M3.5 14.6h17M9.3 9.8v9.7M14.9 9.8v9.7"/></svg>';
function pickTable(anchor, cb){
  const W = 10, H = 8;
  openMenu(anchor, m => {
    m.classList.add('keep');
    m.innerHTML = '<div class="mt tplabel">Inserir tabela</div><div class="tpgrid" tabindex="0" aria-label="Escolha o tamanho da tabela">' + '<i></i>'.repeat(W * H) + '</div>';
    const g = m.querySelector('.tpgrid'), lab = m.querySelector('.tplabel'), cells = [...g.children];
    let c = 0, r = 0;
    const paint = (nc, nr) => {
      c = nc; r = nr;
      cells.forEach((x, k) => x.classList.toggle('on', k % W < c && Math.floor(k / W) < r));
      lab.textContent = c ? c + (c > 1 ? ' colunas' : ' coluna') + ' × ' + r + (r > 1 ? ' linhas' : ' linha') : 'Inserir tabela';
    };
    const at = e => {
      const b = g.getBoundingClientRect();
      if (e.clientX < b.left - 14 || e.clientX > b.right + 14 || e.clientY < b.top - 14 || e.clientY > b.bottom + 14) return paint(0, 0);
      const f = (v, a, len, n) => Math.max(1, Math.min(n, Math.ceil((v - a) / len * n)));
      paint(f(e.clientX, b.left, b.width, W), f(e.clientY, b.top, b.height, H));
    };
    const go = () => { if (!c) return; const a = c, b = r; closeMenu(); cb(b, a); };
    m.addEventListener('mousedown', e => e.preventDefault());
    g.addEventListener('pointerdown', e => { try { g.setPointerCapture(e.pointerId); } catch(_){} at(e); });
    g.addEventListener('pointermove', at);
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') paint(0, 0); });
    g.addEventListener('pointerup', e => { at(e); if (c) setTimeout(go, 0); });
    g.addEventListener('keydown', e => {
      const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (k){ e.preventDefault(); paint(Math.max(1, Math.min(W, c + k[0])), Math.max(1, Math.min(H, r + k[1]))); }
      else if (e.key === 'Enter'){ e.preventDefault(); go(); }
    });
  });
}

const TE = { rows: [], al: [], hist: [], start: '', cur: [0, 0], opt: null };
const teJSON = () => JSON.stringify([TE.rows, TE.al]);
const teOpen = () => $('dlgTable').open;
function tblParse(raw){
  const L = raw.split('\n'), rows = [tblRow(L[0]), ...L.slice(2).map(tblRow)];
  const w = Math.max(...rows.map(r => r.length)), al = tblRow(L[1]).map(tblAlign);
  return { rows: rows.map(r => Array.from({ length: w }, (x, k) => r[k] || '')), al: Array.from({ length: w }, (x, k) => al[k] || '') };
}
function tblMd(rows, al){
  const line = r => '| ' + r.map(c => mdCell(c)).join(' | ') + ' |';
  const seps = al.map(a => a === 'center' ? ':---:' : a === 'right' ? '---:' : '---');
  return [line(rows[0]), '| ' + seps.join(' | ') + ' |', ...rows.slice(1).map(line)].join('\n');
}
// opt: { title, ok, alt, onOk(md), onAlt(md) }
function openTableEditor(rows, al, opt){
  Object.assign(TE, { rows, al, hist: [], cur: [0, 0], opt });
  TE.start = teJSON();
  $('teTitle').textContent = opt.title; $('teOk').textContent = opt.ok;
  $('teAlt').hidden = !opt.alt; $('teAlt').textContent = opt.alt || '';
  $('dlgTable').showModal(); teDraw(); teFocus(0, 0);
}
function teDraw(){
  const { rows, al } = TE, w = al.length;
  $('teRows').textContent = rows.length; $('teCols').textContent = w;
  $('teUndo').disabled = !TE.hist.length;
  $('teGrid').innerHTML = '<table><thead><tr><td class="tecorner"></td>' +
    al.map((x, c) => '<td class="tehc"><button data-col="' + c + '" title="Opções da coluna" aria-label="Opções da coluna ' + (c + 1) + '">⋯</button></td>').join('') + '<td></td></tr></thead><tbody>' +
    rows.map((r, i) => '<tr class="' + (i ? '' : 'tehead') + '"><td class="tehr"><button data-row="' + i + '" title="Opções da linha" aria-label="Opções da linha ' + (i + 1) + '">⋮</button></td>' +
      r.map((v, c) => '<td class="tecell"><textarea rows="1" spellcheck="true" data-r="' + i + '" data-c="' + c + '" style="text-align:' + (al[c] || 'left') + '"' + (i ? '' : ' placeholder="Título"') + '>' + esc(v) + '</textarea></td>').join('') +
      (i ? '' : '<td class="teaddc" rowspan="' + rows.length + '"><button id="teAddC" title="Adicionar coluna" aria-label="Adicionar coluna">+</button></td>') + '</tr>').join('') +
    '<tr><td></td><td class="teaddr" colspan="' + w + '"><button id="teAddR" title="Adicionar linha" aria-label="Adicionar linha">+</button></td></tr></tbody></table>';
  $('teGrid').querySelectorAll('textarea').forEach(teSize);
}
function teSize(t){ t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function teFocus(r, c){
  const t = $('teGrid').querySelector('textarea[data-r="' + r + '"][data-c="' + c + '"]'); if (!t) return;
  t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
// toda mudança de estrutura passa por aqui, para o Desfazer funcionar
function teDo(fn, focus){
  TE.hist.push(teJSON()); if (TE.hist.length > 60) TE.hist.shift();
  fn(TE.rows, TE.al); teDraw();
  const [r, c] = focus || TE.cur; teFocus(Math.min(r, TE.rows.length - 1), Math.min(c, TE.al.length - 1));
}
const teAddRow = i => teDo(rows => rows.splice(i, 0, TE.al.map(() => '')), [i, 0]);
const teAddCol = i => teDo((rows, al) => { rows.forEach(r => r.splice(i, 0, '')); al.splice(i, 0, ''); }, [0, i]);
const teDelRow = i => { if (TE.rows.length > 1) teDo(rows => rows.splice(i, 1)); };
const teDelCol = i => { if (TE.al.length > 1) teDo((rows, al) => { rows.forEach(r => r.splice(i, 1)); al.splice(i, 1); }); };
const teSwap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
function teUndo(){ if (!TE.hist.length) return; [TE.rows, TE.al] = JSON.parse(TE.hist.pop()); teDraw(); teFocus(Math.min(TE.cur[0], TE.rows.length - 1), Math.min(TE.cur[1], TE.al.length - 1)); }
function teWrap(mark){
  const t = $('teGrid').querySelector('textarea[data-r="' + TE.cur[0] + '"][data-c="' + TE.cur[1] + '"]'); if (!t) return;
  let a = t.selectionStart, b = t.selectionEnd; if (a === b){ a = 0; b = t.value.length; }
  const s = t.value.slice(a, b), n = mark.length; if (!s.trim()) return;
  const on = s.length > 2 * n && s.startsWith(mark) && s.endsWith(mark) && (n > 1 || !s.startsWith('**') || s.startsWith('***'));
  const v = on ? s.slice(n, -n) : mark + s.trim() + mark;
  t.focus(); t.setRangeText(v, a, b, 'select'); t.dispatchEvent(new Event('input', { bubbles: true }));
}
function teClose(){
  if (!teOpen()) return;
  if (teJSON() !== TE.start && !confirm('Fechar sem salvar as mudanças da tabela?')) return;
  $('dlgTable').close('');
}
function teDone(alt){ const md = tblMd(TE.rows, TE.al), o = TE.opt; $('dlgTable').close(''); (alt ? o.onAlt : o.onOk)(md); }

(() => {
  const d = $('dlgTable'), g = $('teGrid');
  let downOut = false;
  d.addEventListener('mousedown', e => { downOut = e.target === d; });
  d.addEventListener('click', e => { if (e.target === d){ e.stopImmediatePropagation(); if (downOut) teClose(); } }, true);
  d.addEventListener('cancel', e => { e.preventDefault(); if (!menu) teClose(); });
  d.addEventListener('keydown', e => {
    if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); if (menu) closeMenu(); else teClose(); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); teDone(); }
  });
  $('teX').addEventListener('click', teClose); $('teCancel').addEventListener('click', teClose);
  $('teOk').addEventListener('click', () => teDone()); $('teAlt').addEventListener('click', () => teDone(true));
  $('teUndo').addEventListener('click', teUndo);
  $('teB').addEventListener('click', () => teWrap('**')); $('teI').addEventListener('click', () => teWrap('*'));
  $('teRowM').addEventListener('click', () => teDelRow(TE.rows.length - 1)); $('teRowP').addEventListener('click', () => teAddRow(TE.rows.length));
  $('teColM').addEventListener('click', () => teDelCol(TE.al.length - 1)); $('teColP').addEventListener('click', () => teAddCol(TE.al.length));
  g.addEventListener('focusin', e => { const t = e.target.closest('textarea'); if (t) TE.cur = [+t.dataset.r, +t.dataset.c]; });
  g.addEventListener('input', e => {
    const t = e.target.closest('textarea'); if (!t) return;
    if (/\n/.test(t.value)){ const p = t.selectionStart; t.value = t.value.replace(/\n/g, ' '); t.setSelectionRange(p, p); }
    TE.rows[+t.dataset.r][+t.dataset.c] = t.value; teSize(t);
  });
  g.addEventListener('keydown', e => {
    const t = e.target.closest('textarea'); if (!t || e.isComposing) return;
    const r = +t.dataset.r, c = +t.dataset.c, R = TE.rows.length, C = TE.al.length;
    if (e.key === 'Tab'){
      const n = r * C + c + (e.shiftKey ? -1 : 1); if (n < 0) return;
      e.preventDefault(); if (n >= R * C) teAddRow(R); else teFocus(Math.floor(n / C), n % C);
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey){ e.preventDefault(); if (r + 1 < R) teFocus(r + 1, c); else teDo(rows => rows.push(TE.al.map(() => '')), [r + 1, c]); }
    else if (e.key === 'ArrowDown' && r + 1 < R && t.selectionEnd === t.value.length){ e.preventDefault(); teFocus(r + 1, c); }
    else if (e.key === 'ArrowUp' && r > 0 && t.selectionStart === 0 || e.key === 'ArrowUp' && r > 0 && t.selectionStart === t.value.length){ e.preventDefault(); teFocus(r - 1, c); }
    else if ((e.ctrlKey || e.metaKey) && /^[bi]$/i.test(e.key)){ e.preventDefault(); teWrap(/b/i.test(e.key) ? '**' : '*'); }
  });
  // colar células do Excel ou do Sheets preenche a partir da célula atual
  g.addEventListener('paste', e => {
    const t = e.target.closest('textarea'); if (!t || !e.clipboardData) return;
    const x = (e.clipboardData.getData('text/plain') || '').replace(/\r/g, '').replace(/\n+$/, '');
    if (!/[\t\n]/.test(x)) return;
    e.preventDefault();
    const r0 = +t.dataset.r, c0 = +t.dataset.c, data = x.split('\n').map(l => l.split('\t'));
    teDo((rows, al) => {
      const w = c0 + Math.max(...data.map(l => l.length));
      while (al.length < w){ al.push(''); rows.forEach(r => r.push('')); }
      while (rows.length < r0 + data.length) rows.push(al.map(() => ''));
      data.forEach((l, i) => l.forEach((v, k) => { rows[r0 + i][c0 + k] = v.trim(); }));
    });
  });
  g.addEventListener('click', e => {
    if (e.target.closest('#teAddC')) return teAddCol(TE.al.length);
    if (e.target.closest('#teAddR')) return teAddRow(TE.rows.length);
    const cb = e.target.closest('[data-col]'), rb = e.target.closest('[data-row]');
    if (cb){
      const i = +cb.dataset.col, n = TE.al.length;
      openMenu(cb, m => {
        item(m, '', 'Inserir coluna à esquerda', () => teAddCol(i)); item(m, '', 'Inserir coluna à direita', () => teAddCol(i + 1));
        if (i > 0) item(m, '', 'Mover para a esquerda', () => teDo((rows, al) => { rows.forEach(r => teSwap(r, i, i - 1)); teSwap(al, i, i - 1); }));
        if (i < n - 1) item(m, '', 'Mover para a direita', () => teDo((rows, al) => { rows.forEach(r => teSwap(r, i, i + 1)); teSwap(al, i, i + 1); }));
        sep(m);
        [['', 'Alinhar à esquerda'], ['center', 'Centralizar'], ['right', 'Alinhar à direita']].forEach(([a, l]) => item(m, '', l + (TE.al[i] === a ? '  ✓' : ''), () => teDo((rows, al) => { al[i] = a; })));
        if (n > 1){ sep(m); item(m, I.trash, 'Excluir coluna', () => teDelCol(i), 'danger'); }
      });
    } else if (rb){
      const i = +rb.dataset.row, n = TE.rows.length;
      openMenu(rb, m => {
        item(m, '', 'Inserir linha acima', () => teAddRow(i)); item(m, '', 'Inserir linha abaixo', () => teAddRow(i + 1));
        if (i > 0) item(m, '', 'Mover para cima', () => teDo(rows => teSwap(rows, i, i - 1)));
        if (i < n - 1) item(m, '', 'Mover para baixo', () => teDo(rows => teSwap(rows, i, i + 1)));
        if (n > 1){ sep(m); item(m, I.trash, 'Excluir linha', () => teDelRow(i), 'danger'); }
      });
    }
  });
})();

const blankTable = (r, c) => [Array.from({ length: r }, () => Array(c).fill('')), Array(c).fill('')];
$('btnTable').addEventListener('mousedown', e => e.preventDefault());
$('btnTable').addEventListener('click', () => {
  const a = ta.selectionStart, b = ta.selectionEnd;   // a janela da tabela faz a caixa perder a posição do cursor
  const put = md => { ta.focus(); ta.setSelectionRange(a, b); insertAtCursor(ta, md); };
  pickTable($('btnTable'), (r, c) => openTableEditor(...blankTable(r, c), { title: 'Nova tabela', ok: 'Salvar nota', alt: 'Continuar escrevendo', onOk: md => { put(md); send(); }, onAlt: put }));
});
function saveCardText(card, text){ card.text = text; card.updated = Date.now(); pruneEmbeds(card); save(); renderFeed({ keepScroll: true }); }
function addTableTo(id, anchor){
  pickTable(anchor, (r, c) => openTableEditor(...blankTable(r, c), { title: 'Nova tabela', ok: 'Adicionar à nota', onOk: md => appendToCard(id, md) }));
}
function appendToCard(id, md){
  const f = findCard(id);
  if (!f){ insertAtCursor(ta, md); toast('A nota não existe mais. Deixei a tabela na caixa de escrever.'); return; }
  saveCardText(f.card, (f.card.text.trim() ? f.card.text.replace(/\s+$/, '') + '\n\n' : '') + md);
}
function editTable(card, from, to){
  const raw = card.text.split('\n').slice(from, to).join('\n'), t = tblParse(raw), id = card.id;
  openTableEditor(t.rows, t.al, { title: 'Editar tabela', ok: 'Salvar tabela', alt: 'Excluir tabela', onAlt: () => {
    const f = findCard(id), at = f ? f.card.text.indexOf(raw) : -1; if (at < 0) return;
    const left = (f.card.text.slice(0, at) + f.card.text.slice(at + raw.length).replace(/^\n/, '')).trim();
    if (!left && !(f.card.images || []).length) return deleteMsg(id);
    const old = f.card.text; saveCardText(f.card, left);
    toast('Tabela excluída', 'Desfazer', () => { const g = findCard(id); if (g) saveCardText(g.card, old); });
  }, onOk: md => {
    if (teJSON() === TE.start) return;
    const f = findCard(id), L = f ? f.card.text.split('\n') : [];
    if (f && L.slice(from, to).join('\n') === raw){ L.splice(from, to - from, md); return saveCardText(f.card, L.join('\n')); }
    const at = f ? f.card.text.indexOf(raw) : -1;   // a nota mudou por outro aparelho enquanto a tabela estava aberta
    if (at >= 0) return saveCardText(f.card, f.card.text.slice(0, at) + md + f.card.text.slice(at + raw.length));
    appendToCard(id, md); if (f) toast('A nota mudou em outro aparelho. Coloquei sua tabela no final dela.');
  } });
}

document.querySelectorAll('dialog [data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close('')));
document.querySelectorAll('dialog:not(.lb)').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(''); }));

/* ---------------- Ajuda (ícone ?) ---------------- */
const HELP_PROMPT = `Neste chat, vou pedir conteúdos para salvar no Atom, meu app de notas, que lê Markdown. Siga estas regras em todas as respostas com conteúdo para salvar:

1. Entregue o conteúdo final em Markdown, dentro de um único bloco de código, pronto para copiar e colar.
2. Comece com um título curto usando #, e separe as partes com ## ou ###. Não use níveis menores que ###.
3. Use **negrito** só no que é importante: valores, nomes de menus e avisos. Use ==marca-texto== no máximo uma ou duas vezes, para o ponto mais crítico.
4. Use passos numerados para procedimentos, listas com - para itens e - [ ] para tarefas. Escreva os passos numerados em linhas seguidas, sem linha em branco entre eles e sem listas dentro de listas.
5. Use tabelas simples para parâmetros, comparações e dados, com a unidade no título da coluna.
6. Não use HTML, LaTeX, diagramas nem blocos de código dentro da nota. Escreva fórmulas e unidades em texto normal (ex.: µm, °C, Ti2Cu, HV0,5).
7. Seja direto: a nota é para consulta rápida.
8. Não invente dados. Se faltar um valor, escreva [conferir]. Se usar uma fonte, coloque o link no final.
9. Se um fluxograma ou desenho for importante, avise fora do bloco, para eu pedir em um documento e exportar em PDF.

Fora do bloco, escreva no máximo duas frases. Se eu só fizer uma pergunta ou quiser conversar, responda normalmente, sem o bloco. Quando eu disser "formato Atom", transforme em nota o que acabamos de discutir.

Se entendeu, responda apenas: "Pronto, o que você quer anotar?"`;
const HELP = [
  ['# Título grande'], ['## Título médio'], ['### Título pequeno'], ['-# texto miúdo'],
  ['**negrito**'], ['*itálico*'], ['__sublinhado__'], ['~~riscado~~'], ['==marca-texto=='],
  ['{verde}texto verde{/}'], ['||spoiler||  (clique para revelar)', '||spoiler||'], ['`código`'],
  ['- item\n- outro item'], ['1. primeiro passo\n2. segundo passo'], ['- [ ] a fazer\n- [x] feito'],
  ['> citação'], ['---'], ['[nome do link](https://exemplo.com)'], ['```\nbloco de código\n```']
];
const helpRows = list => list.map(([src, r]) => '<div class="help-row"><code>' + esc(src) + '</code><div class="md">' + md(r || src) + '</div></div>').join('');
const helpMd = t => '<div class="md">' + md(t) + '</div>';
const HELP_TBL = '| Parâmetro | Valor |\n|---|---|\n| Bico (°C) | **210** |\n| Mesa (°C) | 60 |';
const HELP_TABS = [
  ['Começar', () => helpMd(`## Escrever
- Escreva na caixa lá embaixo e aperte **Enter** para salvar
- **Shift + Enter** pula linha
- **Seta para cima**, com a caixa vazia, edita a sua última nota
- Dois cliques numa nota também editam
## Organizar
- O **+** no alto da lista cria temas e categorias
- Arraste a nota pelo átomo até um tema para mudar ela de lugar
- **Botão direito** na nota mostra tudo: fixar, cor, mover, inserir tabela, copiar e apagar
- As notas fixadas ficam no alfinete, no alto da tela
## Encontrar
- **Ctrl + K** busca em todos os temas, também pelo nome dos arquivos
- **Alt + seta** para cima ou para baixo troca de tema
## Tarefas
- Clique em **Tarefas** no alto da lista, escreva e aperte **Enter**
- Clique em **Sem data** para escolher o dia
- **Adicionar etapa** divide a tarefa em partes, e cada etapa feita conta na porcentagem`)],
  ['Texto', () => helpMd('**Jeito fácil:** selecione um trecho enquanto escreve, ou numa nota já salva, e use a barrinha que aparece. Não precisa decorar os códigos.\n**Atalhos:** Ctrl + B negrito, Ctrl + I itálico, Ctrl + U sublinhado.') +
    '<div class="help-row help-head"><b>Você escreve</b><b>Fica assim</b></div>' + helpRows(HELP) +
    helpMd('\n**Cores:** ' + TC_NAMES.map(c => '{' + c + '}' + c + '{/}').join(', ') + '. Use o nome da cor entre chaves, como no exemplo do verde.\n**Passos numerados:** escreva um embaixo do outro. Uma linha em branco no meio faz a contagem voltar para o 1.')],
  ['Tabelas', () => helpMd(`## Montar do zero
1. Clique no ícone de tabela, no canto direito da caixa de escrever
2. Escolha o tamanho nos quadradinhos
3. Preencha: **Tab** vai para a próxima célula e **Enter** desce
4. Clique em **Salvar nota**, ou em **Continuar escrevendo** para pôr mais texto junto
## Colar pronta
- **Do Claude:** clique em **Copiar** na resposta e cole aqui
- **Do Excel ou Google Sheets:** copie as células e cole
## Mudar depois
- Clique no **lápis** no canto da tabela
- O **−** e o **+** mudam o número de colunas e linhas
- Os três pontinhos inserem, movem ou excluem uma linha ou coluna
- Para pôr uma tabela numa nota pronta: **botão direito** e **Inserir tabela**
## Escrever na mão`) + '<div class="help-row help-top"><code>' + esc(HELP_TBL) + '</code>' + helpMd(HELP_TBL) + '</div>'],
  ['Arquivos e PDF', () => helpMd(`## Anexar
- Use o **+** da caixa de escrever, arraste o arquivo para a janela ou cole com **Ctrl + V**
- Vale imagem, PDF, Word, Excel e qualquer outro arquivo de até **25 MB**
- Clique no cartão para abrir, ou na setinha para salvar uma cópia
## Ler PDF aqui dentro
- Clique no cartão do PDF: ele abre no lugar das notas, com a caixa de escrever embaixo
- O ícone de duas colunas mostra o PDF ao lado das notas (só no computador)
- O botão de meio círculo troca entre fundo escuro e cores originais
## Anotar uma linha do PDF
1. Selecione o trecho no PDF
2. Clique em **Anotar este trecho**
3. Escreva a anotação e aperte **Enter**

A nota ganha uma etiqueta que abre o PDF naquele ponto. Para citar só a página, use o ícone de corrente.
## Fluxogramas e desenhos
Eles se perdem quando colados como texto. Exporte o documento em **PDF** e anexe.`)],
  ['Pedir ao Claude', () => helpMd(`Com este prompt, o Claude responde já no formato do Atom.
1. Copie o prompt e mande como **primeira mensagem** de um chat novo
2. Peça o que quiser, por exemplo: "ficha de parâmetros de PLA"
3. Clique em **Copiar** no bloco que ele gerar
4. Cole na caixa de escrever do Atom e aperte **Enter**

Se já estiver conversando, escreva **"formato Atom"** no final e ele transforma a conversa em nota.`) +
    '<button class="btn primary" id="helpCopy">Copiar prompt</button><pre class="help-prompt">' + esc(HELP_PROMPT) + '</pre>']
];
let helpTab = 0;
function drawHelp(i){
  helpTab = i;
  $('helpTabs').innerHTML = HELP_TABS.map(([n], k) => '<button role="tab" aria-selected="' + (k === i) + '" data-h="' + k + '">' + n + '</button>').join('');
  $('helpBody').innerHTML = HELP_TABS[i][1](); $('helpBody').scrollTop = 0;
  $('helpBody').querySelectorAll('input[type=checkbox]').forEach(x => { x.disabled = true; });
}
$('helpTabs').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; drawHelp(+b.dataset.h); const n = $('helpTabs').children[helpTab]; n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'center' }); });
$('helpBody').addEventListener('click', e => {
  const s = e.target.closest('.spoiler'); if (s) s.classList.toggle('open');
  const c = e.target.closest('#helpCopy'); if (c) copyText(HELP_PROMPT).then(() => { c.textContent = 'Copiado ✓'; setTimeout(() => { c.textContent = 'Copiar prompt'; }, 1500); });
});
$('btnHelp').addEventListener('click', () => { drawHelp(helpTab); $('dlgHelp').showModal(); });

// Configurações
function drawAvatarSetting(){ $('setAvatarPrev').innerHTML = avatarHTML(); $('btnAvatarDel').hidden = !state.avatar; }
async function squareAvatar(file){
  const url = await readAsURL(file);
  if (/gif/.test(file.type)) return url; // GIF animado fica como está
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const side = Math.min(img.naturalWidth, img.naturalHeight), size = Math.min(320, side);
  const c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
  let out = c.toDataURL('image/webp', 0.9); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
  return out;
}
$('btnAvatar').addEventListener('click', () => { $('avatarIn').value = ''; $('avatarIn').click(); });
$('avatarIn').addEventListener('change', async () => {
  const f = $('avatarIn').files[0]; if (!f) return;
  if (!f.type.startsWith('image/')){ toast('Escolha um arquivo de imagem'); return; }
  try { state.avatar = await Store.addImage(await squareAvatar(f)); save(); drawAvatarSetting(); renderFeed({ keepScroll: true }); toast('Foto atualizada'); }
  catch(e){ toast('Não consegui abrir essa imagem'); }
});
$('btnAvatarDel').addEventListener('click', () => { state.avatar = ''; save(); drawAvatarSetting(); renderFeed({ keepScroll: true }); });
$('btnSettings').addEventListener('click', () => {
  drawSync(); syncMsg('');
  $('appVer').textContent = 'Atom ' + APP_VERSION;
  document.querySelectorAll('.upd-row').forEach(n => n.style.display = (NATIVE || IS_CAP) ? '' : 'none');
  drawAvatarSetting();
  $('setName').value = settings.name || '';
  $('setTray').checked = settings.tray !== false;
  $('setPath').textContent = NATIVE ? NativeStore.dataDir.replace(/\//g, '\\') : '';
  document.querySelectorAll('.native-only').forEach(n => n.style.display = NATIVE ? '' : 'none');
  applyTheme();
  $('dlgSettings').showModal();
});
$('setName').addEventListener('input', () => { settings.name = $('setName').value.trim(); saveSettings(); scheduleSync(); drawAvatarSetting(); renderSidebar(); renderFeed({ keepScroll: true }); });
$('setTheme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; settings.theme = b.dataset.v; applyTheme(); saveSettings(); });
$('setTray').addEventListener('change', () => { settings.tray = $('setTray').checked; saveSettings(); });
$('btnOpenDir').addEventListener('click', () => { if (NATIVE) Neutralino.os.open(NativeStore.dataDir.replace(/\//g, '\\')); });
$('btnChangeDir').addEventListener('click', changeDataDir);

/* ---------------- Exportar ---------------- */
const DEFAULT_PAT = 'atom_{computador}_{data}_{hora}';
const cleanName = s => s.replace(/[\\/:*?"<>|#&']+/g, '').replace(/\s+/g, ' ').trim();
function buildName(pat, dev, d){
  const data = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hora = pad(d.getHours()) + 'h' + pad(d.getMinutes());
  let n = pat.replace(/\{data\}/gi, data).replace(/\{hora\}/gi, hora).replace(/\{computador\}/gi, cleanName(dev || '').replace(/ /g, '-') || 'computador');
  n = cleanName(n).replace(/[_-]{2,}/g, '_').replace(/^[_-]+|[_-]+$/g, '');
  return (n || 'atom') + '.json';
}
const devIn = $('devName'), nameIn = $('fileName');
const refreshName = () => { $('namePreview').textContent = buildName(nameIn.value || DEFAULT_PAT, devIn.value, new Date()); };
devIn.addEventListener('input', refreshName); nameIn.addEventListener('input', refreshName);
$('btnExport').addEventListener('click', async () => {
  const dev = settings.device || settings.machineLabel || machineName || '';
  devIn.value = dev; nameIn.value = settings.namePattern || DEFAULT_PAT;
  refreshName(); $('dlgExport').returnValue = ''; $('dlgExport').showModal(); nameIn.focus();
});
$('dlgExport').addEventListener('close', async () => {
  if ($('dlgExport').returnValue !== 'ok') return;
  const dev = devIn.value.trim(), pat = nameIn.value.trim() || DEFAULT_PAT;
  settings.device = dev; settings.namePattern = pat; saveSettings();
  const now = new Date(), fname = buildName(pat, dev, now);
  const images = {};
  for (const id of usedImages()){
    if (!IMG.has(id)) continue;
    try { const u = IMG.get(id); images[id] = u.startsWith('data:') ? u : await blobToDataURL(await (await fetch(u)).blob()); } catch(e){}
  }
  const payload = JSON.stringify({ app: 'Atom', version: 3, exportedAt: now.toISOString(), device: dev, title: state.title, avatar: state.avatar, categories: state.categories, tasks: state.tasks, columns: state.columns, images });
  if (NATIVE){
    let dir = ''; try { dir = (await Neutralino.os.getPath('documents')).replace(/\\/g, '/'); } catch(e){}
    let path = '';
    try { path = await Neutralino.os.showSaveDialog('Salvar notas exportadas', { defaultPath: (dir ? dir + '/' : '') + fname, filters: [{ name: 'Notas do Atom', extensions: ['json'] }] }); } catch(e){}
    if (!path) return;
    if (!/\.json$/i.test(path)) path += '.json';
    try { await Neutralino.filesystem.writeFile(path, payload); toast('Arquivo salvo: ' + path.split(/[\\/]/).pop()); }
    catch(e){ toast('Não consegui salvar o arquivo nesse lugar'); }
  } else if (IS_CAP){
    try { await capSaveFile(fname, payload, false); } catch(e){ toast('Não consegui salvar o arquivo'); }
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Arquivo salvo: ' + fname);
  }
});

/* ---------------- Importar / juntar ---------------- */
function choose(title, infoHTML, replaceLabel, replaceSub, mergeSub){
  return new Promise(res => {
    const d = $('dlgImport');
    $('importTitle').textContent = title; $('importInfo').innerHTML = infoHTML;
    $('replaceLabel').textContent = replaceLabel; $('replaceSub').textContent = replaceSub;
    $('mergeSub').textContent = mergeSub || 'Mantém o que já está aqui e acrescenta o que veio. Temas com o mesmo nome viram um só.';
    d.returnValue = '';
    d.addEventListener('close', () => res(d.returnValue), { once: true });
    d.showModal();
  });
}
async function importImages(map){
  const remap = {};
  for (const [id, data] of Object.entries(map || {})){
    if (typeof data !== 'string' || !data.startsWith('data:')) continue;
    if (IMG.has(id)) { remap[id] = id; continue; }
    if (isFile(id)){ try { await Store.putImage(id, await (await fetch(data)).arrayBuffer()); remap[id] = id; } catch(e){} continue; }
    if (!data.startsWith('data:image/')) continue;
    try { remap[id] = await Store.addImage(data); } catch(e){}
  }
  return remap;
}
function mergeInto(target, cols, cats){
  let added = 0;
  // categorias do arquivo: casa pelo nome, cria as que faltam
  const catMap = {};
  (cats || []).forEach(k => {
    let same = target.categories.find(x => norm(x.name.trim()) === norm(k.name.trim()));
    if (!same){ same = { id: target.categories.some(x => x.id === k.id) ? uid() : k.id, name: k.name, collapsed: false }; target.categories.push(same); }
    catMap[k.id] = same.id;
  });
  cols = cols.map(c => ({ ...c, cat: c.cat ? (catMap[c.cat] || null) : null }));
  cols.forEach(c => {
    const same = target.columns.find(x => norm(x.name.trim()) === norm(c.name.trim()));
    const fresh = [];
    c.cards.forEach(k => {
      let ex = null;
      for (const col of target.columns){ const i = col.cards.findIndex(x => x.id === k.id); if (i > -1){ ex = col.cards[i]; break; } }
      if (!ex) fresh.push(k);
      else if ((k.updated || 0) > (ex.updated || 0)) { Object.assign(ex, k); added++; }
    });
    added += fresh.length;
    if (same) fresh.forEach(k => insertByTime(same, k));
    else if (fresh.length || !c.cards.length) target.columns.push({ ...c, id: target.columns.some(x => x.id === c.id) ? uid() : c.id, cards: fresh });
  });
  return added;
}
async function importData(data, fileName){
  const incoming = normalize(JSON.parse(JSON.stringify(data)));
  const nCards = incoming.columns.reduce((s, c) => s + c.cards.length, 0);
  const nImgs = Object.keys(data.images || {}).length;
  let info = '<b>' + esc(fileName || 'arquivo') + '</b><br>' + incoming.columns.length + ' tema(s), ' + nCards + ' nota(s)' + (nImgs ? ', ' + nImgs + ' imagem(ns)' : '');
  if (data.device || data.exportedAt) info += '<br>Exportado' + (data.device ? ' de <b>' + esc(data.device) + '</b>' : '') + (data.exportedAt ? ' em ' + new Date(data.exportedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');
  const mode = await choose('Importar notas', info, 'Substituir tudo', 'Deixa o Atom igual ao do arquivo.');
  if (!mode) return;
  const remap = await importImages(data.images);
  incoming.columns.forEach(c => c.cards.forEach(k => { k.images = (k.images || []).map(id => remap[id] || id); }));
  const snap = snapshot();
  let added = 0;
  if (incoming.avatar) incoming.avatar = remap[incoming.avatar] || incoming.avatar;
  if (mode === 'replace'){ state = normalize({ ...incoming, title: incoming.title || state.title }); }
  else {
    added = mergeInto(state, incoming.columns, incoming.categories);
    if (!state.avatar && incoming.avatar) state.avatar = incoming.avatar;
    (incoming.tasks || []).forEach(t => { if (!state.tasks.some(x => x.id === t.id)){ state.tasks.push(t); added++; } });
  }
  save(); renderAll({ toBottom: true });
  toast(mode === 'replace' ? 'Notas substituídas' : (added ? added + ' nota(s) nova(s) ou atualizada(s)' : 'Nada novo: você já tinha essas notas'),
        'Desfazer', () => { state = JSON.parse(snap); save(); renderAll({ toBottom: true }); });
}
$('btnImport').addEventListener('click', async () => {
  if (NATIVE){
    let files = [];
    try { files = await Neutralino.os.showOpenDialog('Importar notas', { filters: [{ name: 'Notas do Atom', extensions: ['json'] }] }); } catch(e){}
    if (!files || !files.length) return;
    try { const txt = await Neutralino.filesystem.readFile(files[0]); const data = JSON.parse(txt); if (!Array.isArray(data.columns)) throw 0; $('dlgSettings').close(); importData(data, files[0].split(/[\\/]/).pop()); }
    catch(e){ toast('Esse arquivo não parece um arquivo do Atom'); }
  } else { $('fileIn').value = ''; $('fileIn').click(); }
});
$('fileIn').addEventListener('change', () => {
  const f = $('fileIn').files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try { const data = JSON.parse(r.result); if (!Array.isArray(data.columns)) throw 0; $('dlgSettings').close(); importData(data, f.name); }
    catch(e){ toast('Esse arquivo não parece um arquivo do Atom'); }
  };
  r.readAsText(f);
});

/* ---------------- Trocar pasta das notas (nativo) ---------------- */
async function changeDataDir(){
  if (!NATIVE) return;
  let dir = '';
  try { dir = await Neutralino.os.showFolderDialog('Escolha a pasta para guardar as notas', { defaultPath: NativeStore.dataDir }); } catch(e){}
  if (!dir) return;
  dir = dir.replace(/\\/g, '/').replace(/\/$/, '');
  if (dir === NativeStore.dataDir) return;
  await saveNow();
  const fs = Neutralino.filesystem;
  const there = await NativeStore.readJSON(dir + '/caderno.json');
  const oldDir = NativeStore.dataDir;
  if (there && Array.isArray(there.columns)){
    const mode = await choose('Essa pasta já tem notas', 'Encontrei notas do Atom em <b>' + esc(dir.replace(/\//g, '\\')) + '</b>. Podem ter vindo de outro computador seu, pelo Google Drive.',
      'Usar só as notas de lá', 'As notas deste computador continuam guardadas na pasta antiga.');
    if (!mode) return;
    const mine = JSON.parse(snapshot());
    const mineImgs = {};
    if (mode === 'merge'){ for (const id of usedImages()){ mineImgs[id] = oldDir + '/imagens/' + id; } }
    settings.dataDir = dir; await Store.writeSettings();
    await NativeStore.openDir(dir);
    if (mode === 'merge'){
      for (const [id, p] of Object.entries(mineImgs)){ try { if (!(await NativeStore.exists(dir + '/imagens/' + id))) await fs.copy(p, dir + '/imagens/' + id); } catch(e){} }
      const mineN = normalize(mine);
      const n = mergeInto(state, mineN.columns, mineN.categories);
      await NativeStore.writeState(); await NativeStore.loadImages();
      toast('Notas juntadas: ' + n + ' nova(s)');
    } else toast('Usando as notas da pasta nova');
  } else {
    try {
      await NativeStore.mkdirp(dir + '/imagens');
      for (const id of usedImages()){ try { await fs.copy(oldDir + '/imagens/' + id, dir + '/imagens/' + id); } catch(e){} }
      settings.dataDir = dir; await Store.writeSettings();
      NativeStore.dataDir = dir; await NativeStore.mkdirp(dir + '/backups');
      await NativeStore.writeState();
      toast('Notas copiadas para a pasta nova');
    } catch(e){ toast('Não consegui usar essa pasta'); return; }
  }
  $('setPath').textContent = NativeStore.dataDir.replace(/\//g, '\\');
  stashDraft(); await saveDrafts(true);
  renderAll({ toBottom: true }); loadDraft();
}

/* ---------------- Atalhos ---------------- */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'f')){ e.preventDefault(); q.focus(); q.select(); }
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')){
    e.preventDefault();
    const i = state.columns.findIndex(c => c.id === state.active), n = state.columns.length;
    openChannel(state.columns[(i + (e.key === 'ArrowUp' ? -1 : 1) + n) % n].id);
  }
});
// Links abrem no navegador padrão
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="http"]'); if (!a) return;
  e.preventDefault();
  openExternal(a.href);
});

/* ---------------- Parte nativa: bandeja, janela única ---------------- */
async function fixPosition(){
  // Se a janela ficou fora da tela (posição salva inválida), traz de volta pro centro
  try {
    const p = await Neutralino.window.getPosition();
    if (p.x < -3000 || p.y < -3000 || p.x > 9000 || p.y > 9000) await Neutralino.window.center();
  } catch(e){}
}
async function showWin(){
  try { await Neutralino.window.show(); } catch(e){}
  try { await Neutralino.window.unminimize(); } catch(e){}
  await fixPosition();
  try { await Neutralino.window.focus(); } catch(e){}
  setTimeout(() => { try { autosize(ta); } catch(e){} }, 60);
}
async function quitApp(){ await saveNow(); await saveDrafts(true); try { await Neutralino.filesystem.remove(NativeStore.base + '/instancia.json'); } catch(e){} Neutralino.app.exit(); }
async function processAlive(pid){
  if (!/^\d+$/.test(String(pid))) return false;
  try {
    if (NL_OS === 'Windows'){
      const r = await Neutralino.os.execCommand('tasklist /FI "PID eq ' + pid + '" /FO CSV /NH');
      return /atom/i.test(r.stdOut || '');
    }
    const r = await Neutralino.os.execCommand('ps -p ' + pid + ' -o comm=');
    return /atom/i.test(r.stdOut || '');
  } catch(e){ return false; }
}
async function killProcess(pid){
  if (!/^\d+$/.test(String(pid))) return;
  try {
    if (NL_OS === 'Windows') await Neutralino.os.execCommand('taskkill /PID ' + pid + ' /T /F');
    else await Neutralino.os.execCommand('kill -9 ' + pid);
  } catch(e){}
}
async function singleInstance(){
  const fs = Neutralino.filesystem, base = NativeStore.base;
  const lock = await NativeStore.readJSON(base + '/instancia.json');
  if (lock && lock.pid && lock.pid !== String(NL_PID) && await processAlive(lock.pid)){
    // Já tem um Atom aberto: pede para ele aparecer e espera a resposta
    const token = uid();
    try { await fs.writeFile(base + '/acordar.txt', token); } catch(e){}
    for (let i = 0; i < 16; i++){
      await sleep(250);
      const l = await NativeStore.readJSON(base + '/instancia.json');
      if (l && l.ack === token){ Neutralino.app.exit(); return false; }
    }
    // O outro não respondeu: está travado. Fecha ele e segue como o principal.
    await killProcess(lock.pid);
    await sleep(700);
  }
  let ack = '';
  const beat = () => fs.writeFile(base + '/instancia.json', JSON.stringify({ pid: String(NL_PID), beat: Date.now(), ack })).catch(() => {});
  try { ack = await fs.readFile(base + '/acordar.txt'); } catch(e){}
  await beat(); setInterval(beat, 5000);
  setInterval(async () => {
    try {
      const tok = await fs.readFile(base + '/acordar.txt');
      if (tok && tok !== ack){ ack = tok; await beat(); showWin(); }
    } catch(e){}
  }, 800);
  return true;
}
async function nativeSetup(){
  Neutralino.events.on('windowClose', async () => {
    await saveNow(); await saveDrafts(true);
    if (settings.tray !== false){
      await Neutralino.window.hide();
      if (!settings.trayTipShown){
        settings.trayTipShown = true; saveSettings();
        try { await Neutralino.os.showNotification('O Atom continua aberto', 'Ele fica perto do relógio. Clique com o botão direito no ícone do átomo para abrir ou sair.'); } catch(e){}
      }
    } else quitApp();
  });
  try {
    await Neutralino.os.setTray({ icon: '/resources/icons/trayIcon.png', menuItems: [{ id: 'OPEN', text: 'Abrir o Atom' }, { id: 'SEP', text: '-' }, { id: 'QUIT', text: 'Sair' }] });
  } catch(e){}
  Neutralino.events.on('trayMenuItemClicked', e => { if (e.detail.id === 'OPEN') showWin(); if (e.detail.id === 'QUIT') quitApp(); });
  // Rascunho escrito em outro computador (Google Drive): traz ao voltar para a janela
  addEventListener('focus', async () => {
    try {
      const m = (await Neutralino.filesystem.getStats(draftsPath())).modifiedAt;
      if (m > draftsMtime + 500 && document.activeElement !== ta){
        await loadDrafts(); if (state) { loadDraft(); renderSidebar(); }
      }
    } catch(e){}
  });
  // Se outro computador mudou as notas (Google Drive), recarrega ao voltar para a janela
  addEventListener('focus', async () => {
    if (savePending || editing) return;
    if (await NativeStore.externalChange()){
      await NativeStore.openDir(NativeStore.dataDir);
      renderAll({ toBottom: true }); loadDraft();
      toast('Notas atualizadas com o que veio de outro computador');
    }
  });
}

/* ---------------- Sincronia criptografada pelo GitHub ----------------
   Na nuvem (repositório privado) ficam só arquivos embaralhados:
   atom.json (sal + teste da senha), notas.enc, rascunhos.enc, imagens/<id>.enc
   Criptografia: AES-GCM 256, chave derivada da senha com PBKDF2-SHA256.     */
var Sync = { busy: false, timer: null, key: null, lastAt: 0, err: '', draftsDirty: false, lastDrafts: null };
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = str => { const bin = atob(String(str).replace(/\s/g, '')); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
const toBuf = u8 => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
const Crypt = {
  async derive(pass, salt, iter){
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  },
  importRaw: b => crypto.subtle.importKey('raw', unb64(b), { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']),
  async exportRaw(k){ return b64(new Uint8Array(await crypto.subtle.exportKey('raw', k))); },
  async enc(k, u8){
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, u8));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  },
  async dec(k, u8){ return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(0, 12) }, k, u8.subarray(12))); },
  encText: (k, t) => Crypt.enc(k, new TextEncoder().encode(t)),
  async decText(k, u8){ return new TextDecoder().decode(await Crypt.dec(k, u8)); }
};
function httpErr(r){ const e = new Error('HTTP ' + r.status); e.status = r.status; return e; }
const GH = {
  repo: () => (settings.sync || {}).repo,
  async req(method, path, body, accept){
    const url = ((settings.sync || {}).api || 'https://api.github.com') + '/repos/' + GH.repo() + (path ? '/contents/' + path.split('/').map(encodeURIComponent).join('/') : '');
    const headers = { 'Authorization': 'Bearer ' + (settings.sync || {}).token, 'Accept': accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (body) headers['Content-Type'] = 'application/json';
    return fetch(url + (method === 'GET' ? (url.includes('?') ? '&' : '?') + 't=' + Date.now() : ''), { method, cache: 'no-store', headers, body: body ? JSON.stringify(body) : undefined });
  },
  async meta(path){ const r = await GH.req('GET', path, null, 'application/vnd.github.object+json'); if (r.status === 404) return null; if (!r.ok) throw httpErr(r); return r.json(); },
  async bytes(path, m){
    if (m && m.encoding === 'base64' && m.content) return unb64(m.content);
    const r = await GH.req('GET', path, null, 'application/vnd.github.raw+json'); if (!r.ok) throw httpErr(r);
    return new Uint8Array(await r.arrayBuffer());
  },
  async put(path, u8, sha, message){
    const r = await GH.req('PUT', path, { message: message || 'Atom', content: b64(u8), ...(sha ? { sha } : {}) });
    if (!r.ok) throw httpErr(r);
    return (await r.json()).content.sha;
  },
  async list(dir){ const r = await GH.req('GET', dir); if (r.status === 404) return []; if (!r.ok) throw httpErr(r); const j = await r.json(); return Array.isArray(j) ? j : []; }
};
const stable = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v);
const tsOf = x => Math.max(x.updated || 0, x.doneAt || 0, x.created || 0);
function flatState(st){
  return {
    title: st.title, avatar: st.avatar || '', name: settings.name || '',
    categories: st.categories.map(c => ({ id: c.id, name: c.name, collapsed: !!c.collapsed })),
    columns: st.columns.map(c => ({ id: c.id, name: c.name, color: c.color || '', cat: c.cat || null })),
    cards: st.columns.flatMap(c => c.cards.map(k => ({ ...k, col: c.id }))),
    tasks: st.tasks
  };
}
function unflatState(f){
  if (typeof f.name === 'string' && f.name !== (settings.name || '')){ settings.name = f.name; if ($('setName')) $('setName').value = f.name; }
  const cols = f.columns.map(c => ({ ...c, cards: [] }));
  f.cards.forEach(k => { const { col, ...card } = k; const target = cols.find(c => c.id === col) || cols[0]; if (target) target.cards.push(card); });
  cols.forEach(c => c.cards.sort((a, b) => (a.created || 0) - (b.created || 0)));
  return normalize({ version: 3, title: f.title, avatar: f.avatar, categories: f.categories, columns: cols, tasks: f.tasks, active: state.active, view: state.view });
}
function mergeList(base, local, remote){
  const B = new Map((base || []).map(x => [x.id, x])), L = new Map(local.map(x => [x.id, x])), R = new Map(remote.map(x => [x.id, x]));
  const ids = [...L.keys()]; remote.forEach(x => { if (!L.has(x.id)) ids.push(x.id); });
  const out = [];
  for (const id of ids){
    const b = B.get(id), l = L.get(id), r = R.get(id);
    if (l && r){
      const ls = stable(l), rs = stable(r), bs = b ? stable(b) : null;
      if (ls === rs || rs === bs) out.push(l); else if (ls === bs) out.push(r); else out.push(tsOf(r) > tsOf(l) ? r : l);
    } else if (l){ if (b && stable(l) === stable(b)) continue; out.push(l); }   // apagado no outro aparelho
    else if (r){ if (b && stable(r) === stable(b)) continue; out.push(r); }     // apagado aqui
  }
  return out;
}
function merge3(base, local, remote){
  base = base || { title: local.title, avatar: local.avatar, categories: [], columns: [], cards: [], tasks: [] };
  const sc = k => stable(local[k]) !== stable(base[k]) ? local[k] : remote[k];
  // nome: versões antigas não mandavam; nesse caso um nome vazio nunca apaga um nome que já existe
  const nm = base.name === undefined || remote.name === undefined
    ? (local.name || remote.name || '')
    : (local.name !== base.name ? local.name : remote.name);
  return { title: sc('title'), avatar: sc('avatar'), name: nm,
    categories: mergeList(base.categories, local.categories, remote.categories),
    columns: mergeList(base.columns, local.columns, remote.columns),
    cards: mergeList(base.cards, local.cards, remote.cards),
    tasks: mergeList(base.tasks, local.tasks, remote.tasks) };
}
function imagesOf(f){ const set = new Set(); if (f.avatar) set.add(f.avatar); f.cards.forEach(k => (k.images || []).forEach(i => set.add(i))); return set; }
const syncOn = () => !!(settings.sync && settings.sync.repo && settings.sync.token && settings.sync.key);
const deviceLabel = () => settings.machineLabel || machineName || (IS_CAP ? 'celular' : 'computador');
async function syncKey(){ if (!Sync.key) Sync.key = await Crypt.importRaw(settings.sync.key); return Sync.key; }
function scheduleSync(ms){ if (!syncOn()) return; clearTimeout(Sync.timer); Sync.timer = setTimeout(() => syncNow(), ms == null ? 4000 : ms); }
async function fetchMissingImages(f, key){
  for (const id of imagesOf(f)){
    if (IMG.has(id)) continue;
    try { const m = await GH.meta('imagens/' + id + '.enc'); if (!m) continue; await Store.putImage(id, toBuf(await Crypt.dec(key, await GH.bytes('imagens/' + id + '.enc', m)))); } catch(e){}
  }
}
async function uploadImages(f, key){
  const S = settings.sync; const up = new Set(S.up || []); let remoteSet = null;
  for (const id of imagesOf(f)){
    if (up.has(id) || !IMG.has(id)) continue;
    if (!remoteSet) remoteSet = new Set((await GH.list('imagens')).map(x => x.name));
    if (!remoteSet.has(id + '.enc')){
      const buf = new Uint8Array(await (await fetch(IMG.get(id))).arrayBuffer());
      await GH.put('imagens/' + id + '.enc', await Crypt.enc(key, buf), null, 'Atom: imagem');
    }
    up.add(id);
  }
  S.up = [...up];
}
async function syncCycle(){
  Sync.step = 'chave'; const key = await syncKey(), S = settings.sync;
  Sync.step = 'salvar'; await saveNow();
  Sync.step = 'ler notas.enc'; const m = await GH.meta('notas.enc');
  let base = null; try { base = JSON.parse((await Store.readLocal('sync-base.json')) || 'null'); } catch(e){}
  const local = flatState(state);
  let remote = null;
  if (m && (m.sha !== S.sha || !base)){
    Sync.step = 'baixar notas.enc'; const raw = await GH.bytes('notas.enc', m);
    Sync.step = 'abrir notas.enc (' + raw.length + ' bytes, meta ' + (m.size || '?') + ', ' + (m.encoding || '-') + ')';
    remote = JSON.parse(await Crypt.decText(key, raw));
  }
  Sync.step = 'juntar';
  let merged = remote ? merge3(remote && m.sha === S.sha ? remote : base, local, remote) : local;
  await fetchMissingImages(merged, key);
  if (stable(merged) !== stable(local)){
    state = unflatState(merged);
    await Store.writeState();
    if (!editing) renderAll({ keepScroll: true });
    merged = flatState(state);
  }
  const remoteNow = remote || (m ? base : null);
  let sha = m ? m.sha : null;
  if (!remoteNow || stable(merged) !== stable(remoteNow)){
    await uploadImages(merged, key);
    sha = await GH.put('notas.enc', await Crypt.encText(key, JSON.stringify(merged)), sha, 'Atom: notas (' + deviceLabel() + ')');
  }
  S.sha = sha;
  await Store.writeLocal('sync-base.json', JSON.stringify(merged));
  // rascunhos
  Sync.step = 'ler rascunhos.enc'; const dm = await GH.meta('rascunhos.enc');
  if (Sync.draftsDirty){
    const sent = draftsPayload();
    S.dsha = await GH.put('rascunhos.enc', await Crypt.encText(key, sent), dm ? dm.sha : null, 'Atom: rascunhos');
    Sync.lastDrafts = sent;
    if (draftsPayload() === sent) Sync.draftsDirty = false;
  } else if (dm && dm.sha !== S.dsha){
    if (document.activeElement !== ta && document.activeElement !== $('taskIn')){
      Sync.step = 'abrir rascunhos.enc';
      let dj = null; try { dj = await Crypt.decText(key, await GH.bytes('rascunhos.enc', dm)); } catch(e){ diag('rascunhos.enc ilegível', String(e && e.name)); Sync.draftsDirty = true; }
      if (dj) applyDraftsJSON(dj);
      loadDraft(); renderSidebar();
      Sync.lastDrafts = draftsPayload(); saveDrafts();
      S.dsha = dm.sha;
    }
  }
  saveSettings();
}
async function syncNow(manual){
  if (!syncOn() || Sync.busy) return;
  Sync.busy = true; drawSync();
  try {
    for (let i = 0; i < 3; i++){
      try { await syncCycle(); break; }
      catch(e){ if ((e.status === 409 || e.status === 422) && i < 2) continue; throw e; }
    }
    Sync.lastAt = Date.now(); Sync.err = ''; Sync.detail = '';
    if (manual) toast('Tudo sincronizado ✓');
  } catch(e){
    Sync.err = e.status === 401 ? 'A chave de acesso do GitHub não vale mais. Crie outra e conecte de novo.'
      : e.status === 404 ? 'Não achei o repositório das notas.'
      : e.status === 403 ? 'O GitHub recusou: a chave não tem permissão de escrita no repositório.'
      : e.name === 'OperationError' ? 'A senha deste aparelho não abre as notas da nuvem.'
      : 'Sem conexão com o GitHub agora. Tento de novo daqui a pouco.';
    Sync.detail = 'Passo: ' + (Sync.step || '?') + ' · ' + ((e && (e.name || e.code)) || '') + ' ' + ((e && e.message) || '') + ' · v' + APP_VERSION;
    try { diag('sync falhou', Sync.detail); } catch(x){}
    if (manual) toast(Sync.err);
  } finally { Sync.busy = false; drawSync(); }
}
function drawSync(){
  const b = $('btnSync'); if (!b) return;
  const on = syncOn();
  b.className = 'ibtn sync ' + (!on ? 'off' : Sync.busy ? 'busy' : Sync.err ? 'err' : 'ok');
  b.title = !on ? 'Sincronia desligada (configure nas Configurações)' : Sync.busy ? 'Sincronizando…' : Sync.err ? Sync.err : Sync.lastAt ? 'Sincronizado às ' + hm(new Date(Sync.lastAt)) + ' · clique para sincronizar agora' : 'Sincronia ligada';
  const st = $('syncState');
  if (st) st.innerHTML = !on ? '' : Sync.busy ? '↻ Sincronizando…' : Sync.err ? '<span style="color:#ed4245">⚠ ' + esc(Sync.err) + '</span>' + (Sync.detail ? '<br><small style="color:var(--faint);user-select:text">' + esc(Sync.detail) + '</small>' : '') : Sync.lastAt ? '✓ Sincronizado às ' + hm(new Date(Sync.lastAt)) + ' com <b>' + esc(settings.sync.repo) + '</b>' : 'Ligada com <b>' + esc(settings.sync.repo) + '</b>';
  if ($('syncOffBox')){ $('syncOffBox').hidden = on; $('syncOnBox').hidden = !on; }
}
function syncMsg(t, bad){ const m = $('syncMsg'); m.textContent = t || ''; m.style.color = bad ? '#ed4245' : 'var(--muted)'; }
async function connectSync(){
  const repo = $('syncRepo').value.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, '');
  const token = $('syncToken').value.trim(), pass = $('syncPass').value;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return syncMsg('Escreva o repositório como usuario/nome, por exemplo seu-usuario/notas.', true);
  if (!token) return syncMsg('Cole a chave de acesso do GitHub.', true);
  if (pass.length < 8) return syncMsg('Use uma senha de criptografia com pelo menos 8 caracteres.', true);
  const btn = $('btnSyncConnect'); btn.disabled = true; btn.textContent = 'Conectando…'; syncMsg('');
  const prev = settings.sync; const api = (prev && prev.api) || window.ATOM_TEST_API; settings.sync = { repo, token, api };
  try {
    const r = await GH.req('GET', null);
    if (r.status === 401) throw Object.assign(new Error('Essa chave de acesso não funcionou. Confira se copiou ela inteira.'), { user: true });
    if (r.status === 404) throw Object.assign(new Error('Não achei esse repositório, ou a chave não tem acesso a ele.'), { user: true });
    if (!r.ok) throw httpErr(r);
    const info = await r.json();
    if (!info.private) throw Object.assign(new Error('Esse repositório está público. Por segurança, deixe ele privado no GitHub e tente de novo.'), { user: true });
    if (info.permissions && info.permissions.push === false) throw Object.assign(new Error('A chave só tem permissão de leitura. Dê permissão de escrita em "Contents".'), { user: true });
    const mf = await GH.meta('atom.json');
    let key;
    if (!mf){
      if ($('syncPass2Row').hidden){ $('syncPass2Row').hidden = false; $('syncPass2').focus(); throw Object.assign(new Error('É a primeira vez neste repositório: repita a senha pra confirmar.'), { user: true, soft: true }); }
      if ($('syncPass2').value !== pass) throw Object.assign(new Error('As duas senhas não estão iguais.'), { user: true });
      const salt = crypto.getRandomValues(new Uint8Array(16));
      key = await Crypt.derive(pass, salt, 310000);
      const meta = { app: 'Atom', v: 1, aviso: 'Arquivos criptografados pelo Atom (AES-GCM). Sem a senha, não dá para ler.', kdf: 'PBKDF2-SHA256', iter: 310000, salt: b64(salt), check: b64(await Crypt.encText(key, 'atom-ok')) };
      await GH.put('atom.json', new TextEncoder().encode(JSON.stringify(meta, null, 2)), null, 'Atom: cofre criado');
    } else {
      const meta = JSON.parse(new TextDecoder().decode(await GH.bytes('atom.json', mf)));
      key = await Crypt.derive(pass, unb64(meta.salt), meta.iter || 310000);
      let ok = false; try { ok = (await Crypt.decText(key, unb64(meta.check))) === 'atom-ok'; } catch(e){}
      if (!ok) throw Object.assign(new Error('Senha errada: ela não abre as notas desse repositório.'), { user: true });
    }
    // Cofre que já tem notas de outro aparelho: pergunta o que fazer com as deste
    let adopt = false;
    if (mf && await GH.meta('notas.enc')){
      const mode = await choose('Essa nuvem já tem notas', 'O repositório <b>' + esc(repo) + '</b> já guarda notas de outro aparelho seu. O que fazer com as notas que estão neste aparelho agora?',
        'Ficar só com as da nuvem', 'As notas deste aparelho são trocadas pelas da nuvem. Ideal para um aparelho novo.',
        'Mantém as notas deste aparelho e soma com as da nuvem. Elas aparecem também nos outros aparelhos.');
      if (!mode) throw Object.assign(new Error('Conexão cancelada.'), { user: true, soft: true });
      adopt = mode === 'replace';
    }
    settings.sync = { repo, token, api, key: await Crypt.exportRaw(key), sha: null, dsha: null, up: [] };
    Sync.key = key; Sync.err = ''; saveSettings();
    // "Ficar só com as da nuvem": a base vira o estado atual, então o que só existe aqui conta como apagado
    await Store.writeLocal('sync-base.json', adopt ? JSON.stringify(flatState(state)) : 'null');
    $('syncToken').value = ''; $('syncPass').value = ''; $('syncPass2').value = ''; $('syncPass2Row').hidden = true;
    drawSync();
    await syncNow(true);
  } catch(e){
    settings.sync = prev;
    syncMsg(e.user ? e.message : 'Não consegui falar com o GitHub agora. Confira a internet e tente de novo.', !e.soft);
  } finally { btn.disabled = false; btn.textContent = 'Conectar'; drawSync(); }
}
$('btnSyncConnect').addEventListener('click', connectSync);
$('btnSyncNow').addEventListener('click', () => syncNow(true));
$('btnSyncOff').addEventListener('click', () => {
  if (!confirm('Desligar a sincronia neste aparelho? As notas continuam aqui e na nuvem, só param de sincronizar.')) return;
  settings.sync = null; Sync.key = null; Sync.err = ''; saveSettings(); drawSync();
});
$('btnSync').addEventListener('click', () => { if (syncOn()) syncNow(true); else { $('btnSettings').click(); setTimeout(() => $('syncRepo').focus(), 50); } });
setInterval(() => syncNow(false), 60000);
addEventListener('focus', () => scheduleSync(300));
document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleSync(300); });

/* ---------------- Atualização automática (GitHub) ---------------- */
const UPDATE_URL = 'https://raw.githubusercontent.com/NID-ops/atom/main/versao.json';
let updateInfo = null, updating = false;
const verNum = v => String(v || '0').replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
function newer(a, b){ const x = verNum(a), y = verNum(b); for (let i = 0; i < 3; i++){ if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }
async function curlTo(url, out, maxTime){
  const fs = Neutralino.filesystem, dir = NativeStore.base + '/tmp', cfg = dir + '/' + uid() + '.cfg';
  await NativeStore.mkdirp(dir);
  await fs.writeFile(cfg, 'url = "' + url + '"\n');
  try { await Neutralino.os.execCommand('curl -sfL --max-time ' + (maxTime || 15) + ' -H "Cache-Control: no-cache" -o "' + out + '" -K "' + cfg + '"'); }
  finally { try { await fs.remove(cfg); } catch(e){} }
}
async function checkUpdateCap(manual){
  try {
    const info = await (await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })).json();
    if (info && info.apk && /^https:\/\/github\.com\//.test(info.apk) && newer(info.version, APP_VERSION)){
      updateInfo = info; $('updGo').textContent = 'Baixar';
      if (manual){ $('dlgSettings').close(); $('app').classList.remove('show-side'); }
      showUpdateBar();
    } else if (manual) toast('Você já está na versão mais nova (' + APP_VERSION + ')');
  } catch(e){ if (manual) toast('Não consegui verificar agora. Confira a internet.'); }
}
async function checkUpdate(manual){
  if (IS_CAP) return checkUpdateCap(manual);
  if (!NATIVE || updating) return;
  const out = NativeStore.base + '/tmp/versao.json';
  try {
    try { await Neutralino.filesystem.remove(out); } catch(e){}
    await curlTo(UPDATE_URL + '?t=' + Date.now(), out, 15);
    const info = JSON.parse(await Neutralino.filesystem.readFile(out));
    if (info && info.version && info.url && /^https:\/\/(github\.com|raw\.githubusercontent\.com|objects\.githubusercontent\.com)\//.test(info.url) && newer(info.version, APP_VERSION)){
      updateInfo = info; showUpdateBar();
      if (manual) $('dlgSettings').close();
    } else if (manual) toast('Você já está na versão mais nova (' + APP_VERSION + ')');
  } catch(e){ if (manual) toast('Não consegui verificar agora. Confira a internet.'); }
}
function showUpdateBar(){
  const bar = $('updbar'); if (!updateInfo) return;
  // no celular o menu lateral cobre a tela toda: se ele estiver aberto, a faixa ficaria escondida atrás dele
  if ($('app').classList.contains('show-side')) toast('Nova versão do Atom: ' + updateInfo.version + '. Feche o menu para ver o botão de baixar.');
  bar.querySelector('.ut').innerHTML = '<b>Nova versão do Atom: ' + esc(updateInfo.version) + '</b>' + (updateInfo.notes ? ' · ' + esc(updateInfo.notes) : '');
  bar.hidden = false;
}
async function runUpdate(){
  if (IS_CAP && updateInfo){ toast('Baixe o arquivo e toque nele para instalar por cima'); openExternal(updateInfo.apk); return; }
  if (!updateInfo || updating) return;
  updating = true;
  const bar = $('updbar'), btn = $('updGo');
  btn.disabled = true; btn.textContent = 'Baixando…';
  const exe = NativeStore.base + '/tmp/Atom-Instalador.exe';
  try {
    try { await Neutralino.filesystem.remove(exe); } catch(e){}
    await curlTo(updateInfo.url, exe, 180);
    const st = await Neutralino.filesystem.getStats(exe);
    if (!st || st.size < 300000) throw new Error('arquivo incompleto');
    btn.textContent = 'Instalando…';
    bar.querySelector('.ut').innerHTML = '<b>Instalando a versão ' + esc(updateInfo.version) + '.</b> O Atom vai fechar e abrir sozinho em alguns segundos.';
    await saveNow(); await saveDrafts(true);
    try { await Neutralino.filesystem.remove(NativeStore.base + '/instancia.json'); } catch(e){}
    await Neutralino.os.execCommand('cmd /c start "" "' + exe.replace(/\//g, '\\') + '" /S', { background: true });
  } catch(e){
    updating = false; btn.disabled = false; btn.textContent = 'Atualizar agora';
    toast('Não consegui baixar a atualização. Tente de novo mais tarde.');
  }
}
$('updGo').addEventListener('click', runUpdate);
$('updLater').addEventListener('click', () => { $('updbar').hidden = true; });
$('btnCheckUpd').addEventListener('click', () => { $('btnCheckUpd').textContent = 'Verificando…'; checkUpdate(true).finally(() => { $('btnCheckUpd').textContent = 'Procurar atualizações'; }); });

/* ---------------- Início ---------------- */
async function init(){
  if (NATIVE){
    Neutralino.init();
    await NativeStore.findBase();
    diag('base', NativeStore.base);
    await NativeStore.mkdirp(NativeStore.base);
    diag('base exists', await NativeStore.exists(NativeStore.base));
    if (!(await singleInstance())) return;
    diag('single ok');
  }
  if (NATIVE){ try { machineName = (await Neutralino.os.getEnv('COMPUTERNAME')) || ''; } catch(e){} }
  if (IS_CAP){
    machineName = 'Celular';
    const CapApp = window.Capacitor.Plugins.App;
    try { APP_VERSION = (await CapApp.getInfo()).version; } catch(e){}
    CapApp.addListener('backButton', () => {
      if ($('lb').classList.contains('on')) return closeLightbox();
      if (menu) return closeMenu();
      const open = [...document.querySelectorAll('dialog[open]')];
      if (teOpen()) return teClose();
      if (open.length) return open[open.length - 1].close('');
      if (editing) return editing.finish(false);
      if (pinsEl.classList.contains('on')) return closePins();
      if (pvOn() && !$('app').classList.contains('show-side')) return closePdf();
      if (!$('app').classList.contains('show-side')) return $('app').classList.add('show-side');
      CapApp.minimizeApp();
    });
    CapApp.addListener('pause', () => { saveNow(); saveDrafts(true); });
    CapApp.addListener('resume', () => { scheduleSync(300); checkUpdate(false); });
    setTimeout(() => checkUpdate(false), 6000);
  }
  let hadData = false;
  try { hadData = await Store.init(); await loadDrafts(); diag('store ok', NativeStore.dataDir, hadData); } catch(e){ diag('store fail', String(e && (e.message || e.code) || e)); state = normalize(null); }
  applyTheme();
  renderAll({ toBottom: true });
  loadDraft();
  if (hadData) Store.gc();
  if (!hadData) save();
  if (NATIVE){
    await nativeSetup();
    setTimeout(() => checkUpdate(false), 6000);
    setInterval(() => checkUpdate(false), 6 * 3600 * 1000);
    const hidden = (window.NL_ARGS || []).includes('--minimizado');
    if (!hidden) await showWin();
  }
  drawSync();
  if (syncOn()) setTimeout(() => syncNow(false), 1500);
  if (!matchMedia('(hover:none)').matches) ta.focus();
}
addEventListener('beforeunload', () => { if (savePending && !NATIVE) WebStore.writeState(); if (!NATIVE) { try { localStorage.setItem('atom.drafts', draftsPayload()); } catch(e){} } });
init().catch(err => {
  console.error(err); diag('INIT FAIL', String(err && (err.message || err.code) || err));
  if (NATIVE) showWin();
  if (!state){ state = normalize(null); renderAll({ toBottom: true }); }
});
})();
