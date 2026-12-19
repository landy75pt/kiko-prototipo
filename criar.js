/* Kiko · «Cria a tua história» (plano Família e Voz dos pais)
   A criança escolhe o herói, conta a sua ideia e o sítio; o Kiko escreve a história (servidor do Kiko, chave nunca no aparelho)
   e ela fica guardada em «As minhas histórias», neste aparelho. */
(function(){
'use strict';
const K = window.KIKO, S = K.S, $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const API = window.KIKO_API || 'https://kiko-api-74na.onrender.com';
const LIMITE_MES = 8;                       // histórias próprias por mês no plano Família (decisão do Carlos)
const PREMIUM = () => S.plano==='familia' || S.plano==='voz';

/* ---------- textos ---------- */
const TXT = {
'pt-PT': {
  cartaoT:'Cria a tua história', cartaoS:'Tu dás a ideia, o Kiko escreve', so:'Plano Família',
  minhas:'As minhas histórias', minhasS:'Criadas por ti com o Kiko',
  heroiT:'Quem é o herói da tua história?', eu:'Eu', meuAmigo:'O meu amigo', outra:'Outra personagem',
  outraPh:'Ex.: uma girafa chamada Lili', outraNota:'Como se chama e o que é?',
  ideiaT:'Qual é a tua ideia?', ideiaNota:'Conta ao Kiko o que queres que aconteça. Podes carregar no 🎤 do teclado e dizer em voz alta.',
  ideiaPh:'Ex.: vamos à Lua buscar uma estrela que se perdeu',
  ideias:['🌙 Uma viagem à Lua','🏔️ Um piquenique nos Alpes','🐉 Um dragão com soluços','🌊 Um tesouro no fundo do lago','🎪 Um circo de animais','🍫 Uma fábrica de chocolate'],
  ondeT:'Onde se passa?', kikoEscolhe:'O Kiko escolhe',
  lugares:{nuvens:'Nas nuvens',espaco:'No espaço',neve:'Na neve',caminho:'Na floresta',farol:'Junto ao lago',praca:'Na aldeia',quarto:'No meu quarto',lanternas:'Com lanternas'},
  seguinte:'Seguinte', escreve:'✨ Kiko, escreve a minha história!',
  aEscrever:['O Kiko está a escrever a tua história…','Está a escolher as palavras mais bonitas…','Já falta pouco…'],
  restam:'Este mês ainda podes criar {n} de {m}.', acabaram:'Este mês já criaste as tuas {m} histórias. No dia 1 há mais!',
  bloqT:'Criar a tua própria história', bloqTxt:'Com o plano Família, podes inventar histórias tuas com o Kiko: tu és o herói e tu dás a ideia.',
  bloqPede:'Pede a um crescido', erro:'O Kiko não conseguiu escrever agora. Tenta outra vez daqui a bocadinho.',
  semRede:'Para criar uma história é preciso internet.', apagar:'Apagar', apagada:'História apagada.',
  testeAtivo:'Modo de teste: plano {p} ativo, sem pagamento.',
},
'fr': {
  cartaoT:'Crée ton histoire', cartaoS:'Tu donnes l’idée, Kiko l’écrit', so:'Abonnement Famille',
  minhas:'Mes histoires', minhasS:'Créées par toi avec Kiko',
  heroiT:'Qui est le héros de ton histoire ?', eu:'Moi', meuAmigo:'Mon ami', outra:'Un autre personnage',
  outraPh:'Ex. : une girafe qui s’appelle Lili', outraNota:'Comment s’appelle-t-il et qui est-il ?',
  ideiaT:'Quelle est ton idée ?', ideiaNota:'Raconte à Kiko ce que tu veux qu’il se passe. Tu peux appuyer sur le 🎤 du clavier et le dire à voix haute.',
  ideiaPh:'Ex. : on va sur la Lune chercher une étoile perdue',
  ideias:['🌙 Un voyage sur la Lune','🏔️ Un pique-nique dans les Alpes','🐉 Un dragon qui a le hoquet','🌊 Un trésor au fond du lac','🎪 Un cirque d’animaux','🍫 Une fabrique de chocolat'],
  ondeT:'Où ça se passe ?', kikoEscolhe:'Kiko choisit',
  lugares:{nuvens:'Dans les nuages',espaco:'Dans l’espace',neve:'Dans la neige',caminho:'Dans la forêt',farol:'Au bord du lac',praca:'Au village',quarto:'Dans ma chambre',lanternas:'Avec des lanternes'},
  seguinte:'Suivant', escreve:'✨ Kiko, écris mon histoire !',
  aEscrever:['Kiko écrit ton histoire…','Il choisit les plus jolis mots…','C’est presque prêt…'],
  restam:'Ce mois-ci, tu peux encore en créer {n} sur {m}.', acabaram:'Ce mois-ci, tu as déjà créé tes {m} histoires. Le 1er, il y en a d’autres !',
  bloqT:'Créer ta propre histoire', bloqTxt:'Avec l’abonnement Famille, tu inventes tes histoires avec Kiko : c’est toi le héros et c’est toi qui donnes l’idée.',
  bloqPede:'Demande à un grand', erro:'Kiko n’a pas réussi à écrire maintenant. Réessaie dans un petit moment.',
  semRede:'Pour créer une histoire, il faut Internet.', apagar:'Supprimer', apagada:'Histoire supprimée.',
  testeAtivo:'Mode test : abonnement {p} actif, sans paiement.',
},
'it': {
  cartaoT:'Crea la tua storia', cartaoS:'Tu dai l’idea, Kiko la scrive', so:'Piano Famiglia',
  minhas:'Le mie storie', minhasS:'Create da te con Kiko',
  heroiT:'Chi è l’eroe della tua storia?', eu:'Io', meuAmigo:'Il mio amico', outra:'Un altro personaggio',
  outraPh:'Es.: una giraffa che si chiama Lili', outraNota:'Come si chiama e chi è?',
  ideiaT:'Qual è la tua idea?', ideiaNota:'Racconta a Kiko cosa vuoi che succeda. Puoi premere il 🎤 della tastiera e dirlo a voce.',
  ideiaPh:'Es.: andiamo sulla Luna a cercare una stella perduta',
  ideias:['🌙 Un viaggio sulla Luna','🏔️ Un picnic sulle Alpi','🐉 Un drago con il singhiozzo','🌊 Un tesoro in fondo al lago','🎪 Un circo di animali','🍫 Una fabbrica di cioccolato'],
  ondeT:'Dove succede?', kikoEscolhe:'Sceglie Kiko',
  lugares:{nuvens:'Tra le nuvole',espaco:'Nello spazio',neve:'Nella neve',caminho:'Nel bosco',farol:'In riva al lago',praca:'Nel villaggio',quarto:'Nella mia camera',lanternas:'Con le lanterne'},
  seguinte:'Avanti', escreve:'✨ Kiko, scrivi la mia storia!',
  aEscrever:['Kiko sta scrivendo la tua storia…','Sta scegliendo le parole più belle…','Manca poco…'],
  restam:'Questo mese puoi crearne ancora {n} su {m}.', acabaram:'Questo mese hai già creato le tue {m} storie. Il primo del mese ce ne sono altre!',
  bloqT:'Crea la tua storia', bloqTxt:'Con il piano Famiglia inventi storie tue con Kiko: sei tu l’eroe e sei tu a dare l’idea.',
  bloqPede:'Chiedi a un grande', erro:'Kiko non è riuscito a scrivere adesso. Riprova tra un po’.',
  semRede:'Per creare una storia serve internet.', apagar:'Elimina', apagada:'Storia eliminata.',
  testeAtivo:'Modalità di prova: piano {p} attivo, senza pagamento.',
},
'en': {
  cartaoT:'Make your own story', cartaoS:'You give the idea, Kiko writes it', so:'Family plan',
  minhas:'My stories', minhasS:'Made by you with Kiko',
  heroiT:'Who is the hero of your story?', eu:'Me', meuAmigo:'My friend', outra:'Another character',
  outraPh:'E.g. a giraffe called Lili', outraNota:'What is their name and what are they?',
  ideiaT:'What is your idea?', ideiaNota:'Tell Kiko what you want to happen. You can press the 🎤 on the keyboard and say it out loud.',
  ideiaPh:'E.g. we fly to the Moon to find a lost star',
  ideias:['🌙 A trip to the Moon','🏔️ A picnic in the Alps','🐉 A dragon with hiccups','🌊 A treasure at the bottom of the lake','🎪 An animal circus','🍫 A chocolate factory'],
  ondeT:'Where does it happen?', kikoEscolhe:'Kiko chooses',
  lugares:{nuvens:'In the clouds',espaco:'In space',neve:'In the snow',caminho:'In the forest',farol:'By the lake',praca:'In the village',quarto:'In my room',lanternas:'With lanterns'},
  seguinte:'Next', escreve:'✨ Kiko, write my story!',
  aEscrever:['Kiko is writing your story…','Choosing the loveliest words…','Almost ready…'],
  restam:'This month you can still make {n} of {m}.', acabaram:'You have made your {m} stories this month. More on the 1st!',
  bloqT:'Make your own story', bloqTxt:'With the Family plan, you invent your own stories with Kiko: you are the hero and you give the idea.',
  bloqPede:'Ask a grown-up', erro:'Kiko couldn’t write just now. Try again in a little while.',
  semRede:'You need the internet to make a story.', apagar:'Delete', apagada:'Story deleted.',
  testeAtivo:'Test mode: {p} plan active, no payment.',
},
'gsw': {
  cartaoT:'Mach dini eigeti Gschicht', cartaoS:'Du hesch d Idee, de Kiko schriibt', so:'Familie-Abo',
  minhas:'Mini Gschichte', minhasS:'Vo dir mit em Kiko gmacht',
  heroiT:'Wer isch de Held vo dinere Gschicht?', eu:'Ich', meuAmigo:'Min Fründ', outra:'Öpper anders',
  outraPh:'Z. B. e Giraffe, wo Lili heisst', outraNota:'Wie heisst er oder sie und was isch es?',
  ideiaT:'Was isch dini Idee?', ideiaNota:'Verzell em Kiko, was söll passiere. Du chasch uf s 🎤 vo de Taschtatur drücke und s laut säge.',
  ideiaPh:'Z. B. mir flüged zum Mond go en verlorene Stern sueche',
  ideias:['🌙 E Reis zum Mond','🏔️ Es Picknick i de Alpe','🐉 En Drache mit em Hitzgi','🌊 En Schatz im See','🎪 En Tierzirkus','🍫 E Schoggifabrik'],
  ondeT:'Wo passiert s?', kikoEscolhe:'De Kiko wählt',
  lugares:{nuvens:'I de Wolke',espaco:'Im Weltall',neve:'Im Schnee',caminho:'Im Wald',farol:'Am See',praca:'Im Dorf',quarto:'I mim Zimmer',lanternas:'Mit Liechtli'},
  seguinte:'Wiiter', escreve:'✨ Kiko, schriib mini Gschicht!',
  aEscrever:['De Kiko schriibt dini Gschicht…','Er suecht di schönschte Wörter us…','Gli fertig…'],
  restam:'De Monet chasch no {n} vo {m} mache.', acabaram:'De Monet hesch dini {m} Gschichte scho gmacht. Am Erschte gits wieder neui!',
  bloqT:'Dini eigeti Gschicht mache', bloqTxt:'Mit em Familie-Abo erfindsch eigeti Gschichte mit em Kiko: du bisch de Held und du hesch d Idee.',
  bloqPede:'Frög en Erwachsene', erro:'De Kiko het grad nöd chöne schriibe. Probier s gli nomal.',
  semRede:'Für e Gschicht z mache bruuchsch Internet.', apagar:'Lösche', apagada:'Gschicht glöscht.',
  testeAtivo:'Testmodus: {p}-Abo aktiv, ohni Zahle.',
}};
function c(k, v){ let x = (TXT[S.lingua]||TXT['pt-PT'])[k]; if(x===undefined) x = TXT['pt-PT'][k];
  if(v && typeof x==='string') for(const i in v) x = x.replace('{'+i+'}', v[i]); return x; }

/* ---------- histórias próprias guardadas no aparelho ---------- */
const CHAVE = 'kiko.minhas.v1';
let MINHAS = JSON.parse(localStorage.getItem(CHAVE) || '[]');
const guardarMinhas = () => localStorage.setItem(CHAVE, JSON.stringify(MINHAS));
function juntarNaBiblioteca(){
  const H = window.KIKO_HISTORIAS;
  for(let i=H.length-1;i>=0;i--) if(H[i].propria) H.splice(i,1);
  MINHAS.forEach(h => H.push(h));
}
juntarNaBiblioteca();
const mesAtual = () => new Date().toISOString().slice(0,7);
function usadasMes(){ return MINHAS.filter(h => (h.criada||'').slice(0,7)===mesAtual()).length; }

/* ---------- cartão no topo da biblioteca ---------- */
K.cartaoCriar = function(){
  const bloq = !PREMIUM();
  return `<button class="criar-cartao${bloq?' bloq':''}" id="abrirCriar">
    <div class="cc-kiko"><img src="img/kiko/com-luz-nas-maos.webp" alt=""></div>
    <div class="cc-txt"><b>${c('cartaoT')}</b><span>${c('cartaoS')}</span>
      <small>${bloq ? '🔒 '+c('so') : '✨ '+c('so')}</small></div>
    <span class="cc-seta">›</span></button>`;
};
K.nomeColecao = id => id==='minhas' ? [c('minhas'), c('minhasS')] : null;
document.addEventListener('click', e => {
  if(e.target.closest('#abrirCriar')){ K.desbloquearSom && K.desbloquearSom(); PREMIUM() ? comecar() : K.ir('criar-bloq'); }
});

/* ---------- assistente: herói → ideia → sítio ---------- */
const PASSOS = ['heroi','ideia','onde'];
let passo = 0, heroi = 'eu', outraTxt = '', ideia = '', lugar = '';
function comecar(){
  passo = 0; heroi = S.nome ? 'eu' : 'amigo'; outraTxt = ''; ideia = ''; lugar = '';
  K.ir('criar'); desenhar();
}
function desenhar(){
  const p = PASSOS[passo], cx = $('#criarCorpo');
  $$('#criar .pontos i').forEach((x,i)=>x.classList.toggle('on', i<=passo));
  const resta = LIMITE_MES - usadasMes();
  if(p==='heroi'){
    const amigoNome = K.t('amigos')[S.amigo] || '';
    cx.innerHTML = `<h2>${c('heroiT')}</h2>
      <div class="heroi-ops">
        ${S.nome?`<button class="heroi-op" data-h="eu"><span class="hi">🧒</span><b>${c('eu')}</b><small>${esc(S.nome)}</small></button>`:''}
        <button class="heroi-op" data-h="amigo"><img src="img/kiko/${S.amigo}.webp" alt=""><b>${c('meuAmigo')}</b><small>${amigoNome}</small></button>
        <button class="heroi-op" data-h="outra"><span class="hi">🦒</span><b>${c('outra')}</b><small>&nbsp;</small></button>
      </div>
      <div class="outra-campo" ${heroi==='outra'?'':'hidden'}><p class="nota">${c('outraNota')}</p>
        <input id="outraTxt" maxlength="60" placeholder="${c('outraPh')}" value="${esc(outraTxt)}" autocomplete="off"></div>
      <p class="nota resta">${resta>0 ? c('restam',{n:resta,m:LIMITE_MES}) : c('acabaram',{m:LIMITE_MES})}</p>`;
    marcar('.heroi-op','h',heroi);
    cx.querySelector('.heroi-ops').onclick = e => { const b=e.target.closest('.heroi-op'); if(!b) return; heroi=b.dataset.h; marcar('.heroi-op','h',heroi);
      $('.outra-campo').hidden = heroi!=='outra'; if(heroi==='outra') setTimeout(()=>$('#outraTxt').focus(),100); validar(); };
    const oi = $('#outraTxt'); oi.oninput = () => { outraTxt = oi.value; validar(); };
  }
  if(p==='ideia'){
    cx.innerHTML = `<h2>${c('ideiaT')}</h2><p class="nota">${c('ideiaNota')}</p>
      <textarea id="ideiaTxt" maxlength="400" rows="4" placeholder="${c('ideiaPh')}">${esc(ideia)}</textarea>
      <div class="ideias">${c('ideias').map(x=>`<button>${x}</button>`).join('')}</div>`;
    const ta = $('#ideiaTxt'); ta.oninput = () => { ideia = ta.value; validar(); };
    cx.querySelector('.ideias').onclick = e => { const b=e.target.closest('button'); if(!b) return;
      ideia = b.textContent.replace(/^\S+\s/,''); ta.value = ideia; validar(); };
  }
  if(p==='onde'){
    const L = c('lugares');
    cx.innerHTML = `<h2>${c('ondeT')}</h2><div class="lugares">
      <button class="lugar-op" data-l=""><span class="lk"><img src="img/kiko/cara-curiosa.webp" alt=""></span><b>${c('kikoEscolhe')}</b></button>
      ${Object.keys(L).map(f=>`<button class="lugar-op" data-l="${f}" style="background-image:url(img/fundos/${f}.webp)"><b>${L[f]}</b></button>`).join('')}</div>`;
    marcar('.lugar-op','l',lugar);
    cx.querySelector('.lugares').onclick = e => { const b=e.target.closest('.lugar-op'); if(!b) return; lugar=b.dataset.l; marcar('.lugar-op','l',lugar); };
  }
  $('#criarOk').textContent = p==='onde' ? c('escreve') : c('seguinte');
  $('#criar .voltar').dataset.voltar = passo;
  validar();
}
function marcar(sel, attr, v){ $$(sel).forEach(b => b.classList.toggle('sel', b.dataset[attr]===v)); }
function validar(){
  const p = PASSOS[passo]; let ok = true;
  if(p==='heroi') ok = (heroi!=='outra' || outraTxt.trim().length>1) && usadasMes()<LIMITE_MES;
  if(p==='ideia') ok = ideia.trim().length>2;
  $('#criarOk').disabled = !ok;
}
const esc = s => String(s||'').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
$('#criarOk').onclick = () => { if(passo<PASSOS.length-1){ passo++; desenhar(); } else escrever(); };
$('#criar .voltar').onclick = e => { e.stopPropagation(); if(passo>0){ passo--; desenhar(); } else K.ir('biblioteca'); };

/* ---------- o Kiko escreve ---------- */
let frasesT = 0;
async function escrever(){
  if(!navigator.onLine){ K.aviso(c('semRede')); return; }
  K.ir('escrever');
  const frases = c('aEscrever'); let i = 0; $('#escreverFrase').textContent = frases[0];
  clearInterval(frasesT); frasesT = setInterval(() => { i = Math.min(i+1, frases.length-1); $('#escreverFrase').textContent = frases[i]; }, 9000);
  const pedido = {
    lingua: S.lingua, nome: S.nome || '', amigo: S.amigo, amigoNome: K.t('amigos')[S.amigo] || S.amigo,
    heroi: heroi==='eu' ? {tipo:'crianca', nome:S.nome} : heroi==='amigo' ? {tipo:'amigo', animal:S.amigo} : {tipo:'outra', texto:outraTxt.trim()},
    ideia: ideia.trim(), lugar: lugar || null,
    anteriores: MINHAS.slice(-3).map(h => h.titulo)
  };
  try{
    const r = await fetch(API + '/historia', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(pedido)});
    if(!r.ok) throw new Error('http '+r.status);
    const h = await r.json();
    if(!h || !Array.isArray(h.paragrafos) || !h.paragrafos.length) throw new Error('vazia');
    const nova = Object.assign({
      id: 9000 + Date.now()%1000000, col:'minhas', propria:true, criada:new Date().toISOString(),
      kikoEm:'pirilampo', licao:'', cenas:[{fundo: lugar || 'nuvens', kiko:'a-acenar', de:0}]
    }, h, {col:'minhas', propria:true});
    nova.ideia = pedido.ideia;
    MINHAS.push(nova); guardarMinhas(); juntarNaBiblioteca();
    clearInterval(frasesT);
    K.abrirHistoria(nova.id);
  }catch(err){
    clearInterval(frasesT);
    K.ir('criar'); passo = PASSOS.length-1; desenhar();
    K.aviso(c('erro'));
  }
}

/* ---------- ecrã bloqueado (sem plano Família) ---------- */
function textosFixos(){
  $('#bloqT').textContent = c('bloqT'); $('#bloqTxt').textContent = c('bloqTxt'); $('#bloqPede').textContent = c('bloqPede');
}
textosFixos();
K.aoMudarLingua = (K.aoMudarLingua || []).concat([textosFixos]);
K.cTeste = p => K.aviso(c('testeAtivo',{p}));
})();
