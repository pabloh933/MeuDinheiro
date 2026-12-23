// Rode com: node avisos/montar.teste.mjs
import assert from 'node:assert/strict';
import { agoraEm, maisDia, texto, planejar, testes, subOk, lerDocs } from './montar.mjs';
const K = { p256dh: 'B' + 'a'.repeat(86), auth: 'a'.repeat(22) };
const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: K };
const it = [{ d: '2026-12-10', n: 'Internet', v: 90 }, { d: '2026-12-11', n: 'Luz', v: 350 }, { d: '2026-12-11', n: 'Água', v: 65.54 }, { d: '2026-12-12', n: 'Condomínio', v: 70 }, { d: '2027-01-10', n: 'Casa', v: 650 }];
// 11/12 às 08:10 em São Paulo = 11:10 UTC
const quando = new Date('2026-12-11T11:10:00Z');
assert.deepEqual(agoraEm(quando, 'America/Sao_Paulo'), { dia: '2026-12-11', hora: 8 });
assert.deepEqual(agoraEm(new Date('2026-12-11T02:00:00Z'), 'America/Sao_Paulo'), { dia: '2026-12-10', hora: 23 });
assert.equal(agoraEm(quando, 'Fuso/Que/Nao/Existe').hora, 8);
assert.equal(maisDia('2026-12-31', 1), '2027-01-01');
const t = texto(it, '2026-12-11');
assert.equal(t.body, 'Vence hoje: 2 contas (R$ 415,54)\nVence amanhã: Condomínio (R$ 70,00)\nAtrasada: Internet (R$ 90,00)');
assert.equal(texto([{ d: '2027-01-10', n: 'Casa', v: 650 }], '2026-12-11'), null);
const doc = (id, o) => ({ id, j: JSON.stringify({ sub, hour: 8, tz: 'America/Sao_Paulo', u: 1, items: it, ...o }) });
// envia na hora certa
assert.equal(planejar([doc('u1.a', {})], quando).length, 1);
// não envia antes da hora, nem depois da janela
assert.equal(planejar([doc('u1.a', {})], new Date('2026-12-11T09:00:00Z')).length, 0);
assert.equal(planejar([doc('u1.a', {})], new Date('2026-12-11T14:30:00Z')).length, 0);
// aceita atraso do agendador (até 2 horas)
assert.equal(planejar([doc('u1.a', {})], new Date('2026-12-11T13:30:00Z')).length, 1);
// não repete no mesmo dia
assert.equal(planejar([doc('u1.a', {})], quando, { 'u1.a': '2026-12-11' }).length, 0);
assert.equal(planejar([doc('u1.a', {})], quando, { 'u1.a': '2026-12-10' }).length, 1);
// forçar ignora o horário e o envio anterior
assert.equal(planejar([doc('u1.a', {})], new Date('2026-12-11T20:00:00Z'), { 'u1.a': '2026-12-11' }, true).length, 1);
// usa a lista do aparelho mais recente; cada aparelho recebe no seu horário
const r = planejar([doc('u1.a', { u: 1, items: [] }), doc('u1.b', { u: 2, hour: 8 })], quando);
assert.deepEqual(r.map(x => x.id).sort(), ['u1.a', 'u1.b']);
// lista nova vazia (tudo pago) = ninguém é avisado
assert.equal(planejar([doc('u1.a', { u: 1 }), doc('u1.b', { u: 2, items: [] })], quando).length, 0);
// documento quebrado ou sem inscrição é ignorado
assert.equal(planejar([{ id: 'u2.x', j: 'não é json' }, { id: 'u2.y', j: '{"hour":8}' }], quando).length, 0);
// pedido de teste: vai para todos os aparelhos do usuário, uma vez só, e expira em 6 horas
const agoraMs = quando.getTime();
const dq = (id, q) => doc(id, { q });
assert.equal(testes([dq('u1.a', agoraMs - 6e4), doc('u1.b', {}), doc('u2.c', {})], quando).length, 2);
assert.equal(testes([dq('u1.a', agoraMs - 6e4)], quando, { u1: agoraMs - 6e4 }).length, 0);
assert.equal(testes([dq('u1.a', agoraMs - 6e4)], quando, { u1: agoraMs - 2e5 }).length, 1);
assert.equal(testes([dq('u1.a', agoraMs - 7 * 36e5)], quando).length, 0);
assert.equal(testes([doc('u1.a', {})], quando).length, 0);
// segurança: o cadastro vem do usuário e não é confiável
assert.equal(subOk(sub), true);
assert.equal(subOk({ endpoint: 'https://web.push.apple.com/Qx', keys: K }), true);
assert.equal(subOk({ endpoint: 'https://updates.push.services.mozilla.com/wpush/v2/x', keys: K }), true);
assert.equal(subOk({ endpoint: 'https://sg2p.notify.windows.com/w/?token=x', keys: K }), true);
for (const ruim of ['http://fcm.googleapis.com/x', 'https://evil.example.com/x', 'https://fcm.googleapis.com.evil.com/x', 'https://169.254.169.254/latest', 'https://localhost/x', 'file:///etc/passwd', 'https://evil.com/?https://fcm.googleapis.com/'])
  assert.equal(subOk({ endpoint: ruim, keys: K }), false, ruim);
assert.equal(subOk({ endpoint: sub.endpoint, keys: { p256dh: 'a', auth: 'b' } }), false);
assert.equal(subOk({ endpoint: sub.endpoint }), false);
assert.equal(subOk(null), false);
assert.equal(planejar([doc('u1.a', { sub: { endpoint: 'https://evil.example.com/x', keys: K } })], quando).length, 0);
assert.equal(testes([doc('u1.a', { q: agoraMs - 6e4, sub: { endpoint: 'http://10.0.0.1/x', keys: K } })], quando).length, 0);
// no máximo 10 aparelhos por conta
assert.equal(lerDocs(Array.from({ length: 15 }, (_, i) => doc('u9.d' + i, {}))).length, 10);
// lista de contas limpa: datas ruins somem, nomes e quantidade são limitados
const sujo = lerDocs([doc('u1.a', { items: [{ d: 'amanhã', n: 'x', v: 1 }, { d: '2026-12-11', n: 'N'.repeat(500), v: 'abc' }, ...Array.from({ length: 1000 }, () => ({ d: '2026-12-11', n: 'a', v: 1 }))] })])[0].items;
assert.equal(sujo.length, 299);
assert.equal(sujo[0].n.length, 60);
assert.equal(sujo[0].v, 0);
console.log('ok');
