/* Personagem: criação, atributos, talentos, itens e níveis. Sem referência à tela. */
const Heroi = (() => {
  function novo(nome, raca, classe, sexo = 'm') {
    const attr = {}; for (const k in ATRIBUTOS) attr[k] = 1 + (RACAS[raca].attr[k] || 0) + (CLASSES[classe].attr[k] || 0);
    const baralho = {}; [...INICIAL.comum, ...INICIAL[classe]].forEach(i => baralho[i] = 2);
    return {v:1, nome, raca, classe, sexo, attr, nivel:1, xp:0, ouro:0, pontos:0, talPontos:0, talentos:[], itens:[], equip:{arma:null, armadura:null, acessorio:null},
      colecao:{...baralho}, baralho, feitos:{}, escolhas:{}, vitorias:0, novas:[], luta:null, premio:null};
  }
  function soma(a, b) {
    for (const k in b) a[k] = typeof b[k] === 'number' ? (a[k] || 0) + b[k] : Array.isArray(b[k]) ? [...(a[k] || []), ...b[k]] : b[k];
    return a;
  }
  function mods(h) {
    const a = h.attr, q = n => Math.floor(n / 4);
    const m = {danoArma:q(a.forca), danoHab:q(a.forca), danoFei:q(a.intel), maoIni:q(a.agil), cura:q(a.espir), armaIni:Math.floor(a.espir / 2), vidaMax:0};
    soma(m, RACAS[h.raca].mods);
    for (const r of CLASSES[h.classe].talentos) for (const t of r.t) if (h.talentos.includes(t[0])) soma(m, t[3]);
    for (const s in h.equip) if (h.equip[s]) soma(m, ITENS[h.equip[s]].mods);
    return m;
  }
  const vida = (h, m = mods(h)) => 29 + h.attr.vital + m.vidaMax;
  const lista = d => Object.entries(d).flatMap(([i, n]) => Array(n).fill(i));
  const total = d => Object.values(d).reduce((a, b) => a + b, 0);
  function lutador(h) {
    const m = mods(h), c = CLASSES[h.classe];
    return {nome:h.nome, vida:vida(h, m), mods:m, baralho:lista(h.baralho), poder:c.poder, sino:c.sino, racial:RACAS[h.raca].poder};
  }
  function inimigo(id, extra = 0) { const e = INIMIGOS[id]; return {nome:e.nome, vida:e.vida + extra, mods:e.mods || {}, baralho:e.baralho, poder:e.poder, sino:e.sino}; }
  function ganhaXP(h, n) {
    let subiu = 0; if (h.nivel >= NIVEL_MAX) return 0;
    h.xp += n;
    while (h.nivel < NIVEL_MAX && h.xp >= XP(h.nivel)) { h.xp -= XP(h.nivel); h.nivel++; h.pontos += 2; h.talPontos++; subiu++; }
    if (h.nivel >= NIVEL_MAX) h.xp = 0;
    return subiu;
  }
  function podeTalento(h, id) {
    if (h.talPontos < 1 || h.talentos.includes(id)) return false;
    for (const r of CLASSES[h.classe].talentos) { const i = r.t.findIndex(t => t[0] === id); if (i >= 0) return i === 0 || h.talentos.includes(r.t[i-1][0]); }
    return false;
  }
  const limite = id => CARTAS[id].r === 4 ? 1 : 2;
  function ganhaCarta(h, id, n = 1) { const antes = h.colecao[id] || 0; h.colecao[id] = Math.min(limite(id), antes + n); if (h.colecao[id] > antes && !h.novas.includes(id)) h.novas.push(id); return h.colecao[id] > antes; }
  const aberto = (h, l) => !LOCAIS[l].req || !!h.feitos[LOCAIS[l].req];
  return {novo, mods, vida, lutador, inimigo, ganhaXP, podeTalento, limite, ganhaCarta, aberto, total, lista};
})();
