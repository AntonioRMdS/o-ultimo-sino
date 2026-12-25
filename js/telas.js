/* Telas fora do combate. Cada tela é uma função que devolve HTML; ações ficam em ACAO e são chamadas por data-a="nome:arg:arg". */
const $ = s => document.querySelector(s), app = $('#app'), janela = $('#janela'), camada = $('#camada');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const V = {tela:'capa', local:null, filtro:'baralho', criar:{nome:'', sexo:'f', raca:'humano', classe:'guerreiro'}, sel:null};
let H = null; const ACAO = {}, TELA = {};
const TIPO = {criatura:'Criatura', feitico:'Feitiço', habilidade:'Habilidade', equipamento:'Equipamento', reliquia:'Relíquia'};

const Som = (() => {
  let ac, mudo = false; try { mudo = localStorage.getItem('ultimosino_mudo') === '1'; } catch {}
  const toca = (f, d, v, tipo='sine', cai) => { if (mudo || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = tipo; o.frequency.setValueAtTime(f, t); if (cai) o.frequency.exponentialRampToValueAtTime(cai, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d); };
  return {acorda() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {} },
    sino:() => [[196,2.6,.2],[392,1.9,.12],[466,1.5,.1],[588,1.1,.08],[784,.8,.05]].forEach(a => toca(...a)), golpe:() => toca(150, .18, .25, 'triangle', 45), carta:() => toca(520, .09, .06, 'triangle', 300), cura:() => { toca(523, .3, .07); toca(784, .4, .05); }, nivel:() => [392,494,587,784].forEach((f, i) => setTimeout(() => toca(f, .5, .1, 'triangle'), i * 110)),
    alterna() { mudo = !mudo; try { localStorage.setItem('ultimosino_mudo', mudo ? '1' : '0'); } catch {} }, get mudo() { return mudo; }};
})();

function textoCarta(d, S, s = 0) {
  const m = S ? S.l[s].mods : H ? Heroi.mods(H) : {}, bd = S ? Motor.bonusDano(S, s, d.tipo) : d.tipo === 'feitico' ? m.danoFei || 0 : d.tipo === 'habilidade' ? m.danoHab || 0 : 0;
  const k = Object.entries(d.kw || {}).map(([k, n]) => PALAVRAS[k][0] + (['regen','furia','peconha','magia'].includes(k) ? ' ' + n : '')).join(', ');
  return [k && `<b class="k">${k}.</b>`, d.txt.replace(/\$(\d+)/g, (_, n) => `<b>${+n + bd}</b>`).replace(/&(\d+)/g, (_, n) => `<b>${+n + (m.cura || 0)}</b>`)].filter(Boolean).join(' ');
}
function cartaH(id, o = {}) {
  const d = CARTAS[id], tag = o.a ? 'button' : 'div', arma = d.tipo === 'equipamento' && d.fx[0][2];
  const na = d.atq ?? (arma && arma[0]), nv = d.vida ?? (arma && arma[1]);
  return `<${tag} class="carta r${d.r} ${o.cls || ''}" ${o.a ? `data-a="${o.a}"` : ''} ${o.x || ''}><span class="custo">${d.custo}</span><div class="fig">${Arte.arte(d.arte)}${na ? `<span class="atq">${na}</span><span class="vid" ${arma ? 'style="background:#7d6a86"' : ''}>${nv}</span>` : ''}</div><div class="nm">${d.nome}</div>${o.curta ? '' : `<p>${textoCarta(d, o.S) || TIPO[d.tipo]}</p>`}</${tag}>`;
}
const icItem = i => `<div class="ic">${Arte.icone(ITENS[i].arte, ITENS[i].cor)}</div>`;

function abre(html) { janela.innerHTML = `<div class="veu"><div class="caixa" role="dialog" aria-modal="true">${html}</div></div>`; janela.querySelector('button,input')?.focus({preventScroll:true}); }
const fecha = () => janela.innerHTML = '';
const salva = () => H && Cofre.salva(H);
function vai(t) { V.tela = t; V.sel = null; pinta(); window.scrollTo(0, 0); }
function pinta() {
  const y = window.scrollY, mx = $('.mao')?.scrollLeft ?? V.mx, f = $('.filtros')?.scrollLeft;
  const fora = ['capa','criar','luta'].includes(V.tela);
  app.innerHTML = fora ? TELA[V.tela]() : topo() + TELA[V.tela]() + nav();
  if (f) { const e = $('.filtros'); if (e) e.scrollLeft = f; } V.mx = mx; if (mx && $('.mao')) $('.mao').scrollLeft = mx; if (V.tela !== 'luta') window.scrollTo(0, y);
}
function topo() {
  return `<header class="topo"><div class="rosto">${Arte.heroi(H.raca, H.classe, H.sexo)}</div><div class="q"><b>${esc(H.nome)}</b><small>${nomeRaca(H.raca, H.sexo)}, ${nomeClasse(H.classe, H.sexo)}, nível ${H.nivel}</small><div class="xp" title="Experiência"><i style="width:${H.nivel >= NIVEL_MAX ? 100 : 100 * H.xp / XP(H.nivel)}%"></i></div></div><span class="ouro">${H.ouro} de ouro</span></header>`;
}
function nav() {
  const a = {heroi:H.pontos > 0, talentos:H.talPontos > 0, baralho:H.novas.length > 0 || Heroi.total(H.baralho) !== TAM_BARALHO};
  return `<nav>${[['mapa','Mapa','estandarte','#d9785f'],['heroi','Herói','escudo','#9d4152'],['baralho','Baralho','livro','#5a78a8'],['talentos','Talentos','sol','#ffc46b'],['missoes','Missões','sino','#7cc4b0']].map(([t, n, i, c]) => `<button data-a="vai:${t}" ${V.tela === t || (t === 'mapa' && V.tela === 'loja') ? 'aria-current="page"' : ''}>${Arte.icone(i, c)}${n}${a[t] ? '<span class="aviso" title="Há algo novo"></span>' : ''}</button>`).join('')}</nav>`;
}

TELA.capa = () => {
  const hs = Cofre.todos();
  return `<section class="capa"><picture><source media="(min-aspect-ratio:1/1)" srcset="arte/banner.webp"><img src="arte/capa.webp" alt=""></picture>
<button class="btn b2 som" data-a="som" aria-label="${Som.mudo ? 'Ligar' : 'Desligar'} som">${Som.mudo ? 'Som desligado' : 'Som ligado'}</button><claude-share></claude-share>
<div class="txt"><h1>O Último Sino</h1><p>Enquanto os sinos tocavam, a Quietude dormia. Há três noites, Valdoria não ouve nenhum.</p>
${hs.length ? `<div class="vagas">${hs.slice(0, 3).map(h => `<div class="vaga"><button data-a="continua:${h.id}"><span class="rosto">${Arte.heroi(h.raca, h.classe, h.sexo)}</span><span><b>${esc(h.nome)}</b>${nomeRaca(h.raca, h.sexo)}, ${nomeClasse(h.classe, h.sexo)}, nível ${h.nivel}</span></button><button class="x" data-a="apagar:${h.id}" aria-label="Apagar ${esc(h.nome)}">✕</button></div>`).join('')}</div>` : ''}
<button class="btn ${hs.length ? 'b2' : ''}" data-a="vai:criar">Criar um herói</button></div></section>`;
};

TELA.criar = () => {
  const c = V.criar, r = RACAS[c.raca], k = CLASSES[c.classe], t = Heroi.novo('', c.raca, c.classe);
  return `<div class="miolo criar"><h2>Quem vai tocar o sino?</h2>
<div class="previa"><div class="rosto">${Arte.heroi(c.raca, c.classe, c.sexo)}</div><div class="d"><h3>${nomeRaca(c.raca, c.sexo)} ${nomeClasse(c.classe, c.sexo)}</h3><p>${r.hist}</p><p><b>${Heroi.vida(t)} de vida</b></p></div></div>
<div><h3 style="margin-bottom:10px">Sexo</h3><div class="op dois">${Object.entries(SEXOS).map(([i, n]) => `<button data-a="escolhe:sexo:${i}" aria-pressed="${i === c.sexo}"><div class="rosto">${Arte.heroi(c.raca, null, i)}</div>${n}</button>`).join('')}</div></div>
<div><h3 style="margin-bottom:10px">Raça</h3><div class="op">${Object.entries(RACAS).map(([i, x]) => `<button data-a="escolhe:raca:${i}" aria-pressed="${i === c.raca}"><div class="rosto">${Arte.heroi(i, null, c.sexo)}</div>${nomeRaca(i, c.sexo)}</button>`).join('')}</div></div>
<div class="poder"><b>${r.poder.nome}</b> (grátis, uma vez por batalha): ${r.poder.txt}<br>Afinidade: ${r.afin}. Limite: ${r.limite}.</div>
<div><h3 style="margin-bottom:10px">Classe</h3><div class="op">${Object.entries(CLASSES).map(([i, x]) => `<button data-a="escolhe:classe:${i}" aria-pressed="${i === c.classe}"><div class="rosto">${Arte.classe(i)}</div>${nomeClasse(i, c.sexo)}</button>`).join('')}</div></div>
<div class="poder">${k.lema}.<br><b>${k.poder.nome}</b> (${k.poder.custo} de mana): ${k.poder.txt.replace(/&(\d)/g, '$1')}<br><b>Badalada</b> (a cada 3 cartas): ${k.sinoTxt.replace(/&(\d)/g, '$1')}</div>
<div class="lista">${Object.entries(ATRIBUTOS).map(([i, a]) => `<div class="linha" style="min-height:0"><span class="n">${t.attr[i]}</span><div class="q"><b>${a[0]}</b><small>${a[1]}</small></div></div>`).join('')}</div>
<label for="nome">Nome do herói<input type="text" id="nome" maxlength="18" autocomplete="off" value="${esc(c.nome)}" placeholder="Ex.: Brisa"></label>
<button class="btn" data-a="nasce">Começar a jornada</button><button class="btn b2" data-a="vai:capa">Voltar</button></div>`;
};

const proximo = () => MISSOES[0].passos.find(p => !H.feitos[p[0]])?.[0];
TELA.mapa = () => {
  const alvo = proximo(), id = V.local && Heroi.aberto(H, V.local) ? V.local : alvo || 'vila', l = LOCAIS[id], f = H.feitos[id];
  const arv = (x, y, s, c) => `<path d="M${x} ${y-30*s}l${12*s} ${22*s}h-${6*s}l${9*s} ${14*s}h-${30*s}l${9*s}-${14*s}h-${6*s}z" fill="${c}"/><path d="M${x} ${y-30*s}l${12*s} ${22*s}h-${6*s}l${9*s} ${14*s}h-${15*s}z" fill="#1f2f38" opacity=".35"/>`;
  const casa = (x, y, s) => `<path d="M${x} ${y}v-${16*s}h${26*s}v${16*s}z" fill="#ecdcc3"/><path d="M${x-3*s} ${y-15*s}l${10*s}-${15*s}h${14*s}l${9*s} ${15*s}z" fill="#c2503f"/><path d="M${x+10*s} ${y}v-${9*s}h${6*s}v${9*s}z" fill="#5b2f3a"/>`;
  let bot = '', info = '';
  if (l.tipo === 'luta') { const e = INIMIGOS[l.inimigo]; info = `<small>${e.nome}, ${e.vida} de vida${e.chefe ? ' (chefe)' : ''}. Vitória: ${f ? Math.round(l.xp * .4) : l.xp} de XP e ${f ? Math.round(l.ouro * .3) : l.ouro} de ouro${!f && l.item ? ', ' + ITENS[l.item].nome : ''}.</small>`; bot = `<button class="btn" data-a="lutar:${id}">${f ? 'Enfrentar de novo' : 'Entrar em combate'}</button>`; }
  else if (l.tipo === 'vila') bot = f ? `<button class="btn" data-a="vai:loja">Visitar a loja</button>` : `<button class="btn" data-a="cena:vila">Falar com Irmã Odila</button>`;
  else bot = f ? '<small>O altar está quieto agora.</small>' : `<button class="btn" data-a="cena:${id}">Aproximar-se do altar</button>`;
  return `<div class="mapa"><div class="terra"><svg viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true">
<rect width="400" height="560" fill="#e59a7c"/><circle cx="312" cy="62" r="38" fill="#fbe0b8"/><path d="M0 128 58 64 104 116 176 44 238 120 300 78 360 124 400 92V560H0Z" fill="#a85a74"/><path d="M176 44 194 66 182 74 172 66 160 62ZM58 64 70 78 58 84 46 78Z" fill="#fbe9d4"/>
<path d="M0 166Q110 118 210 146T400 140V560H0Z" fill="#8a4a6c"/><path d="M0 250Q120 196 250 226T400 214V560H0Z" fill="#6f5a78"/><path d="M0 340Q130 286 260 312T400 300V560H0Z" fill="#4f6f72"/><path d="M0 432Q140 380 270 410T400 396V560H0Z" fill="#7a8f62"/>
<path d="M400 252Q330 262 318 292T236 344 188 398 120 420 70 470 0 492V514Q70 494 96 462T200 422 232 368 330 314 400 284Z" fill="#8fc0cc"/><path d="M0 500Q70 484 92 454T196 414" fill="none" stroke="#dff2f4" stroke-width="2" opacity=".7"/>
<path d="M200 476Q190 420 108 386 90 350 170 340 240 336 248 318M248 318Q310 330 332 392M248 318Q120 316 104 246M248 318Q290 250 264 208 250 160 184 118" fill="none" stroke="#f3dfc0" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round"/>
<path d="M170 92V40l14-22 14 22v52z" fill="#3a2142"/><path d="M184 18l14 22v52h-14z" fill="#281630"/><path d="M178 46h12v14h-12z" fill="#ff7b5e"/>
<path d="M288 214v-34h9v34zM306 214v-46h9v46zM324 214v-26h9v26zM286 180h13v-5h-13zM304 168h32v-6h-32z" fill="#c4bccb"/>
${[[188,300,.9],[206,312,1.1],[282,300,1],[300,316,1.2],[318,302,.8],[212,342,.9]].map(a => arv(...a, '#38545a')).join('')}${[[30,392,1.2],[52,410,1],[20,424,1],[356,470,1.2],[380,452,1],[372,500,1.3],[56,350,.8]].map(a => arv(...a, '#4a6b4a')).join('')}
<path d="M300 410Q302 366 332 360T372 410Z" fill="#54424f"/><path d="M322 410Q324 386 336 384T352 410Z" fill="#1f1129"/>${casa(120, 500, 1.1)}${casa(246, 508, 1.2)}${casa(284, 492, .9)}${casa(92, 520, .9)}</svg>
${Object.entries(LOCAIS).map(([i, x]) => { const ab = Heroi.aberto(H, i); return `<button class="no ${H.feitos[i] ? 'feito' : ''} ${i === alvo ? 'agora' : ''}" style="left:${x.x}%;top:${x.y}%" data-a="local:${i}" aria-pressed="${i === id}" ${ab ? '' : 'disabled'}><i>${x.tipo === 'luta' ? Arte.arte(INIMIGOS[x.inimigo].arte) : x.tipo === 'vila' ? Arte.arte({img:`arte/${RETRATO_LOCAL.vila}.webp`}) : Arte.arte({img:`arte/${RETRATO_LOCAL.santuario}.webp`})}</i><span>${x.nome}</span></button>`; }).join('')}</div>
<section class="ficha"><h3>${l.nome}</h3><p>${l.txt}</p><div class="lin">${info}${bot}</div></section></div>`;
};

TELA.heroi = () => {
  const m = Heroi.mods(H), r = [['Vida', Heroi.vida(H, m)], ['Armadura inicial', m.armaIni], ['Mão inicial', 3 + m.maoIni], ['Dano de Feitiço', '+' + m.danoFei], ['Dano de Habilidade', '+' + m.danoHab], ['Dano de arma', '+' + m.danoArma], ['Cura', '+' + m.cura]];
  return `<div class="miolo"><div class="sec previa"><div class="rosto">${Arte.heroi(H.raca, H.classe, H.sexo)}</div><div class="d">${r.map(x => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div></div>
<section class="sec"><h3>Atributos${H.pontos ? ` (${H.pontos} para distribuir)` : ''}</h3><div class="lista">${Object.entries(ATRIBUTOS).map(([i, a]) => `<div class="linha"><span class="n">${H.attr[i]}</span><div class="q"><b>${a[0]}</b><small>${a[1]}</small></div><button class="mais" data-a="atributo:${i}" aria-label="Aumentar ${a[0]}" ${H.pontos ? '' : 'disabled'}>+</button></div>`).join('')}</div></section>
<section class="sec"><h3>Equipamento</h3><div class="slots">${Object.entries(SLOTS).map(([s, n]) => { const i = H.equip[s]; return i ? `<button class="slot" data-a="tira:${s}">${icItem(i)}<b>${ITENS[i].nome}</b><small class="r${ITENS[i].r}"><span class="rar">Tocar para tirar</span></small></button>` : `<div class="slot vz">${n}<br>vazio</div>`; }).join('')}</div></section>
<section class="sec"><h3>Inventário</h3><div class="lista">${H.itens.filter(i => !Object.values(H.equip).includes(i)).map(i => `<div class="linha r${ITENS[i].r}">${icItem(i)}<div class="q"><b>${ITENS[i].nome}</b><small><span class="rar">${RARIDADE[ITENS[i].r]}</span>, ${SLOTS[ITENS[i].slot].toLowerCase()}. ${ITENS[i].txt}</small></div><button class="btn b3" data-a="veste:${i}">Usar</button></div>`).join('') || '<p>Nada na mochila. Vença batalhas ou visite a loja de Pedraclara.</p>'}</div></section>
<section class="sec"><h3>Retrato</h3><div class="op dois">${Object.entries(SEXOS).map(([i, n]) => `<button data-a="trocaSexo:${i}" aria-pressed="${i === (H.sexo || 'm')}"><div class="rosto">${Arte.heroi(H.raca, null, i)}</div>${n}</button>`).join('')}</div></section>
<button class="btn b2" data-a="sair">Sair para a tela inicial</button></div>`;
};

TELA.baralho = () => {
  const n = Heroi.total(H.baralho), cs = Object.keys(H.colecao).map(i => CARTAS[i]).filter(d => ({baralho:H.baralho[d.id], tudo:1, fora:(H.baralho[d.id] || 0) < H.colecao[d.id]})[V.filtro] ?? d.tipo === V.filtro).sort((a, b) => a.custo - b.custo || a.nome.localeCompare(b.nome));
  const cu = Array(8).fill(0); Heroi.lista(H.baralho).forEach(i => cu[Math.min(7, CARTAS[i].custo)]++); const mx = Math.max(...cu, 1);
  return `<div class="miolo"><h2>Baralho: ${n} de ${TAM_BARALHO}</h2><p>${n === TAM_BARALHO ? 'Pronto para o combate.' : n < TAM_BARALHO ? `Faltam ${TAM_BARALHO - n} cartas para poder lutar.` : `Retire ${n - TAM_BARALHO} cartas para poder lutar.`} Até 2 cópias por carta, 1 se for lendária.</p>
<div class="curva" aria-label="Cartas por custo de mana">${cu.map((q, i) => `<div>${q || ''}<i style="height:${q / mx * 44}px"></i>${i === 7 ? '7+' : i}</div>`).join('')}</div>
<div class="filtros">${[['baralho','No baralho'],['fora','Fora dele'],['tudo','Coleção'],...Object.entries(TIPO)].map(([i, t]) => `<button data-a="filtro:${i}" aria-pressed="${V.filtro === i}">${t}</button>`).join('')}</div>
<div class="grade">${cs.map(d => { const q = H.baralho[d.id] || 0; return `<div>${cartaH(d.id, {cls:H.novas.includes(d.id) ? 'nova' : ''})}<div class="qtd"><button data-a="tiraCarta:${d.id}" ${q ? '' : 'disabled'} aria-label="Tirar ${d.nome}">−</button><span>${q} de ${H.colecao[d.id]}</span><button data-a="poeCarta:${d.id}" ${q < H.colecao[d.id] ? '' : 'disabled'} aria-label="Pôr ${d.nome}">+</button></div></div>`; }).join('') || '<p>Nenhuma carta aqui.</p>'}</div></div>`;
};

TELA.talentos = () => `<div class="miolo"><h2>Talentos</h2><p style="margin:6px 0 18px">${H.talPontos ? `Você tem ${H.talPontos} ${H.talPontos > 1 ? 'pontos' : 'ponto'} para gastar.` : 'Você ganha 1 ponto a cada nível.'}</p><div class="ramos">${CLASSES[H.classe].talentos.map(r => `<div class="ramo"><h3>${r.ramo}</h3>${r.t.map((t, i) => { const tem = H.talentos.includes(t[0]), pode = Heroi.podeTalento(H, t[0]); return `<button class="tal ${tem ? 'tem' : pode ? 'pode' : ''}" data-a="talento:${t[0]}" ${pode ? '' : 'disabled'}><b>${t[1]}</b>${t[2]}</button>${i < 2 ? '<div class="fio"></div>' : ''}`; }).join('')}</div>`).join('')}</div></div>`;

TELA.missoes = () => `<div class="miolo"><h2 style="margin-bottom:16px">Missões</h2>${MISSOES.filter(m => !m.req || H.feitos[m.req]).map(m => { let ja = false; return `<article class="miss"><small>${m.tipo}${m.passos.every(p => H.feitos[p[0]]) ? ', concluída' : ''}</small><h3>${m.nome}</h3><ul class="passos">${m.passos.map(([l, t]) => { const ok = H.feitos[l], c = ok ? 'ok' : ja ? '' : (ja = true, 'ja'); return `<li class="${c}">${t}</li>`; }).join('')}</ul></article>`; }).join('')}
${H.escolhas.bosque ? `<article class="miss"><small>Suas decisões</small><p style="margin-top:6px">${H.escolhas.bosque === 'poupar' ? 'Você deixou Tobias voltar para a filha. A porta dos fundos da torre está aberta.' : 'Você entregou Tobias à Guarda e recebeu a insígnia dela.'}</p></article>` : ''}${diario()}</div>`;

TELA.loja = () => {
  const cs = [...PREMIOS.comum.slice(0, 7), ...PREMIOS[H.classe].slice(0, 2)].filter(i => (H.colecao[i] || 0) < Heroi.limite(i)), pr = i => [0,25,45,80,120][CARTAS[i].r];
  return `<div class="miolo"><h2>Forja de Pedraclara</h2><p style="margin:6px 0 20px">Bela, a ferreira: “O sino parou, mas o fole não. Escolha logo.”</p>
<section class="sec"><h3>Equipamentos</h3><div class="lista">${Object.entries(ITENS).filter(([i, x]) => x.preco && !H.itens.includes(i)).map(([i, x]) => `<div class="linha r${x.r}">${icItem(i)}<div class="q"><b>${x.nome}</b><small><span class="rar">${RARIDADE[x.r]}</span>. ${x.txt}</small></div><button class="btn b3" data-a="compraItem:${i}" ${H.ouro < x.preco ? 'disabled' : ''} aria-label="Comprar ${x.nome} por ${x.preco} de ouro">${x.preco}</button></div>`).join('') || '<p>Você já levou tudo.</p>'}</div></section>
<section class="sec"><h3>Cartas</h3><div class="grade" style="margin-top:16px">${cs.map(i => `<div>${cartaH(i)}<button class="btn b3" data-a="compraCarta:${i}" ${H.ouro < pr(i) ? 'disabled' : ''}>${pr(i)} de ouro</button></div>`).join('')}</div></section><button class="btn b2" data-a="vai:mapa">Voltar ao mapa</button></div>`;
};

const trocaTxt = x => esc(x.replace('{fala}', (H.sexo === 'f' && FALA_F[H.raca]) || RACAS[H.raca].fala).replace('{nome}', H.nome).replace('{final}', FINAIS[H.escolhas.bosque] || ''));
const imgCena = p => p.fig ? FIGURAS[p.fig] : `<img src="arte/${p.img}.webp" alt="" class="${p.filtro || ''}">`;
function cena(id, rever = false) { V.cena = {id, pag:0, aberta:null, rever}; pintaCena(); }
function paginasDe({id, rever}) { const c = CENAS[id], d = rever && c.depois?.[H.escolhas[id]]; return d ? [...c.paginas, d] : c.paginas; }
function pintaCena() {
  const v = V.cena, c = CENAS[v.id], ps = paginasDe(v), p = ps[v.pag], fim = v.pag === ps.length - 1, vistas = H.pistas ||= [], a = v.aberta !== null && p.perguntas[v.aberta];
  const pers = p.perguntas ? `<div class="pergs">${p.perguntas.map((q, i) => { const k = `${v.id}:${v.pag}:${i}`; return `<button data-a="pergunta:${i}" aria-expanded="${v.aberta === i}" class="${vistas.includes(k) ? 'vista' : ''}">${q[0]}</button>${v.aberta === i ? `<div class="resp">${q[2] ? FIGURAS[q[2]] : ''}<p>${trocaTxt(q[1])}</p></div>` : ''}`; }).join('')}</div>` : '';
  const bots = !fim ? '<button class="btn" data-a="pagina:1">Continuar</button>' : v.rever ? '<button class="btn" data-a="fecha">Fechar</button>'
    : c.opcoes.map((o, i) => `<div class="esc"><button class="btn ${v.id !== 'antes_torre' ? (c.opcoes.length > 1 ? 'b3' : '') : i ? 'b2' : ''}" data-a="decide:${v.id}:${o[1]}">${o[0]}</button>${o[2] ? `<small>${o[2]}</small>` : ''}</div>`).join('');
  abre(`<div class="cena ${p.perguntas ? 'baixa' : ''}">${imgCena(p)}</div><h2>${p.quem}</h2>${p.txt.map(x => `<p>${trocaTxt(x)}</p>`).join('')}${pers}${bots}${v.pag ? '<button class="volta" data-a="pagina:-1">Página anterior</button>' : ''}`);
}
const totalPistas = id => CENAS[id].paginas.reduce((n, p) => n + (p.perguntas?.length || 0), 0);
function diario() {
  const ms = MISTERIOS.filter(m => H.feitos[m.local]); if (!ms.length) return '';
  const ids = m => m.cenas || [m.local];
  return `<h2 style="margin:26px 0 16px">Mistérios</h2>${ms.map(m => { const r = m.resposta && H.feitos[m.resposta[0]] && m.resposta[1], tot = ids(m).reduce((n, i) => n + totalPistas(i), 0), tem = (H.pistas || []).filter(k => ids(m).includes(k.split(':')[0])).length;
    return `<article class="miss mist"><small>${LOCAIS[m.local].nome}${r ? ', respondido' : ''}${tot ? `. ${tem} de ${tot} pistas` : ''}</small><h3>${m.t}</h3>${r ? `<p>${r}</p>` : ''}<div class="rever">${ids(m).map(i => `<button class="btn b2" data-a="rever:${i}">${i === 'antes_torre' ? 'Rever a conversa' : i === 'torre' ? 'Rever o final' : 'Rever a cena'}</button>`).join('')}</div></article>`; }).join('')}`;
}
function ajuda() {
  abre(`<h2>Como lutar</h2><ul><li><b>Objetivo:</b> zerar a vida do herói inimigo.</li><li><b>Mana:</b> você ganha 1 a mais por turno, até 10. Cada carta tem um custo, no círculo azul.</li><li><b>Jogar:</b> toque na carta. Se ela pedir um alvo, toque nele; senão, toque em Jogar.</li><li><b>Atacar:</b> toque na sua criatura (contorno verde) e depois no alvo. Ela só ataca a partir do turno seguinte, a menos que tenha Ímpeto.</li><li><b>Guardião:</b> tem moldura de aço e precisa ser atacado primeiro.</li><li><b>Badalada:</b> cada carta jogada avança o seu sino. A terceira o faz tocar: dispara o efeito da sua classe e o texto “Badalada” da própria carta. A ordem importa.</li><li>Toque em qualquer criatura ou herói para ler o que faz.</li></ul><button class="btn" data-a="fecha">Entendi</button>`);
}

Object.assign(ACAO, {
  vai, fecha, ajuda, cena(id) { cena(id); }, rever(id) { cena(id, true); },
  pagina(n) { V.cena.pag += +n; V.cena.aberta = null; pintaCena(); },
  pergunta(i) { const v = V.cena, k = `${v.id}:${v.pag}:${i}`; v.aberta = v.aberta === +i ? null : +i; H.pistas ||= []; if (!H.pistas.includes(k)) { H.pistas.push(k); salva(); } pintaCena(); (janela.querySelector('.resp') || janela.querySelector('.pergs')).scrollIntoView({block:'nearest'}); },
  som() { Som.alterna(); pinta(); },
  continua(id) { H = Cofre.pega(id); if (H.luta) retoma(); else if (H.premio) { vai('mapa'); premio(); } else { vai('mapa'); if (H.cenaPend) cena(H.cenaPend); } },
  apagar(id) { abre(`<h2>Apagar ${esc(Cofre.pega(id).nome)}?</h2><p>O herói, as cartas e o progresso dele somem de vez.</p><button class="btn" data-a="apagaMesmo:${id}">Apagar</button><button class="btn b2" data-a="fecha">Manter</button>`); },
  apagaMesmo(id) { Cofre.apaga(id); fecha(); pinta(); },
  trocaSexo(s) { H.sexo = s; salva(); pinta(); },
  escolhe(k, v) { V.criar[k] = v; pinta(); },
  nasce() { const c = V.criar; H = Heroi.novo(c.nome.trim() || 'Viajante', c.raca, c.classe, c.sexo); H.id = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); V.criar = {nome:'', sexo:'f', raca:'humano', classe:'guerreiro'}; V.local = null; salva(); vai('mapa'); cena('vila'); },
  sair() { salva(); H = null; vai('capa'); },
  local(i) { V.local = i; pinta(); },
  lutar(i) { if (Heroi.total(H.baralho) !== TAM_BARALHO) { V.filtro = 'baralho'; return vai('baralho'); } if (CENAS['antes_' + i] && !H.feitos[i] && !H.viu?.[i]) return cena('antes_' + i); entraLuta(i); },
  atributo(k) { if (H.pontos > 0) { H.pontos--; H.attr[k]++; salva(); pinta(); } },
  veste(i) { H.equip[ITENS[i].slot] = i; salva(); pinta(); }, tira(s) { H.equip[s] = null; salva(); pinta(); },
  filtro(f) { V.filtro = f; pinta(); },
  poeCarta(i) { if ((H.baralho[i] || 0) < H.colecao[i]) { H.baralho[i] = (H.baralho[i] || 0) + 1; H.novas = H.novas.filter(x => x !== i); salva(); pinta(); } },
  tiraCarta(i) { if (H.baralho[i]) { if (!--H.baralho[i]) delete H.baralho[i]; H.novas = H.novas.filter(x => x !== i); salva(); pinta(); } },
  talento(i) { if (Heroi.podeTalento(H, i)) { H.talPontos--; H.talentos.push(i); Som.cura(); salva(); pinta(); } },
  compraItem(i) { const x = ITENS[i]; if (H.ouro >= x.preco) { H.ouro -= x.preco; H.itens.push(i); if (!H.equip[x.slot]) H.equip[x.slot] = i; salva(); pinta(); } },
  compraCarta(i) { const p = [0,25,45,80,120][CARTAS[i].r]; if (H.ouro >= p && Heroi.ganhaCarta(H, i)) { H.ouro -= p; salva(); pinta(); } },
  decide(id, o) {
    if (id.startsWith('antes_')) { fecha(); if (o === 'lutar') { const l = id.slice(6); (H.viu ||= {})[l] = 1; entraLuta(l); } return; }
    H.feitos[id] = 1; H.escolhas[id] = o; H.cenaPend = null; fecha();
    if (o === 'inicio') { H.ouro += 30; V.local = 'estrada'; }
    if (o === 'entregar') { H.ouro += 60; if (!H.itens.includes('insignia')) H.itens.push('insignia'); }
    if (o === 'ouvir') H.pontos += 2;
    if (o === 'levar') { H.ouro += 30; Heroi.ganhaCarta(H, 'sineta', 2); }
    if (id !== 'vila') V.local = null;
    salva(); vai('mapa');
    const d = CENAS[id].depois?.[o]; if (d) abre(`<div class="cena">${imgCena(d)}</div><h2>${d.quem}</h2>${d.txt.map(x => `<p>${trocaTxt(x)}</p>`).join('')}<button class="btn" data-a="fecha">Voltar ao mapa</button>`);
  },
});
