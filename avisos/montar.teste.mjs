// Rode com: node avisos/montar.teste.mjs
import assert from 'node:assert/strict';
import { agoraEm, maisDia, texto, planejar, testes } from './montar.mjs';
const sub = { endpoint: 'https://x/y', keys: { p256dh: 'a', auth: 'b' } };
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
console.log('ok');
