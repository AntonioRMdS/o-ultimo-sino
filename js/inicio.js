/* Liga os toques às ações e abre o jogo. */
{
  addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    Som.acorda(); const [n, ...p] = b.dataset.a.split(':'); ACAO[n]?.(...p);
  });
  addEventListener('input', e => { if (e.target.id === 'nome') V.criar.nome = e.target.value; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && V.tela === 'luta' && V.sel && !janela.innerHTML) ACAO.solta(); });
  Cofre.quando(() => { if (V.tela === 'capa' && !janela.innerHTML) pinta(); });
  const abreJogo = d => { if (d?.criar) V.criar = {...V.criar, ...d.criar}; const h = d?.id && Cofre.pega(d.id); if (h) { ACAO.continua(d.id); if (!h.luta && !h.premio && !h.cenaPend) { vai(d.tela || 'mapa'); if (!h.feitos.vila) cena('vila'); } } else { if (d?.tela === 'criar') V.tela = 'criar'; pinta(); } Cofre.liga(); };
  const quente = window.claude?.hot;
  quente?.snapshot?.(() => ({id:H?.id, tela:V.tela, criar:V.criar}));
  if (quente?.ready) quente.ready(abreJogo); else abreJogo(quente?.data);
}
