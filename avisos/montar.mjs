// Decide quem recebe aviso agora e com que texto. Sem dependências, para poder ser testado sozinho.
const brl = v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const soma = l => l.reduce((n, x) => n + Number(x.v || 0), 0);

// Data (AAAA-MM-DD) e hora no fuso do aparelho.
export function agoraEm(data, tz) {
  let p;
  try { p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(data); }
  catch { return agoraEm(data, 'America/Sao_Paulo'); }
  const g = t => p.find(x => x.type === t).value;
  return { dia: `${g('year')}-${g('month')}-${g('day')}`, hora: Number(g('hour')) };
}
export const maisDia = (dia, n) => new Date(Date.parse(dia + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

const um = (rot, l) => l.length === 1 ? `${rot}: ${l[0].n} (${brl(l[0].v)})` : `${rot}: ${l.length} contas (${brl(soma(l))})`;
export function texto(items, hoje) {
  const am = maisDia(hoje, 1), at = items.filter(x => x.d < hoje), h = items.filter(x => x.d === hoje), a = items.filter(x => x.d === am), p = [];
  if (h.length) p.push(um('Vence hoje', h));
  if (a.length) p.push(um('Vence amanhã', a));
  if (at.length) p.push(at.length === 1 ? `Atrasada: ${at[0].n} (${brl(at[0].v)})` : `Atrasadas: ${at.length} contas (${brl(soma(at))})`);
  return p.length ? { title: 'Contas para pagar', body: p.join('\n'), tag: 'md-venc', url: './' } : null;
}

// docs: [{id:'uid.aparelho', j:'<json>'}]. enviados: {id: 'AAAA-MM-DD'}.
// Cada aparelho recebe no horário que escolheu (e até 2 horas depois, se o agendador atrasar), no máximo uma vez por dia.
// A lista de contas vem do aparelho que a atualizou por último.
export function planejar(docs, agora, enviados = {}, forcar = false) {
  const lidos = docs.map(d => { try { return { id: d.id, uid: d.id.split('.')[0], ...JSON.parse(d.j) }; } catch { return null; } }).filter(x => x && x.sub && x.sub.endpoint && x.sub.keys);
  const novo = {};
  lidos.forEach(x => { if (!novo[x.uid] || (x.u || 0) > (novo[x.uid].u || 0)) novo[x.uid] = x; });
  const out = [];
  for (const x of lidos) {
    const { dia, hora } = agoraEm(agora, x.tz), h = Number.isInteger(x.hour) ? x.hour : 8;
    if (!forcar && (hora < h || hora > h + 2 || enviados[x.id] === dia)) continue;
    const t = texto(Array.isArray(novo[x.uid].items) ? novo[x.uid].items.filter(i => i && typeof i.d === 'string') : [], dia);
    if (t) out.push({ id: x.id, dia, sub: x.sub, payload: t });
  }
  return out;
}

// Pedido de teste: qualquer aparelho do mesmo usuário grava q (hora do pedido) no seu cadastro.
// vistos: {uid: último q já atendido}. Devolve um envio para cada aparelho do usuário.
export function testes(docs, agora, vistos = {}) {
  const lidos = docs.map(d => { try { return { id: d.id, uid: d.id.split('.')[0], ...JSON.parse(d.j) }; } catch { return null; } }).filter(x => x && x.sub && x.sub.endpoint && x.sub.keys);
  const q = {};
  lidos.forEach(x => { const n = Number(x.q) || 0; if (n && n > (q[x.uid] || 0)) q[x.uid] = n; });
  const out = [];
  for (const uid in q) {
    if (q[uid] <= (vistos[uid] || 0) || agora.getTime() - q[uid] > 6 * 36e5) continue;
    for (const x of lidos) if (x.uid === uid) out.push({ id: x.id, uid, q: q[uid], sub: x.sub, payload: { title: 'Meu Dinheiro', body: 'Teste: os avisos estão funcionando neste aparelho.', tag: 'md-teste', url: './' } });
  }
  return out;
}
