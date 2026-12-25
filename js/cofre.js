/* Cofre: guarda cada herói neste aparelho e, quando disponível, na conta de quem joga (privado). */
const Cofre = (() => {
  const CH = 'ultimosino'; let mem = {}, col = null, fila = {}, andando = {}, ouvir = () => {};
  try { mem = JSON.parse(localStorage.getItem(CH)) || {}; } catch {}
  const local = () => { try { localStorage.setItem(CH, JSON.stringify(mem)); } catch {} };
  async function envia(id) { // uma gravação por vez por herói
    if (!col || andando[id]) return; andando[id] = 1;
    try { while (fila[id]) { const h = fila[id]; delete fila[id]; await col.doc(id).set({t:h.t, dados:JSON.stringify(h)}); await new Promise(r => setTimeout(r, 2500)); } } catch {}
    delete andando[id];
  }
  async function liga() {
    try {
      const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
      if (!db || !user) return; const id = await user.id(); if (!id) return;
      const c = db.collection('data/users/' + id), s = await c.get();
      for (const d of s.docs) { const x = d.data(); try { const h = JSON.parse(x.dados); if (h.v === 1 && (!mem[h.id] || mem[h.id].t < h.t)) mem[h.id] = h; } catch {} }
      col = c; local(); ouvir();
      Object.keys(fila).forEach(envia);
    } catch {}
  }
  return {
    todos:() => Object.values(mem).sort((a, b) => b.t - a.t), pega:id => mem[id],
    salva(h) { h.t = Date.now(); mem[h.id] = h; local(); fila[h.id] = JSON.parse(JSON.stringify(h)); envia(h.id); },
    apaga(id) { delete mem[id]; delete fila[id]; local(); col?.doc(id).delete().catch(() => {}); },
    liga, quando:f => ouvir = f,
  };
})();
