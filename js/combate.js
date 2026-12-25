/* Tela de combate: mostra o estado do Motor, traduz toques em ações e anima os eventos. */
let S = null, ocupado = false; const espera = ms => new Promise(r => setTimeout(r, ms));
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

function entraLuta(id) {
  const l = LOCAIS[id], extra = (H.feitos[id] ? 2 * (H.nivel - 1) : 0) - (id === 'torre' && H.escolhas.bosque === 'poupar' ? 6 : 0);
  S = Motor.nova(Heroi.lutador(H), Heroi.inimigo(l.inimigo, extra));
  H.luta = {S, local:id, troca:true}; V.trocar = []; salva(); vai('luta'); abreTroca();
}
function retoma() { S = H.luta.S; S.ev = []; vai('luta'); if (H.luta.troca) { V.trocar = []; abreTroca(); } else if (S.fim !== null) acabou(); else if (S.vez === 1) turnoInimigo(); }
function abreTroca() {
  const m = S.l[0].mao;
  abre(`<h2>Sua mão inicial</h2><p>Toque nas cartas que quer trocar. Cartas baratas ajudam nos primeiros turnos.</p><div class="tres">${m.map(c => cartaH(c.c, {a:'marca:' + c.u, S, x:`aria-pressed="${V.trocar.includes(c.u)}"`})).join('')}</div><button class="btn" data-a="mantem">${V.trocar.length ? `Trocar ${V.trocar.length} e começar` : 'Ficar com estas'}</button>${H.vitorias ? '' : '<button class="btn b2" data-a="ajudaTroca">Como lutar</button>'}`);
}

const acha = (s, u) => u === 'h' ? S.l[s] : S.l[s].campo.find(c => c.u === u);
const cSel = () => V.sel?.k === 'carta' ? CARTAS[S.l[0].mao.find(m => m.u === V.sel.u)?.c] : null;
function mira() { // alvos válidos para a seleção atual
  const x = V.sel; if (!x || S.vez) return [];
  if (x.k === 'ataque') return Motor.alvosAtaque(S, 0);
  if (x.k === 'carta') { const d = cSel(); return d && d.alvo && !Motor.motivo(S, 0, d) ? Motor.validos(S, 0, d.alvo) : []; }
  const L = S.l[0];
  if (x.k === 'poder') return L.poder.alvo && !L.poderUsado && L.mana >= Motor.custoPoder(L) ? Motor.validos(S, 0, L.poder.alvo) : [];
  if (x.k === 'racial') return L.racial.alvo && !L.racialUsado ? Motor.validos(S, 0, L.racial.alvo) : [];
  return [];
}
const cls = (s, u, mr) => [mr.some(t => t.s === s && t.u === u) ? 'mira' : !V.sel && s === 0 && !S.vez && Motor.podeAtacar(S, 0, u) ? 'pode' : '', V.sel?.k === 'ataque' && s === 0 && V.sel.u === u ? 'ativo' : ''].join(' ');
const selos = e => `${e.veneno ? `<b title="Veneno">${e.veneno}</b>` : ''}${e.sangra ? `<b class="sg" title="Sangramento">${e.sangra}</b>` : ''}${e.gelo ? '<b class="gl" title="Congelado">✻</b>' : ''}`;
function criaH(c, s, mr) {
  const d = CARTAS[c.c], k = c.kw, a = Motor.ataque(c);
  const sig = [k.furia && 'F', k.regen && 'R', k.peconha && 'P', k.dreno && 'D', k.magia && 'M'].filter(Boolean).map(x => `<b class="kw">${x}</b>`).join('');
  return `<button class="cria ${['guarda','furtivo','escudo'].filter(x => k[x]).join(' ')} ${c.gelo ? 'gelo' : ''} ${c.nova && !k.impeto && s === S.vez ? 'nova' : ''} ${cls(s, c.u, mr)}" data-e="${s}-${c.u}" data-a="alvo:${s}:${c.u}" aria-label="${d.nome}, ataque ${a}, vida ${c.vida}${k.guarda ? ', Guardião' : ''}">${Arte.arte(d.arte)}<span class="selos">${selos(c)}${sig}</span><span class="atq">${a}</span><span class="vid ${c.vida < c.max ? 'fer' : ''}">${c.vida}</span></button>`;
}
function ladoH(s, mr) {
  const L = S.l[s], e = INIMIGOS[LOCAIS[H.luta.local].inimigo], q = L.sino === Motor.PASSOS - 1, at = Motor.atqHeroi(L);
  const h = `<button class="hero ${cls(s, 'h', mr)}" data-e="${s}-h" data-a="alvo:${s}:h" aria-label="${esc(L.nome)}, ${L.vida} de vida">${s ? Arte.arte(e.arte) : Arte.heroi(H.raca, H.classe, H.sexo)}<span class="selos">${selos(L)}</span>${at ? `<span class="atq">${at}</span>` : ''}${L.arm ? `<span class="arm">${L.arm}</span>` : ''}<span class="vid">${Math.max(0, L.vida)}</span></button>`;
  const inf = [s ? `${L.mao.length} na mão` : `Mana <b style="display:inline;color:var(--mana)">${L.mana}/${L.manaMax}</b>`, L.arma && `arma ${L.arma.uso}×`, ...L.reliquias.map(r => `${CARTAS[r.c].nome.split(' ')[0]} ${r.turnos}t`)].filter(Boolean).join(', ');
  const pl = !s && !S.vez;
  return `<div class="lado">${h}<div class="q"><b>${esc(L.nome)}</b><small>${inf}</small><div class="pips ${q ? 'quase' : ''}" title="Sino: ${L.sino} de 3">${Arte.icone('sino', '#7cc4b0')}${[0,1,2].map(i => `<i class="${i < L.sino ? 'on' : ''}"></i>`).join('')}</div></div>${s ? '' : `
<button class="hab ${pl && !L.racialUsado ? 'ok' : 'gasto'}" lang="pt" data-a="sel:racial">${L.racial.nome}</button><button class="hab ${L.poderUsado ? 'gasto' : pl && L.mana >= Motor.custoPoder(L) ? 'ok' : ''}" lang="pt" data-a="sel:poder"><span class="custo">${Motor.custoPoder(L)}</span>${L.poder.nome}</button>`}</div>`;
}
function detalhe(mr) {
  const x = V.sel, L = S.l[0]; let fig, nome, txt, bot = '', sub = '';
  const falta = m => `<strong>${m}</strong>`, pede = falta('Toque em um alvo destacado');
  if (x.k === 'carta') {
    const d = cSel(), m = Motor.motivo(S, 0, d); fig = Arte.arte(d.arte); nome = d.nome; sub = `${TIPO[d.tipo]}, ${d.custo} de mana${d.vida ? `, ${d.atq}/${d.vida}` : ''}`; txt = textoCarta(d, S);
    txt += Object.keys(d.kw || {}).map(k => `<br><em>${PALAVRAS[k][0]}: ${PALAVRAS[k][1]}</em>`).join('');
    if (V.sel && L.sino === 2) txt += '<br><em>Esta carta fará o seu sino tocar.</em>';
    bot = S.vez ? falta('Turno do inimigo') : m ? falta(m) : mr.length ? pede : `<button class="btn" data-a="joga">Jogar</button>`;
  } else if (x.k === 'poder' || x.k === 'racial') {
    const p = L[x.k], us = L[x.k + 'Usado'], caro = x.k === 'poder' && L.mana < Motor.custoPoder(L); fig = Arte.heroi(H.raca, H.classe, H.sexo); nome = p.nome; sub = x.k === 'poder' ? `Poder de classe, ${Motor.custoPoder(L)} de mana, 1 vez por turno` : 'Poder racial, grátis, 1 vez por batalha';
    txt = p.txt.replace(/&(\d)/g, (_, n) => +n + (L.mods.cura || 0));
    bot = S.vez ? falta('Turno do inimigo') : us ? falta('Já usado') : caro ? falta('Mana insuficiente') : p.alvo ? pede : `<button class="btn" data-a="usa">Usar</button>`;
  } else if (x.u === 'h') {
    const E = S.l[x.s]; fig = x.s ? Arte.arte(INIMIGOS[LOCAIS[H.luta.local].inimigo].arte) : Arte.heroi(H.raca, H.classe, H.sexo); nome = esc(E.nome);
    if (x.k === 'ataque') { sub = 'Ataque com a arma'; txt = `Causa ${Motor.atqHeroi(E)} de dano. Atacar criaturas faz seu herói receber o contra-ataque.`; bot = pede; }
    else txt = `<b>${E.poder.nome}</b> (${Motor.custoPoder(E)} de mana): ${E.poder.txt.replace(/&(\d)/g, '$1')}<br><b>Badalada:</b> ${(x.s ? INIMIGOS[LOCAIS[H.luta.local].inimigo] : CLASSES[H.classe]).sinoTxt.replace(/&(\d)/g, '$1')}`;
  } else {
    const c = acha(x.s, x.u), d = CARTAS[c.c], es = [...Object.keys(c.kw), c.veneno && 'veneno', c.sangra && 'sangra', c.gelo && 'gelo', c.mudo && 'silencio'].filter(Boolean);
    fig = Arte.arte(d.arte); nome = d.nome; sub = `Criatura, ${Motor.ataque(c)}/${c.vida}`; txt = (c.mudo ? '' : d.txt.replace(/[$&]/g, '')) + es.map(k => `<br><b class="k">${PALAVRAS[k][0]}${c.kw[k] > 1 ? ' ' + c.kw[k] : ''}:</b> ${PALAVRAS[k][1]}`).join('');
    if (x.k === 'ataque') bot = pede; else if (!x.s) sub += c.nova && !c.kw.impeto ? '. Ataca no próximo turno' : c.atacou ? '. Já atacou' : c.gelo ? '. Congelada' : '';
  }
  return `<div class="det"><div class="fig">${fig}</div><div class="q"><b>${nome}</b>${sub ? `<em>${sub}</em>` : ''}<div>${txt.replace(/^<br>/, '')}</div><div class="lin" style="flex:none">${bot}<button class="btn b2" data-a="solta">Voltar</button></div></div></div>`;
}
TELA.luta = () => {
  const L = S.l[0], mr = mira(), nada = !S.vez && Motor.acoes(S).length === 0;
  const msg = S.vez ? 'O inimigo está jogando…' : V.sel ? '' : nada ? 'Nada mais a fazer neste turno.' : L.sino === 2 ? 'A próxima carta toca o sino.' : S.rodada === 1 ? 'Toque em uma carta para jogar.' : `Rodada ${S.rodada}`;
  return `<div class="luta">${ladoH(1, mr)}<div class="campo ini">${S.l[1].campo.map(c => criaH(c, 1, mr)).join('')}</div>
<div class="meio"><button class="aj" data-a="ajuda" aria-label="Como lutar">?</button><button class="aj" data-a="foge" aria-label="Fugir da batalha">✕</button><p>${msg}</p><button class="btn ${nada ? '' : 'b2'}" data-a="passa" ${S.vez ? 'disabled' : ''}>Fim do turno</button></div>
<div class="campo meu">${L.campo.map(c => criaH(c, 0, mr)).join('') || '<p class="vazio">Suas criaturas entram aqui</p>'}</div>${ladoH(0, mr)}
${V.sel ? detalhe(mr) : `<div class="mao ${L.mao.length > 4 ? 'cheia' : ''}">${L.mao.map(m => cartaH(m.c, {a:'mao:' + m.u, curta:1, cls:!S.vez && !Motor.motivo(S, 0, CARTAS[m.c]) ? 'da' : ''})).join('')}</div>`}</div>`;
};

const onde = k => { const e = document.querySelector(`[data-e="${k}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height / 2}; };
function some(html, cl, est, ms, quadros) { const e = document.createElement('div'); e.className = cl; e.style.cssText = est; e.innerHTML = html; camada.append(e); if (quadros && !calmo) e.animate(quadros, {duration:ms, easing:'ease-out', fill:'forwards'}); setTimeout(() => e.remove(), ms); }
async function faz(a) {
  ocupado = true;
  const pos = {}; document.querySelectorAll('[data-e]').forEach(e => pos[e.dataset.e] = onde(e.dataset.e));
  if (a.t === 'ataca' && !calmo) {
    const e = document.querySelector(`[data-e="${S.vez}-${a.u}"]`), p = pos[`${S.vez}-${a.u}`], q = pos[`${a.alvo.s}-${a.alvo.u}`];
    if (e && p && q) { e.style.zIndex = 9; e.animate([{transform:'none'}, {transform:`translate(${(q.x - p.x) * .8}px,${(q.y - p.y) * .8}px) scale(1.08)`}, {transform:'none'}], {duration:360, easing:'cubic-bezier(.5,0,.6,1)'}); await espera(170); }
  } else Som.carta();
  Motor.aplica(S, a); V.sel = null; const evs = S.ev; S.ev = []; salva(); pinta();
  let toque = false, golpe = false; const pilha = {};
  for (const v of evs) {
    if (v.t === 'badalada') { toque = true; some(`${Arte.icone('sino', '#7cc4b0')}<b>Badalada</b>`, 'soa', '', 850, [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.6}, {opacity:0}]); Som.sino(); continue; }
    const k = `${v.s}-${v.u}`, p = onde(k) || pos[k]; if (!p) continue;
    const t = {dano:['−' + v.n, v.fonte === 'veneno' ? 'v' : ''], cura:['+' + v.n, 'c'], armadura:['+' + v.n, 'a'], bloqueio:['Escudo', 'a'], veneno:['Veneno', 'v'], gelo:['Gelo', 'a']}[v.t]; if (!t) continue;
    if (v.t === 'dano') { golpe = true; const el = document.querySelector(`[data-e="${k}"]`); if (el && !calmo) el.animate([{transform:'translateX(-5px)'}, {transform:'translateX(5px)'}, {transform:'none'}], {duration:160, iterations:2}); }
    if (v.t === 'cura') Som.cura();
    const i = pilha[k] = (pilha[k] ?? -1) + 1;
    some(v.n === '✕' ? '✕' : t[0], 'num ' + t[1], `left:${p.x}px;top:${p.y + i * 24}px;${t[0].length > 4 ? 'font-size:22px' : ''}`, 1000, [{transform:'translate(-50%,-50%) scale(.5)'}, {transform:'translate(-50%,-70%) scale(1.15)', offset:.2}, {transform:'translate(-50%,-110%)', opacity:1, offset:.7}, {transform:'translate(-50%,-150%)', opacity:0}]);
  }
  if (golpe) Som.golpe();
  await espera(toque ? 700 : golpe ? 380 : 160);
  ocupado = false;
  if (S && S.fim !== null) { ocupado = true; await espera(500); ocupado = false; acabou(); }
}
async function turnoInimigo() {
  const eu = S; let n = 0; await espera(500);
  while (S === eu && S.vez === 1 && S.fim === null && n++ < 60) {
    const a = Motor.ia(S);
    if (a.t === 'joga') { some(cartaH(S.l[1].mao.find(m => m.u === a.u).c), 'mostra', '', 1350, [{opacity:0, transform:'translate(-50%,-80%) scale(.7)'}, {opacity:1, transform:'translate(-50%,-50%)', offset:.15}, {opacity:1, transform:'translate(-50%,-50%)', offset:.85}, {opacity:0, transform:'translate(-50%,-50%) scale(.9)'}]); await espera(1300); }
    else if (a.t === 'poder') { some(`<b>${S.l[1].poder.nome}</b>`, 'num a', 'left:50%;top:46%;font-size:30px;white-space:nowrap', 900); await espera(700); }
    if (S !== eu) return;
    await faz(a); await espera(a.t === 'fim' ? 0 : 260);
  }
  if (S === eu && S.fim === null) pinta();
}
function acabou() {
  const id = H.luta.local, l = LOCAIS[id], ganhou = S.fim === 0, primeira = !H.feitos[id];
  H.luta = null; S = null;
  if (!ganhou) { H.ouro += 10; Heroi.ganhaXP(H, 12); salva(); vai('mapa'); return abre(`<h2>Você caiu</h2><p>Alguém ajudou você a voltar a Pedraclara. Nada foi perdido, e a derrota ensinou alguma coisa.</p><div class="ganhos"><span>+12 de XP</span><span>+10 de ouro</span></div><p>Antes de voltar, veja se há pontos de atributo ou talento para gastar, ou visite a loja.</p><button class="btn" data-a="fecha">Voltar ao mapa</button>`); }
  const xp = primeira ? l.xp : Math.round(l.xp * .4), ouro = primeira ? l.ouro : Math.round(l.ouro * .3);
  H.vitorias++; H.ouro += ouro; const subiu = Heroi.ganhaXP(H, xp); let item = null;
  if (primeira && l.item) { item = l.item; H.itens.push(item); if (!H.equip[ITENS[item].slot]) H.equip[ITENS[item].slot] = item; }
  const fonte = [...PREMIOS.comum, ...PREMIOS[H.classe], ...PREMIOS[H.classe]].filter(i => (H.colecao[i] || 0) < Heroi.limite(i)), cartas = [];
  while (cartas.length < 3 && fonte.length) { const c = fonte.splice(Math.floor(Math.random() * fonte.length), 1)[0]; if (!cartas.includes(c)) cartas.push(c); }
  if (primeira && !CENAS[id]) H.feitos[id] = 1;
  H.premio = {id, xp, ouro, subiu, item, cartas, cena:primeira && !!CENAS[id]};
  if (subiu) Som.nivel(); else Som.sino();
  salva(); vai('mapa'); premio();
}
function premio() {
  const p = H.premio;
  abre(`<h2>Vitória</h2><div class="ganhos"><span>+${p.xp} de XP</span><span>+${p.ouro} de ouro</span></div>${p.subiu ? `<p><b>Nível ${H.nivel}!</b> Você ganhou ${2 * p.subiu} pontos de atributo e ${p.subiu} de talento.</p>` : ''}${p.item ? `<div class="linha r${ITENS[p.item].r}" style="background:var(--fundo)">${icItem(p.item)}<div class="q"><b>${ITENS[p.item].nome}</b><small><span class="rar">${RARIDADE[ITENS[p.item].r]}</span>. ${ITENS[p.item].txt}</small></div></div>` : ''}
${p.cartas.length ? `<p>Escolha uma carta para a sua coleção:</p><div class="tres">${p.cartas.map(c => cartaH(c, {a:'pegaCarta:' + c})).join('')}</div>` : '<button class="btn" data-a="pegaCarta:">Continuar</button>'}`);
}
Object.assign(ACAO, {
  marca(u) { u = +u; V.trocar = V.trocar.includes(u) ? V.trocar.filter(x => x !== u) : [...V.trocar, u]; abreTroca(); },
  ajudaTroca() { ajuda(); janela.querySelector('.btn').dataset.a = 'voltaTroca'; }, voltaTroca() { abreTroca(); },
  mantem() { if (!H.luta?.troca) return; Motor.troca(S, V.trocar); Motor.comeca(S); S.ev = []; H.luta.troca = false; fecha(); salva(); pinta(); },
  mao(u) { if (!ocupado) { V.sel = {k:'carta', u:+u}; pinta(); } }, sel(k) { if (!ocupado) { V.sel = {k}; pinta(); } }, solta() { V.sel = null; pinta(); },
  alvo(s, u) {
    if (ocupado) return; s = +s; u = u === 'h' ? 'h' : +u; const x = V.sel;
    if (mira().some(t => t.s === s && t.u === u)) { const alvo = {s, u}; return faz(x.k === 'ataque' ? {t:'ataca', u:x.u, alvo} : x.k === 'carta' ? {t:'joga', u:x.u, alvo} : {t:x.k, alvo}); }
    if (x?.k === 'ataque' && s === 1 && u === 'h') return some('Há um Guardião na frente', 'num a', 'left:50%;top:40%;font-size:24px;white-space:nowrap', 1100);
    V.sel = s === 0 && Motor.podeAtacar(S, 0, u) && !(x?.k === 'ataque' && x.u === u) ? {k:'ataque', s, u} : x?.k === 'ataque' && x.u === u ? null : {k:'ver', s, u}; pinta();
  },
  joga() { if (!ocupado && cSel()) faz({t:'joga', u:V.sel.u}); }, usa() { if (!ocupado) faz({t:V.sel.k}); },
  async passa() { if (ocupado || S.vez) return; await faz({t:'fim'}); if (S && S.fim === null) turnoInimigo(); },
  foge() { abre('<h2>Fugir da batalha?</h2><p>Você volta ao mapa sem recompensa e sem perder nada.</p><button class="btn" data-a="fogeMesmo">Fugir</button><button class="btn b2" data-a="fecha">Continuar lutando</button>'); },
  fogeMesmo() { S = null; H.luta = null; ocupado = false; salva(); fecha(); vai('mapa'); },
  pegaCarta(c) { const p = H.premio; if (!p) return fecha(); if (c) Heroi.ganhaCarta(H, c); H.premio = null; H.cenaPend = p.cena ? p.id : null; V.local = null; salva(); fecha(); pinta(); if (p.cena) cena(p.id); },
});
