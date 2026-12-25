/* Motor de regras: funções puras sobre um estado JSON, sem nenhuma referência à tela.
   Motor.nova(jogador, inimigo) · Motor.acoes(S) · Motor.aplica(S, acao) · Motor.ia(S)
   Cada mudança visível vira um evento em S.ev, que a interface anima. */
const Motor = (() => {
  const MAX_CAMPO = 5, MAX_MAO = 8, MAX_MANA = 10, PASSOS = 3;
  const rnd = S => { S.seed = (S.seed * 1664525 + 1013904223) >>> 0; return S.seed / 4294967296; };
  const sorteia = (S, l) => l[Math.floor(rnd(S) * l.length)];
  const embaralha = (S, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const ev = (S, t, o) => S.ev.push({t, ...o});
  const ataque = c => Math.max(0, c.atq + c.tmp);

  function lado(p) {
    return {nome:p.nome, vida:p.vida, max:p.vida, arm:p.mods.armaIni || 0, mana:0, manaMax:0, baralho:[...p.baralho], mao:[], campo:[], arma:null,
      sino:p.mods.sinoIni || 0, fadiga:0, poder:p.poder, poderUsado:false, racial:p.racial || null, racialUsado:false, reliquias:[], mods:p.mods,
      sinoFx:[...p.sino, ...(p.mods.sino || [])], veneno:0, sangra:0, gelo:0, atacou:false, caida:null};
  }
  function nova(pj, pi, seed) {
    const S = {seed:(seed ?? Math.random() * 4294967296) >>> 0, uid:1, vez:0, rodada:1, fim:null, ev:[], l:[lado(pj), lado(pi)]};
    S.l.forEach((L, s) => {
      embaralha(S, L.baralho);
      compra(S, s, 3 + s + (L.mods.maoIni || 0));
      if (L.mods.comeca) invoca(S, s, L.mods.comeca);
    });
    S.ev = [];
    return S;
  }
  function troca(S, uids) { // troca de cartas da mão inicial
    const L = S.l[0], fora = L.mao.filter(c => uids.includes(c.u));
    L.mao = L.mao.filter(c => !uids.includes(c.u));
    compra(S, 0, fora.length);
    L.baralho.push(...fora.map(c => c.c)); embaralha(S, L.baralho);
  }
  function compra(S, s, n) {
    const L = S.l[s];
    for (let i = 0; i < n; i++) {
      if (!L.baralho.length) { L.fadiga++; ev(S, 'fadiga', {s}); dano(S, {s, u:'h'}, L.fadiga); continue; }
      const c = L.baralho.pop();
      if (L.mao.length < MAX_MAO) L.mao.push({c, u:S.uid++}); else ev(S, 'queima', {s, c});
    }
  }
  function invoca(S, s, id) {
    const L = S.l[s], d = CARTAS[id];
    if (L.campo.length >= MAX_CAMPO) return null;
    const v = d.vida + (d.kw.guarda ? L.mods.vidaGuarda || 0 : 0);
    const c = {u:S.uid++, c:id, atq:d.atq, tmp:0, vida:v, max:v, kw:{...d.kw}, veneno:0, sangra:0, gelo:0, nova:true, atacou:false, mudo:false};
    L.campo.push(c);
    return c;
  }
  const pega = (S, t) => t.u === 'h' ? S.l[t.s] : S.l[t.s].campo.find(c => c.u === t.u);

  function dano(S, t, n, fonte) {
    const e = pega(S, t);
    if (!e || n <= 0 || e.vida <= 0) return 0;
    if (t.u === 'h') { const a = Math.min(e.arm, n); e.arm -= a; e.vida -= n - a; }
    else if (e.kw.escudo) { delete e.kw.escudo; ev(S, 'bloqueio', t); return 0; }
    else { e.vida -= n; if (e.vida > 0 && e.kw.furia) e.atq += e.kw.furia; }
    ev(S, 'dano', {...t, n, fonte});
    return n;
  }
  function cura(S, t, n) {
    const e = pega(S, t); if (!e || e.vida <= 0) return;
    const g = Math.min(n, e.max - e.vida);
    if (g > 0) { e.vida += g; ev(S, 'cura', {...t, n:g}); }
  }
  function alvos(S, s, cod, ctx) {
    const o = 1 - s, cs = x => S.l[x].campo.filter(c => c.vida > 0).map(c => ({s:x, u:c.u})), h = x => ({s:x, u:'h'}), um = l => l.length ? [sorteia(S, l)] : [];
    switch (cod) {
      case 'T': return ctx.alvo ? [ctx.alvo] : [];
      case 'H': return [h(s)]; case 'EH': return [h(o)];
      case 'S': return ctx.eu ? [{s, u:ctx.eu}] : [];
      case 'A*': return cs(s); case 'A+': return [h(s), ...cs(s)]; case 'Ar': return um(cs(s));
      case 'E*': return cs(o); case 'E+': return [h(o), ...cs(o)]; case 'Er': return um([h(o), ...cs(o)]); case 'Ec': return um(cs(o));
    }
    return [];
  }
  const bonusDano = (S, s, tipo) => tipo === 'feitico' ? (S.l[s].mods.danoFei || 0) + S.l[s].campo.reduce((a, c) => a + (c.kw.magia || 0), 0)
    : tipo === 'habilidade' ? S.l[s].mods.danoHab || 0 : 0;

  function efeitos(S, s, fx, ctx = {}) {
    const L = S.l[s];
    for (const [op, cod, n, extra] of fx) for (const t of alvos(S, s, cod, ctx)) {
      const e = pega(S, t); if (!e) continue;
      const heroi = t.u === 'h';
      switch (op) {
        case 'dano': dano(S, t, n + bonusDano(S, s, ctx.tipo), 'magia'); break;
        case 'cura': cura(S, t, n + (L.mods.cura || 0)); break;
        case 'armadura': L.arm += n; ev(S, 'armadura', {...t, n}); break;
        case 'compra': compra(S, s, n); break;
        case 'mana': L.mana += n; break;
        case 'sino': toca(S, s, n); break;
        case 'invoca': for (let i = 0; i < (extra || 1); i++) invoca(S, s, n); break;
        case 'melhora': if (!heroi) { e.atq += n[0]; e.vida += n[1]; e.max += n[1]; ev(S, 'melhora', t); } break;
        case 'impeto_atq': if (!heroi) { e.tmp += n; ev(S, 'melhora', t); } break;
        case 'veneno': e.veneno += n + (L.mods.veneno || 0); ev(S, 'veneno', t); break;
        case 'sangra': e.sangra += n; break;
        case 'congela': e.gelo = 1; ev(S, 'gelo', t); break;
        case 'escudo': if (!heroi) { e.kw.escudo = 1; ev(S, 'melhora', t); } break;
        case 'silencia': if (!heroi) { const d = CARTAS[e.c]; Object.assign(e, {kw:{}, mudo:true, atq:d.atq, tmp:0, max:d.vida, vida:Math.min(e.vida, d.vida)}); ev(S, 'silencio', t); } break;
        case 'destroi': if (!heroi) { e.vida = 0; ev(S, 'dano', {...t, n:'✕'}); } break;
        case 'arma': L.arma = {atq:n[0], uso:n[1], veneno:n[2] || 0}; break;
        case 'revive': if (L.caida) invoca(S, s, L.caida); break;
      }
    }
  }
  function toca(S, s, n) {
    const L = S.l[s]; L.sino += n;
    if (L.sino < PASSOS) return false;
    L.sino = 0; ev(S, 'badalada', {s});
    efeitos(S, s, L.sinoFx);
    return true;
  }
  function limpa(S) {
    for (let volta = 0; volta < 12; volta++) {
      let morreu = false;
      S.l.forEach((L, s) => {
        const m = L.campo.filter(c => c.vida <= 0);
        if (!m.length) return;
        morreu = true;
        L.campo = L.campo.filter(c => c.vida > 0);
        for (const c of m) { ev(S, 'morte', {s, u:c.u}); if (!CARTAS[c.c].ficha) L.caida = c.c; if (!c.mudo && CARTAS[c.c].cai) efeitos(S, s, CARTAS[c.c].cai); }
      });
      if (!morreu) break;
    }
    if (S.fim === null) { if (S.l[0].vida <= 0) S.fim = 1; else if (S.l[1].vida <= 0) S.fim = 0; }
  }
  function validos(S, s, tipo) {
    const o = 1 - s, vis = S.l[o].campo.filter(c => !c.kw.furtivo).map(c => ({s:o, u:c.u})), meus = S.l[s].campo.map(c => ({s, u:c.u}));
    switch (tipo) {
      case 'inimigo': return [...vis, {s:o, u:'h'}];
      case 'criaturaInimiga': return vis;
      case 'criaturaFerida': return vis.filter(t => { const c = pega(S, t); return c.vida < c.max; });
      case 'criaturaAliada': return meus;
      case 'aliado': return [...meus, {s, u:'h'}];
    }
    return [];
  }
  function alvosAtaque(S, s) {
    const o = 1 - s, vis = S.l[o].campo.filter(c => !c.kw.furtivo), g = vis.filter(c => c.kw.guarda);
    return g.length ? g.map(c => ({s:o, u:c.u})) : [...vis.map(c => ({s:o, u:c.u})), {s:o, u:'h'}];
  }
  const atqHeroi = L => L.arma ? L.arma.atq + (L.mods.danoArma || 0) : 0;
  const podeAtacar = (S, s, u) => {
    if (S.vez !== s) return false;
    if (u === 'h') { const L = S.l[s]; return !!L.arma && !L.atacou && !L.gelo; }
    const c = S.l[s].campo.find(c => c.u === u);
    return !!c && !c.atacou && !c.gelo && (!c.nova || !!c.kw.impeto) && ataque(c) > 0;
  };
  const custoPoder = L => Math.max(0, L.poder.custo - (L.mods.poderCusto || 0));
  function motivo(S, s, d) { // por que a carta não pode ser jogada; '' = pode
    const L = S.l[s];
    if (d.custo > L.mana) return 'Mana insuficiente';
    if (d.tipo === 'criatura' && L.campo.length >= MAX_CAMPO) return 'Campo cheio';
    if (d.tipo !== 'criatura' && d.alvo && !validos(S, s, d.alvo).length) return 'Nenhum alvo válido';
    return '';
  }
  function acoes(S) {
    const s = S.vez, L = S.l[s], r = [];
    const com = (base, alvo, opcional) => { const v = alvo ? validos(S, s, alvo) : []; if (v.length) v.forEach(t => r.push({...base, alvo:t})); else if (!alvo || opcional) r.push(base); };
    for (const m of L.mao) { const d = CARTAS[m.c]; if (!motivo(S, s, d)) com({t:'joga', u:m.u}, d.alvo, d.tipo === 'criatura'); }
    if (!L.poderUsado && L.mana >= custoPoder(L)) com({t:'poder'}, L.poder.alvo);
    if (L.racial && !L.racialUsado) com({t:'racial'}, L.racial.alvo);
    for (const u of ['h', ...L.campo.map(c => c.u)]) if (podeAtacar(S, s, u)) alvosAtaque(S, s).forEach(t => r.push({t:'ataca', u, alvo:t}));
    return r;
  }
  function inicioTurno(S) {
    const s = S.vez, L = S.l[s];
    if (L.manaMax < MAX_MANA) L.manaMax++;
    L.mana = L.manaMax; L.poderUsado = false; L.atacou = false;
    L.campo.forEach(c => { c.nova = false; c.atacou = false; });
    for (const c of L.campo) if (c.kw.regen) cura(S, {s, u:c.u}, c.kw.regen);
    for (const t of [{s, u:'h'}, ...L.campo.map(c => ({s, u:c.u}))]) { const e = pega(S, t); if (e.veneno) { dano(S, t, e.veneno, 'veneno'); e.veneno--; } }
    limpa(S); if (S.fim !== null) return;
    if (L.mods.turno) efeitos(S, s, L.mods.turno);
    for (const r of L.reliquias) { efeitos(S, s, CARTAS[r.c].fx); r.turnos--; }
    L.reliquias = L.reliquias.filter(r => r.turnos > 0);
    compra(S, s, 1); limpa(S);
  }
  function aplica(S, a) {
    const s = S.vez, L = S.l[s];
    if (S.fim !== null) return S;
    if (a.t === 'joga') {
      const i = L.mao.findIndex(m => m.u === a.u), d = CARTAS[L.mao[i].c];
      L.mao.splice(i, 1); L.mana -= d.custo;
      L.sino++; const soou = L.sino >= PASSOS;
      const ctx = {alvo:a.alvo, tipo:d.tipo};
      if (d.tipo === 'criatura') { const c = invoca(S, s, d.id); ctx.eu = c && c.u; if (d.entra) efeitos(S, s, d.entra, ctx); }
      else if (d.tipo === 'reliquia') L.reliquias.push({c:d.id, turnos:d.turnos});
      else efeitos(S, s, d.fx, ctx);
      if (soou) { if (d.sino) efeitos(S, s, d.sino, ctx); toca(S, s, 0); }
    } else if (a.t === 'poder') {
      L.mana -= custoPoder(L); L.poderUsado = true;
      efeitos(S, s, [...L.poder.fx, ...(L.mods.poder || [])], {alvo:a.alvo});
    } else if (a.t === 'racial') { L.racialUsado = true; efeitos(S, s, L.racial.fx, {alvo:a.alvo}); }
    else if (a.t === 'ataca') {
      const eu = {s, u:a.u}, A = pega(S, eu), D = pega(S, a.alvo), h = a.u === 'h', dh = a.alvo.u === 'h';
      const n = h ? atqHeroi(L) : ataque(A), volta = dh ? 0 : ataque(D);
      A.atacou = true; if (!h) delete A.kw.furtivo;
      const peco = h ? L.arma.veneno : A.kw.peconha, pecoD = dh ? 0 : D.kw.peconha;
      const f = dano(S, a.alvo, n, 'golpe');
      if (f && peco) { D.veneno += peco + (L.mods.veneno || 0); ev(S, 'veneno', a.alvo); }
      if (f && !h && A.kw.dreno) cura(S, {s, u:'h'}, f);
      if (volta && dano(S, eu, volta, 'golpe') && pecoD) A.veneno += pecoD;
      if (A.sangra) dano(S, eu, A.sangra, 'sangue');
      if (h && --L.arma.uso <= 0) L.arma = null;
    } else if (a.t === 'fim') {
      L.gelo = 0; L.campo.forEach(c => { c.gelo = 0; c.tmp = 0; });
      S.vez = 1 - s; if (S.vez === 0) S.rodada++;
      ev(S, 'turno', {s:S.vez}); inicioTurno(S);
    }
    limpa(S);
    return S;
  }
  // IA: testa cada ação possível numa cópia e fica com a que mais melhora a posição
  function valor(S, s) {
    const L = S.l[s]; if (L.vida <= 0) return -9999;
    const hp = L.vida + L.arm;
    let v = hp * .9 - Math.max(0, 14 - hp) * 1.1 - L.veneno * 1.3 + L.mao.length * 1.7 + L.sino * .5 + (L.arma ? atqHeroi(L) * L.arma.uso * .7 : 0) + L.reliquias.reduce((a, r) => a + r.turnos * 1.3, 0) + (L.racial && !L.racialUsado ? 2.5 : 0);
    for (const c of L.campo) { const k = c.kw, vida = Math.max(.3, c.vida - c.veneno * .8);
      v += .8 + c.atq * 1.25 * (c.gelo ? .5 : 1) + vida * .95 + (k.escudo ? 1.5 : 0) + (k.guarda ? .6 : 0) + (k.furtivo ? .8 : 0) + (k.regen || 0) * .5 + (k.furia || 0) * .7 + (k.magia || 0) * 1.6 + (k.peconha || 0) * .7 + (k.dreno ? 1 : 0) - c.sangra * .7; }
    return v;
  }
  function ia(S) {
    const s = S.vez, nota = X => valor(X, s) - valor(X, 1 - s), base = nota(S);
    let melhor = null, m = base + .15;
    for (const a of acoes(S)) {
      const X = JSON.parse(JSON.stringify(S)); X.ev = []; X.seed = (X.seed ^ 0x5bd1e995) >>> 0; aplica(X, a);
      const n = nota(X); if (n > m) { m = n; melhor = a; }
    }
    return melhor || {t:'fim'};
  }
  const comeca = S => { inicioTurno(S); return S; };
  return {nova, troca, comeca, aplica, acoes, ia, validos, alvosAtaque, podeAtacar, motivo, custoPoder, atqHeroi, ataque, bonusDano, PASSOS, MAX_CAMPO};
})();
