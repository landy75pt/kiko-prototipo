/* Kiko · app de histórias para adormecer (protótipo instalável) */
(function(){
'use strict';
const VERSAO = '2.4.0 · 17.12.2026';
const H = window.KIKO_HISTORIAS || [];
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

/* ---------- estado guardado só no aparelho ---------- */
const CHAVE = 'kiko.app.v2';
const S = Object.assign({amigo:'cao', nome:'', ritmo:'1', letra:'m', cancao:true, amigoHist:true, plano:'biblioteca', vistas:{}, iniciou:false},
  JSON.parse(localStorage.getItem(CHAVE) || '{}'));
const guardar = () => localStorage.setItem(CHAVE, JSON.stringify(S));

/* ---------- línguas ---------- */
const LINGUAS = window.KIKO_LINGUAS, TX = window.KIKO_T;
if(!S.lingua || !TX[S.lingua]){ const n=(navigator.language||'pt').toLowerCase();
  S.lingua = n.startsWith('fr') ? 'fr' : n.startsWith('it') ? 'it' : n.startsWith('en') ? 'en' : n.startsWith('de') ? 'gsw' : 'pt-PT'; }
const TRAD = window.KIKO_TRAD = window.KIKO_TRAD || {};
function t(k, v){ let x = (TX[S.lingua]||TX['pt-PT'])[k]; if(x===undefined) x = TX['pt-PT'][k];
  if(v && typeof x==='string') for(const i in v) x = x.replace('{'+i+'}', v[i]); return x; }
// história na língua escolhida (as cenas e imagens são sempre as do original)
function hl(h){ if(S.lingua==='pt-PT') return h; const tr=(TRAD[S.lingua]||{})[h.id]; return tr ? Object.assign({}, h, tr) : (h.col==='especiais' ? h : null); } // especiais ainda sem tradução aparecem em português
function disponiveis(){ return H.map(hl).filter(Boolean); }
const carregadas = {'pt-PT':true};
function carregarLingua(l, depois){
  if(carregadas[l]) return depois && depois();
  const sc=document.createElement('script'); sc.src='historias-'+l+'.js?v=48';
  sc.onload=()=>{ carregadas[l]=true; depois && depois(); }; sc.onerror=()=>{ depois && depois(); };
  document.head.appendChild(sc);
}
// canção do fim: menino ou menina (área dos pais); sem escolha, adivinha pelo nome (acaba em «a» = menina)
const NOMES_M_EM_A = /^(luca|andrea|nicola|elia|mattia|tobia|enea|joshua|jonah|noah|ilya|nikita|sasha|garcia)$/i; // nomes de menino que acabam em «a»
function sexoDe(nome){ const n=(nome||'').trim(); return /a$/i.test(n) && !NOMES_M_EM_A.test(n) ? 'f' : 'm'; }
function sexoCrianca(){ return S.sexo || sexoDe(S.nome); }
// nas especiais conta a criança (ou o animal) da história
const SEXO_ESPECIAIS = {201:'f',202:'f',203:'m',204:'f',205:'m',206:'f',207:'m',208:'m'};
function pintarLetra(h){
  const sx = (h && h.col==='especiais') ? (SEXO_ESPECIAIS[h.id] || sexoDe(h.serie)) : sexoCrianca();
  const L = TX[S.lingua] || TX['pt-PT'];
  const l = (sx==='f' && L.letraF) || L.letra || TX['pt-PT'].letra;
  $('#letra').innerHTML = l.map(x=>`<p>${x}</p>`).join('');
}
function aplicarLingua(){
  document.documentElement.lang = S.lingua;
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $$('[data-tp]').forEach(e => e.placeholder = t(e.dataset.tp));
  $$('[data-ta]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ta)));
  pintarLetra();
  $('#linguas').innerHTML = LINGUAS.map(l=>`<button data-l="${l.id}" class="${l.id===S.lingua?'sel':''}">${l.nome}</button>`).join('');
  $('#pLingua').innerHTML = LINGUAS.map(l=>`<option value="${l.id}"${l.id===S.lingua?' selected':''}>${l.nome}</option>`).join('');
  $('#grelhaAmigos').innerHTML = '';
}
function mudarLingua(l){
  S.lingua=l; guardar(); aplicarLingua();
  carregarLingua(l, () => { if(atual==='biblioteca') desenharBiblioteca(); if(atual==='amigo') desenharAmigos(); });
}

const AMIGOS = [
  ['cao','Cão'],['gato','Gato'],['coelho','Coelho'],['rato','Rato'],['cavalo','Cavalo'],['mocho','Mocho'],
  ['pinguim','Pinguim'],['raposa','Raposa'],['leao','Leão'],['urso','Urso'],['panda','Panda'],['elefante','Elefante'],
  ['ovelha','Ovelha'],['vaca','Vaca'],['porco','Porquinho'],['pato','Pato'],['dinossauro','Dinossauro'],['unicornio','Unicórnio']
];
const COLECOES = [
  {id:'especiais', nome:'Histórias especiais', sub:'Grátis · uma para cada um'},
  {id:'inicio', nome:'Começa aqui', sub:'Sempre grátis'},
  {id:'natal', nome:'Natal na Suíça', sub:'Dezembro', meses:[12]},
  {id:'inverno', nome:'Inverno', sub:'Tradições e neve', meses:[1,2]},
  {id:'primavera', nome:'Primavera', sub:'Tradições e flores', meses:[3,4,5]},
  {id:'verao', nome:'Verão', sub:'Lagos e montanhas', meses:[6,7,8]},
  {id:'outono', nome:'Outono', sub:'Colheitas e lanternas', meses:[9,10,11]},
  {id:'lendas', nome:'Lendas da Suíça', sub:'Histórias antigas'},
  {id:'animais', nome:'Animais da Suíça', sub:'Floresta, lagos e Alpes'},
  {id:'c3', nome:'Viagem à Lua', sub:'Série · uma por noite'},
  {id:'c1', nome:'Medo do escuro e sentimentos', sub:'Emoções'},
  {id:'amizade', nome:'Amizade', sub:'Amigos e vizinhos'},
];
/* A coleção da época do ano aparece logo a seguir a «Começa aqui». */
function colecoesOrdenadas(){
  const mes = new Date().getMonth()+1;
  const daEpoca = COLECOES.find(c => c.meses && c.meses.includes(mes));
  const fixas = COLECOES.slice(0,2); // «Histórias especiais» (em grelha, lado a lado) e «Começa aqui» ficam sempre no topo
  return daEpoca ? [...fixas, daEpoca, ...COLECOES.filter(c => !fixas.includes(c) && c!==daEpoca)] : COLECOES;
}
const NEVA = {neve:1, lanternas:1, igreja:1};
const img = n => 'img/kiko/' + n + '.webp';
const fundo = n => 'img/fundos/' + n + '.webp';
const familia = n => 'img/familia/' + n + '.webp?v=54'; // mudar o número quando um desenho muda (o telemóvel guarda as imagens)

/* ---------- céu estrelado ---------- */
(function(){ const c=$('#ceu'); for(let i=0;i<70;i++){ const e=document.createElement('i');
  e.style.left=Math.random()*100+'%'; e.style.top=Math.random()*75+'%'; e.style.animationDelay=(Math.random()*4)+'s';
  if(Math.random()<.2){e.style.width=e.style.height='3px'} c.appendChild(e);} })();

/* ---------- selo Made in Switzerland ---------- */
const SELO = `<svg viewBox="0 0 100 100" aria-label="Made in Switzerland"><defs><path id="cs" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs>
<g opacity=".6"><circle cx="50" cy="50" r="47" fill="none" stroke="#f8ecd2" stroke-width="1.6"/><circle cx="50" cy="50" r="29" fill="none" stroke="#f8ecd2" stroke-width="1"/>
<text font-size="10" font-family="Nunito,sans-serif" font-weight="800" fill="#f8ecd2"><textPath href="#cs" textLength="234" lengthAdjust="spacing">MADE IN SWITZERLAND · MADE IN SWITZERLAND ·</textPath></text></g>
<rect x="37" y="37" width="26" height="26" rx="3.5" fill="#DA291C"/><path d="M47.3 42h5.4v5.3H58v5.4h-5.3V58h-5.4v-5.3H42v-5.4h5.3z" fill="#fff"/></svg>`;
$$('.selo-wrap').forEach(e => e.innerHTML = SELO);

/* ---------- navegação ---------- */
let atual = 'abertura';
function ir(id){
  if(id===atual) return;
  if(id!=='historia') ecraLigado(false);
  if(atual==='historia') pararHistoria();
  $('#'+atual).classList.remove('ativo');
  $('#'+id).classList.add('ativo');
  atual = id;
  if(id==='biblioteca') desenharBiblioteca();
  if(id==='amigo') desenharAmigos();
  if(id==='nome'){ campoNome.value=S.nome||''; $('#btnNomeOk').disabled=!campoNome.value.trim(); setTimeout(()=>campoNome.focus(),400); }
  if(id==='porta') novaConta();
  if(id==='pais') preencherPais();
  if(id==='planos') marcarPlano();
  $$('.tab').forEach(t => t.classList.toggle('ativo', t.dataset.ir===id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if(b){ ir(b.dataset.ir); } });
function aviso(t){ const a=$('#aviso'); a.textContent=t; a.classList.add('ve'); clearTimeout(aviso.t); aviso.t=setTimeout(()=>a.classList.remove('ve'),2600); }

$('#btnComecar').onclick = () => { desbloquearSom(); ir(!S.nome ? 'nome' : (S.iniciou ? 'biblioteca' : 'amigo')); };

/* ---------- nome da criança (só o nome, no início) ---------- */
const campoNome = $('#nomeCrianca');
campoNome.oninput = () => { $('#btnNomeOk').disabled = !campoNome.value.trim(); };
campoNome.onkeydown = e => { if(e.key==='Enter' && campoNome.value.trim()) $('#btnNomeOk').click(); };
$('#btnNomeOk').onclick = () => { S.nome = campoNome.value.trim().slice(0,20); guardar(); campoNome.blur(); ir(S.iniciou ? 'biblioteca' : 'amigo'); };

/* ---------- amigo animal ---------- */
let escolha = S.amigo;
function desenharAmigos(){
  escolha = S.amigo;
  const g = $('#grelhaAmigos');
  if(!g.childElementCount){
    g.innerHTML = AMIGOS.map(([id]) => `<button class="amigo-op" data-a="${id}"><img src="${img(id)}" alt="" loading="lazy"><span>${t('amigos')[id]}</span></button>`).join('');
    g.onclick = e => { const b=e.target.closest('.amigo-op'); if(!b) return; escolha=b.dataset.a; marcarAmigo(); };
  }
  marcarAmigo();
  $('#amigo .voltar').style.visibility = S.iniciou ? 'visible' : 'hidden';
}
function marcarAmigo(){
  $$('.amigo-op').forEach(b => b.classList.toggle('sel', b.dataset.a===escolha));
  $('#amigoGrande').src = img(escolha);
}
$('#btnAmigoOk').onclick = () => { S.amigo=escolha; S.iniciou=true; guardar(); ir('biblioteca'); };

/* ---------- biblioteca ---------- */
function desenharBiblioteca(){
  $('#amigoMini').src = img(S.amigo);
  $('#ola').textContent = S.nome ? t('olaNome',{n:S.nome}) : t('ola');
  let html = '';
  const vazias = [], HL = disponiveis();
  for(const c of colecoesOrdenadas()){
    const grelha = c.id==='especiais';
    const lista = HL.filter(h => h.col===c.id).sort((a,b)=> grelha ? a.id-b.id : (!!S.vistas[a.id])-(!!S.vistas[b.id]));
    const [cNome, cSub] = t('colecoes')[c.id] || [c.nome, c.sub];
    if(!lista.length){ vazias.push([cNome, cSub]); continue; }
    html += `<div class="col"><div class="col-titulo"><h3>${cNome}</h3><small>${cSub}</small></div><div class="fila${grelha?' grelha':''}${lista.length===1?' so1':''}">`;
    for(const h of lista){
      const cena = h.cenas[0];
      const pose = poseKiko(h, h.cenas[Math.min(1,h.cenas.length-1)].kiko);
      html += `<button class="cartao-h${S.vistas[h.id]?' lido':''}" data-h="${h.id}">
        <div class="capa" style="background-image:url(${fundo(cena.fundo)})"><span class="num">${h.gratis?t('gratis'):h.id}</span>${S.vistas[h.id]?`<span class="vista">🌙 ${t('vista')}</span>`:''}<img class="${cena.par?'par':''}" src="${cena.par?familia(cena.par):img(pose)}" alt="" loading="lazy"></div>
        <div class="info"><b>${h.titulo}</b>${h.serie?`<p class="serie">${h.serie} · ${t('aventura1')}</p>`:''}<p>${minutos(h)} ${t('min')} · ${h.licao}</p></div></button>`;
    }
    html += '</div></div>';
  }
  if(vazias.length) html += `<div class="col"><div class="col-titulo"><h3>${t('emBreve')}</h3><small>${S.lingua==='pt-PT'?t('cemHistorias'):t('maisTraducoes')}</small></div><div class="embreve">${vazias.map(([n,s])=>`<div>${n}<small>${s}</small></div>`).join('')}</div></div>`;
  $('#colecoes').innerHTML = html;
}
$('#colecoes').addEventListener('click', e => { const b=e.target.closest('.cartao-h'); if(b){ desbloquearSom(); abrirHistoria(+b.dataset.h); } });
function minutos(h){ return Math.max(3, Math.round(duracaoTotal(h)/60)); }

/* ---------- pose do Kiko: nas histórias de pirilampo, aparece como o amigo escolhido ---------- */
const POSES_AMIGO = {'a-acenar':1,'a-voar':1,'cara-feliz':1,'cara-curiosa':1};
function poseKiko(h, pose){
  if(pose==='amigo') return S.amigo;
  if(S.amigoHist && h.col!=='especiais' && h.kikoEm.startsWith('pirilampo') && POSES_AMIGO[pose]) return S.amigo;
  return pose;
}

/* ---------- leitor da história ---------- */
let H0=null, p=0, aTocar=false, modoEu=false, temporizador=null, audio=null, inicioPar=0, restante=0, fundoVez=0, cenaAtual=-1, posVez=0;
const POS = [[50,27],[30,30],[70,26],[36,24],[64,31]];
const POS_PAR = [[68,22],[72,27],[64,20]]; // quando há companheiro, o Kiko fica à direita, por cima

function abrirHistoria(id){
  const h0 = H.find(h => h.id===id); H0 = h0 && (hl(h0) || h0); if(!H0) return;
  p=0; cenaAtual=-1; modoEu=false; aTocar=false; acabou=false;
  $('#hTitulo').textContent = H0.titulo;
  $('#boanoite').classList.remove('ativo'); $('#escuro').classList.remove('ativo');
  $$('#letra p').forEach(x=>x.classList.remove('ve'));
  $('#painel').style.opacity=1; $('.h-topo').style.opacity=1;
  $$('.fundo').forEach(f=>{f.classList.remove('ativo'); f.style.backgroundImage='';});
  $('#btnModo').classList.remove('on');
  document.body.className = 'letra-'+S.letra;
  // pré-carregar imagens
  H0.cenas.forEach(c => { new Image().src=fundo(c.fundo); new Image().src=img(poseKiko(H0,c.kiko)); });
  ir('historia');
  prepararAudio();
  mostrar(0, true);
  botaoPlay(); atualizarInfo();
}
function cenaDe(i){ let k=0; H0.cenas.forEach((c,j)=>{ if(c.de<=i) k=j; }); return k; }
function mostrar(i, primeira){
  p = Math.max(0, Math.min(H0.paragrafos.length-1, i));
  const k = cenaDe(p);
  if(k!==cenaAtual){ mudarCena(k, primeira); }
  const t = $('#texto');
  t.classList.add('some');
  const par = H0.paragrafos[p];
  palavrasEl = [];
  parT = 0; parDur = duracaoPar(H0,p)*1000; lidas = -1;
  setTimeout(() => {
    t.innerHTML = '';
    par.split(/(\s+)/).forEach(w => { if(/^\s+$/.test(w)){ t.appendChild(document.createTextNode(w)); return; }
      if(!w) return; const sp=document.createElement('span'); sp.textContent=w; sp.className='pal'; t.appendChild(sp); palavrasEl.push(sp); });
    if(modoEu) palavrasEl.forEach(x=>x.classList.add('lida'));
    t.classList.remove('some');
  }, primeira ? 0 : 450);
  if(!aArrastar && !(audio && audio.duration)) $('#barra').style.width = (p/H0.paragrafos.length*100)+'%';
  atualizarInfo();
}
function mudarCena(k, primeira){
  cenaAtual = k; const c = H0.cenas[k];
  const [a,b] = fundoVez%2 ? [$('#fundoB'),$('#fundoA')] : [$('#fundoA'),$('#fundoB')];
  fundoVez++;
  a.style.backgroundImage = `url(${fundo(c.fundo)})`;
  a.className = 'fundo ativo ' + (fundoVez%2 ? 'anda1' : 'anda2');
  b.classList.remove('ativo');
  neve(!!NEVA[c.fundo]);
  // companheiro da família (Babi, Karoline, Balu, Maria, Wini, Maggie), numa camada à parte
  const par = $('#parImg');
  if(c.par){ const src = familia(c.par);
    if(!par.src.endsWith(src)){ par.classList.remove('ve'); setTimeout(()=>{ par.src = src; par.classList.add('ve'); }, primeira?0:600); }
    else par.classList.add('ve');
  } else par.classList.remove('ve');
  // o Kiko voa para o novo sítio e muda de pose
  const voo = $('#kikoVoo'), im = $('#kikoImg'), nova = img(poseKiko(H0, c.kiko));
  const pos = c.par ? POS_PAR[(posVez++)%POS_PAR.length] : POS[(posVez++)%POS.length];
  if(primeira){ im.src = nova; voo.style.left=pos[0]+'%'; voo.style.top=pos[1]+'%'; return; }
  voo.classList.add('troca');
  setTimeout(() => { im.src = nova; voo.style.left=pos[0]+'%'; voo.style.top=pos[1]+'%'; }, 650);
  setTimeout(() => voo.classList.remove('troca'), 1300);
}
function palavras(i){ return H0.paragrafos[i].split(/\s+/).length; }
function duracaoPar(h,i){ // ritmo calmo de narradora (~125 palavras por minuto) + pausa
  const w = h.paragrafos[i].split(/\s+/).length; return (w/2.1 + 1.4) / parseFloat(S.ritmo||1);
}
function duracaoTotal(h){ let s=0; for(let i=0;i<h.paragrafos.length;i++) s+=duracaoPar(h,i); return s; }

/* Áudio gravado: quando existir audio/h<id>.mp3 (e opcionalmente "marcas" com o início de cada parágrafo, em segundos),
   o leitor toca o ficheiro e o texto acompanha a voz. Sem ficheiro, o texto avança sozinho ao ritmo de uma narradora calma. */
function prepararAudio(){
  if(audio){ audio.pause(); audio=null; }
  if(!H0.audio) return;
  audio = new Audio(H0.audio); audio.preload='auto';
  audio.addEventListener('timeupdate', () => { if(acabou || !audio) return; const i = parAudio(audio.currentTime); if(i!==p) mostrar(i);
    if(!aArrastar && audio.duration) $('#barra').style.width = (audio.currentTime/audio.duration*100)+'%'; });
  audio.addEventListener('ended', fimHistoria);
  sessaoMedia();
}
// ecrã bloqueado: mostra o Kiko e a história, com botões de tocar/pausa
function sessaoMedia(){
  if(!('mediaSession' in navigator) || !H0) return;
  try{
    navigator.mediaSession.metadata = new MediaMetadata({title: H0.titulo, artist: 'Kiko', album: 'Kiko · '+(S.nome||''),
      artwork: [{src: new URL('icons/icon-512.png', location.href).href, sizes:'512x512', type:'image/png'},
                {src: new URL('icons/icon-192.png', location.href).href, sizes:'192x192', type:'image/png'}]});
    navigator.mediaSession.setActionHandler('play', () => tocar());
    navigator.mediaSession.setActionHandler('pause', () => pausar());
    navigator.mediaSession.setActionHandler('seekto', d => { if(audio && audio.duration) irPara(d.seekTime/audio.duration); });
  }catch(e){}
}
function parAudio(t){
  if(H0.marcas){ let k=0; H0.marcas.forEach((m,j)=>{ if(m<=t) k=j; }); return k; }
  const tot = H0.paragrafos.reduce((s,_,i)=>s+palavras(i),0); let acc=0;
  for(let i=0;i<H0.paragrafos.length;i++){ acc+=palavras(i); if(acc/tot*audio.duration > t) return i; }
  return H0.paragrafos.length-1;
}
/* relógio da leitura: as palavras acendem-se ao ritmo de uma narradora calma e a história avança sozinha */
let palavrasEl=[], parT=0, parDur=1, lidas=-1, ultimo=0, acabou=false;
function botaoPlay(){ $('#btnPlay').textContent = aTocar ? '❚❚' : '▶'; $('#btnPlay').setAttribute('aria-label', aTocar?t('pausa'):t('continuarPlay')); }
/* ecrã sempre ligado enquanto o Kiko conta a história (o telemóvel não bloqueia) */
let wakeLock=null, querEcra=false;
async function ecraLigado(on){
  querEcra=on;
  try{
    if(on && !wakeLock && 'wakeLock' in navigator && document.visibilityState==='visible'){
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock=null; });
    } else if(!on && wakeLock){ const w=wakeLock; wakeLock=null; await w.release(); }
  }catch(e){ wakeLock=null; }
}
document.addEventListener('visibilitychange', () => { if(document.visibilityState==='visible' && querEcra) ecraLigado(true); });
function tocar(){
  aTocar=true; ultimo=performance.now(); botaoPlay(); ecraLigado(true);
  if(audio && !modoEu) audio.play().catch(()=>{});
  atualizarInfo();
}
function pausar(){
  aTocar=false; botaoPlay(); if(!acabou) ecraLigado(false);
  if(audio) audio.pause();
  atualizarInfo();
}
setInterval(() => {
  const agora=performance.now(), dt=agora-ultimo; ultimo=agora;
  // voz gravada: as palavras acendem-se ao ritmo do áudio, entre o início deste parágrafo e o do seguinte
  if(audio && H0 && H0.marcas && atual==='historia' && aTocar && !modoEu && !acabou && !document.hidden && palavrasEl.length){
    const t=audio.currentTime, ini=H0.marcas[p];
    const fim=(p+1<H0.marcas.length ? H0.marcas[p+1] : (audio.duration||t+1)) - 0.9;
    if(fim>ini){ const n=Math.max(0,Math.min(palavrasEl.length, Math.round((t-ini)/(fim-ini)*palavrasEl.length + 0.5)));
      if(n!==lidas){ lidas=n; palavrasEl.forEach((x,i)=>x.classList.toggle('lida', i<n)); } }
    return;
  }
  if(atual!=='historia' || !H0 || !aTocar || modoEu || audio || acabou || document.hidden) return;
  parT += Math.min(dt, 400);
  const n = Math.floor(parT/(parDur-1200) * palavrasEl.length);
  if(n!==lidas){ lidas=n; palavrasEl.forEach((x,i)=>x.classList.toggle('lida', i<n)); }
  const tot=H0.paragrafos.length;
  if(!aArrastar) $('#barra').style.width = ((p + Math.min(1,parT/parDur))/tot*100)+'%';
  if(parT>=parDur){ if(p<tot-1) mostrar(p+1); else fimHistoria(); }
}, 100);
function pararHistoria(){ if(audio){audio.pause();} pararCancao(); neve(false); aTocar=false; botaoPlay(); }
function saltar(d){
  const n = p+d; if(n<0) return;
  if(n>=H0.paragrafos.length) return fimHistoria();
  if(audio && H0.marcas){ audio.currentTime = H0.marcas[n]; }
  mostrar(n);
}
/* barra da história: arrastar com o dedo para a frente e para trás */
let aArrastar=false;
function irPara(f){
  f = Math.max(0, Math.min(.999, f)); if(!H0 || acabou) return;
  const tot = H0.paragrafos.length;
  if(audio && audio.duration){
    audio.currentTime = f*audio.duration;
    const i = parAudio(audio.currentTime); if(i!==p) mostrar(i);
    $('#barra').style.width = (f*100)+'%';
  } else {
    const x = f*tot, i = Math.floor(x);
    if(i!==p) mostrar(i);
    parT = (x-i)*parDur; lidas=-1; ultimo=performance.now();
    $('#barra').style.width = (f*100)+'%';
  }
}
(function(){
  // só muda de sítio quando se arrasta (mais de 8 px); um toque acidental não faz saltar a história
  const zona = $('.progresso'); let x0=0, mexeu=false;
  const fr = e => Math.max(0, Math.min(1, (e.clientX - zona.getBoundingClientRect().left)/zona.getBoundingClientRect().width));
  zona.addEventListener('pointerdown', e => { if(modoEu || acabou) return; aArrastar=true; mexeu=false; x0=e.clientX;
    try{ zona.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
  zona.addEventListener('pointermove', e => { if(!aArrastar) return;
    if(!mexeu && Math.abs(e.clientX-x0) > 8){ mexeu=true; zona.classList.add('arrasta'); }
    if(mexeu) $('#barra').style.width = (fr(e)*100)+'%'; });
  const larga = e => { if(!aArrastar) return; aArrastar=false; zona.classList.remove('arrasta'); if(mexeu) irPara(fr(e)); };
  zona.addEventListener('pointerup', larga); zona.addEventListener('pointercancel', () => { aArrastar=false; zona.classList.remove('arrasta'); });
})();
function atualizarInfo(){
  const ab={a:p+1, b:H0.paragrafos.length};
  $('#modoInfo').textContent = modoEu ? t('lerEuInfo',ab)
    : (aTocar ? t('deN',ab) : (p===0 && parT===0 ? t('carregaPlay') : t('emPausa')));
}
$('#btnPlay').onclick = () => { desbloquearSom(); aTocar ? pausar() : tocar(); };
$('#btnAnt').onclick = () => saltar(-1);
$('#btnSeg').onclick = () => saltar(1);
$('#btnFechar').onclick = () => ir('biblioteca');
$('#btnModo').onclick = () => {
  modoEu = !modoEu; $('#btnModo').classList.toggle('on', modoEu);
  if(modoEu){ palavrasEl.forEach(x=>x.classList.add('lida')); if(audio) audio.pause(); aviso(t('avisoLerEu')); }
  else { aviso(t('avisoVolta')); if(aTocar) tocar(); }
  atualizarInfo();
};
function outra(){
  const HL = disponiveis(), vistas = HL.filter(h=>!S.vistas[h.id] && h.id!==H0.id);
  const pool = vistas.length ? vistas : HL.filter(h=>h.id!==H0.id);
  if(!pool.length) return ir('biblioteca');
  abrirHistoria(pool[Math.floor(Math.random()*pool.length)].id);
}
$('#btnOutra').onclick = () => { pararHistoria(); outra(); };
$('#bnOutra').onclick = () => { pararHistoria(); outra(); };
$('#bnVoltar').onclick = () => ir('biblioteca');
// toques no texto: em «Ler eu», tocar avança
$('#texto').onclick = () => { if(modoEu) saltar(1); };

function fimHistoria(){
  if(acabou) return; acabou=true;
  S.vistas[H0.id]=true; guardar();
  // canção no mesmo leitor da voz, logo a seguir (assim toca mesmo com o ecrã bloqueado); no fim volta à biblioteca
  const fimTotal = ESCURO_INI+ESCURO_DUR+3;
  let cancaoNoLeitor = false;
  if(audio && S.cancao){
    try{ audio.pause(); audio.src='audio/caixinha-fim.mp3?v=1'; audio.currentTime=0; audio.onended=voltarDoFim; audio.play().catch(()=>{}); cancaoNoLeitor=true; }catch(e){}
  }
  clearTimeout(fimTimer); fimTimer = setTimeout(voltarDoFim, (S.cancao ? 1.2+fimTotal : 20)*1000);
  $('#painel').style.opacity=0; $('.h-topo').style.opacity=0;
  const nomeFim = (H0 && H0.col==='especiais' && H0.serie) ? H0.serie : S.nome; // nas especiais, o nome da criança (ou animal) da história
  pintarLetra(H0);
  $('#bnTitulo').textContent = nomeFim ? t('boaNoiteNome',{n:nomeFim}) : t('boaNoite');
  setTimeout(()=>{
    $('#boanoite').classList.add('ativo');
    const linhas = $$('#letra p');
    // cada linha entra com a sua frase da melodia de Brahms (tempos medidos em tools/celesta.py; o som começa 0,3 s depois)
    const FRASES=[0, 4.94, 9.64, 14.44];
    linhas.forEach((l,i)=> setTimeout(()=> atual==='historia' && l.classList.add('ve'), S.cancao ? 300 + FRASES[i]*1000 - 150 : 1500 + i*3200));
    if(S.cancao && !cancaoNoLeitor) tocarCancao();
    setTimeout(()=> atual==='historia' && $('#escuro').classList.add('ativo'), ESCURO_INI*1000 + 300);
  }, 1200);
}
$('#escuro').onclick = () => $('#escuro').classList.remove('ativo');
let fimTimer=0;
function voltarDoFim(){ clearTimeout(fimTimer); if(atual==='historia' && acabou){ $('#escuro').classList.remove('ativo'); $('#boanoite').classList.remove('ativo'); ir('biblioteca'); window.scrollTo(0,0); } }

/* ---------- neve ---------- */
let neveLiga=false, flocos=[], neveRAF=0;
function neve(on){
  const cv=$('#neve'), ctx=cv.getContext('2d');
  if(on===neveLiga) return; neveLiga=on;
  if(!on){ cancelAnimationFrame(neveRAF); ctx.clearRect(0,0,cv.width,cv.height); return; }
  const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=innerWidth*dpr; cv.height=innerHeight*dpr;
  flocos = Array.from({length:70},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:(Math.random()*2.2+.8)*dpr,v:(Math.random()*.5+.25)*dpr,f:Math.random()*6}));
  (function anda(){
    ctx.clearRect(0,0,cv.width,cv.height); ctx.fillStyle='rgba(255,255,255,.85)';
    for(const s of flocos){ s.y+=s.v; s.f+=.01; s.x+=Math.sin(s.f)*.3*dpr; if(s.y>cv.height){s.y=-5;s.x=Math.random()*cv.width}
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill(); }
    neveRAF=requestAnimationFrame(anda);
  })();
}

/* ---------- canção do Kiko (caixinha de música, melodia «Schlaf, Chindli, schlaf») ---------- */
let AC=null, cancaoNos=[];
function desbloquearSom(){ try{ if(!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); } if(AC.state==='suspended') AC.resume();
  setTimeout(()=>{ try{ carregarCaixinhaReal(); }catch(e){} }, 1500);
  const b=AC.createBuffer(1,1,22050), s=AC.createBufferSource(); s.buffer=b; s.connect(AC.destination); s.start(0);}catch(e){} }
// Melodia «Schlaf, Chindli, schlaf» (Reichardt), em Dó: mi ré ré dó / dó mi sol sol fá fá mi / ...
// [nota da melodia, duração em tempos, acorde]
const MELODIA = [
  ['E5',2,'C'],['D5',1,'G'],['D5',1,'G'],['C5',3,'C'],[null,1],
  ['C5',1,'C'],['E5',1,'C'],['G5',1,'C'],['G5',1,'C'],['F5',1,'G7'],['F5',1,'G7'],['E5',3,'C'],[null,1],
  ['C5',1,'C'],['F5',1,'G7'],['F5',1,'G7'],['E5',1,'C'],['E5',1,'C'],['D5',1,'G'],['D5',1,'G'],['C5',2,'C'],
  ['G4',1,'G'],['E5',1,'C'],['E5',1,'C'],['D5',1,'G'],['D5',1,'G'],['C5',1,'C'],['C5',1,'C'],['G4',2,'G'],[null,1],
  ['E5',2,'C'],['D5',1,'G'],['D5',1,'G'],['C5',4,'C'],[null,2]
];
const ACORDES = { C:['C3','G3','C4','E4','G4'], G:['G2','D4','G3','B3','D4'], G7:['G2','F4','G3','B3','D4'] };
function freq(n){ const i={C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[n[0]]; return 440*Math.pow(2,(i+12*(+n[1]-4))/12); }
const ESCURO_INI = 16, ESCURO_DUR = 25;
function notasCancao(){
  // [frequência, início em s, força]: melodia + baixo e arpejo suave do acorde, como num cilindro de caixinha de música
  const notas=[]; let t=0; const tempo=.46, fim=ESCURO_INI+ESCURO_DUR;
  const abranda = s => { const p=Math.max(0,Math.min(1,(s-ESCURO_INI)/ESCURO_DUR)); return 1+1.1*p*p; };
  let semente=11; const rnd=()=> (semente=(semente*16807)%2147483647)/2147483647;
  let acordeAnt=null;
  for(let rep=0; rep<3 && t<fim; rep++){
    for(const [n,d,ac] of MELODIA){
      if(t>fim) break;
      const passo=tempo*abranda(t);
      if(n){
        notas.push([freq(n), t+rnd()*.012, .9+rnd()*.15]);
        if(ac && ac!==acordeAnt){                    // mudança de acorde: baixo no tempo
          const A=ACORDES[ac]; notas.push([freq(A[0])*2, t+.008, .55]);
        }
        if(ac){                                      // arpejo leve nos meios-tempos
          const A=ACORDES[ac];
          for(let k=0;k<d;k++){
            const nota=A[2+((k+(ac!==acordeAnt?0:1))%3)];
            notas.push([freq(nota), t+(k+.5)*passo+rnd()*.01, .32+rnd()*.06]);
          }
        }
        acordeAnt=ac||acordeAnt;
      }
      t+=d*passo;
    }
    t+=tempo*2*abranda(t); acordeAnt=null;
  }
  return notas;
}
function sintetizarCaixinha(){
  const sr=AC.sampleRate, notas=notasCancao();
  const dur=ESCURO_INI+ESCURO_DUR+2.5;
  const buf=AC.createBuffer(2, Math.ceil(dur*sr), sr), L=buf.getChannelData(0), R=buf.getChannelData(1);
  // lamela de aço: parciais inarmónicos de uma barra presa numa ponta (1 : 5,4 : 15) + um 2.º modo e um leve batimento
  const PARC=[[1,1,1],[1.0018,.35,1],[2.0,.10,.45],[5.40,.16,.12],[8.9,.05,.05],[15.1,.03,.025]];
  for(const [f0,t0,vol] of notas){
    if(t0>=dur-.1) continue;
    const i0=Math.floor(t0*sr), queda=Math.min(2.2, 1.1*Math.pow(523/f0,.6)); // notas graves soam mais tempo
    const pan=Math.max(-.35,Math.min(.35,Math.log2(f0/523)*.3)), gl=1-pan, gr=1+pan;
    for(const [r,a,tq] of PARC){
      const f=f0*r; if(f>sr*.42) continue;
      const tau=queda*tq, w=2*Math.PI*f/sr, k=Math.exp(-1/(tau*sr)), np=Math.min(L.length-i0, Math.floor(tau*6*sr));
      const c2=2*Math.cos(w); let y1=0, y2=-Math.sin(w), e=a*vol*.2;
      for(let i=0;i<np;i++){
        const y=c2*y1-y2; y2=y1; y1=y;
        const v=y*e*(i<40 ? i/40 : 1); e*=k;
        L[i0+i]+=v*gl; R[i0+i]+=v*gr;
      }
    }
  }
  let pico=0; for(let i=0;i<L.length;i++){ pico=Math.max(pico,Math.abs(L[i]),Math.abs(R[i])); }
  const g=pico>0 ? .85/pico : 1; for(let i=0;i<L.length;i++){ L[i]*=g; R[i]*=g; }
  return buf;
}
function salaSuave(){
  const sr=AC.sampleRate, n=Math.floor(1.6*sr), ir=AC.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3); }
  const cv=AC.createConvolver(); cv.buffer=ir; return cv;
}
let bufCaixinha=null, bufReal=null, aCarregarReal=false;
// gravação montada com notas de uma caixinha de música verdadeira (audio/caixinha.mp3); o sintetizador fica só de reserva
function carregarCaixinhaReal(){
  if(bufReal||aCarregarReal||!AC) return; aCarregarReal=true;
  fetch('audio/caixinha.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(ab=>new Promise((ok,ko)=>AC.decodeAudioData(ab,ok,ko)))
    .then(b=>{ bufReal=b; }).catch(()=>{ aCarregarReal=false; });
}
function tocarCancao(){
  if(!AC) return; pararCancao();
  if(!bufReal && !bufCaixinha) bufCaixinha=sintetizarCaixinha();
  const mestre=AC.createGain(), seco=AC.createGain(), molhado=AC.createGain(), sala=salaSuave();
  seco.gain.value=1; molhado.gain.value=bufReal ? 0 : .22;
  const fonte=AC.createBufferSource(); fonte.buffer=bufReal||bufCaixinha;
  fonte.connect(seco); fonte.connect(sala); sala.connect(molhado);
  seco.connect(mestre); molhado.connect(mestre); mestre.connect(AC.destination);
  // volume acompanha a luz: cheio até o ecrã começar a escurecer, depois desce até ao silêncio em 20 s
  const t0=AC.currentTime+.3, V=.5, curva=new Float32Array(64);
  for(let i=0;i<64;i++){ const p=i/63; curva[i]=V*Math.pow(1-p,0.7)+.0001; }
  mestre.gain.setValueAtTime(V,t0);
  mestre.gain.setValueCurveAtTime(curva,t0+ESCURO_INI,ESCURO_DUR);
  fonte.start(t0); fonte.stop(t0+ESCURO_INI+ESCURO_DUR+.5);
  cancaoNos=[mestre];
}
function pararCancao(){ cancaoNos.forEach(n=>{ try{ n.gain.cancelScheduledValues(0); n.gain.value=0; n.disconnect(); }catch(e){} }); cancaoNos=[]; }

/* ---------- porta dos pais ---------- */
let certo=12, dig='';
function novaConta(){ const a=4+Math.floor(Math.random()*6), b=3+Math.floor(Math.random()*6); certo=a+b; dig='';
  $('#conta').textContent=`${a} + ${b} = ?`; $('#resposta').textContent=''; }
(function(){ const t=$('#teclado'); t.innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button data-k="${k}">${k}</button>`).join('');
  t.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const k=b.dataset.k;
    if(k==='⌫') dig=dig.slice(0,-1); else if(k==='OK'){ if(+dig===certo) return ir('pais'); const r=$('#resposta'); r.classList.remove('erro'); void r.offsetWidth; r.classList.add('erro'); dig=''; }
    else if(dig.length<2) dig+=k;
    $('#resposta').textContent=dig; }; })();

/* ---------- pais ---------- */
function preencherPais(){
  $('#pNome').value=S.nome; $('#pSexo').value=sexoCrianca(); $('#pRitmo').value=S.ritmo; $('#pLetra').value=S.letra; $('#pCancao').checked=S.cancao; $('#pAmigoHist').checked=S.amigoHist;
  $('#pPlano').textContent = {biblioteca:t('planoTeste'),familia:t('pFamilia'),voz:t('pVoz')}[S.plano];
  $('#versao').textContent = t('versao',{v:VERSAO});
  $('#pLingua').value = S.lingua;
}
$('#pNome').oninput=e=>{ S.nome=e.target.value.trim().slice(0,20); guardar(); };
$('#pLingua').onchange=e=>mudarLingua(e.target.value);
$('#linguas').onclick=e=>{ const b=e.target.closest('[data-l]'); if(b) mudarLingua(b.dataset.l); };
$('#pSexo').onchange=e=>{ S.sexo=e.target.value; guardar(); };
$('#pRitmo').onchange=e=>{ S.ritmo=e.target.value; guardar(); };
$('#pLetra').onchange=e=>{ S.letra=e.target.value; guardar(); };
$('#pCancao').onchange=e=>{ S.cancao=e.target.checked; guardar(); };
$('#pAmigoHist').onchange=e=>{ S.amigoHist=e.target.checked; guardar(); };
$('#pReset').onclick=()=>{ S.vistas={}; guardar(); aviso(t('avisoReset')); };

/* ---------- planos ---------- */
function marcarPlano(){ $$('.plano').forEach(p=>p.classList.toggle('atual', p.dataset.plano===S.plano)); }
$('#planos').addEventListener('click', e=>{ const b=e.target.closest('.plano .btn-ouro'); if(!b) return;
  aviso(t('avisoPagar')); });

/* ---------- arranque ---------- */
aplicarLingua(); carregarLingua(S.lingua, () => { if(atual==='biblioteca') desenharBiblioteca(); });
if(S.iniciou) $('#amigoMini').src=img(S.amigo);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
window.KIKO = {ir, abrirHistoria, fimHistoria, S, sintetizarCaixinha, notasCancao, desbloquearSom, carregarCaixinhaReal, temReal:()=>!!bufReal, ESCURO_INI, ESCURO_DUR}; // para testes
})();
