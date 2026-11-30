// node --test testes/   (banco de mentira; não toca em dados reais)
import test from "node:test"; import assert from "node:assert/strict";
import { rotaMoedas, diaMoedas, MOEDAS } from "../src/moedas.js"; import { bancoFirestore } from "../src/grupos.js";
const D = 86400000, E = "a@b.com", AGORA = Date.UTC(2026, 10, 29, 15), DOC = `moedas/${diaMoedas(AGORA)}/alunos/${E}`;
function banco(pro) {
  const docs = new Map(pro ? [["liberados/" + E, { dados: pro }]] : []); const p = () => new Promise(r => setTimeout(r, Math.random() * 4));
  return { docs, falha: false,
    async ler(c) { await p(); if (this.falha) throw new Error("banco indisponível (429)"); const d = docs.get(c); return d ? structuredClone(d) : null; },
    async somar(c, k, q = 1) { await p(); if (this.falha) throw new Error("banco indisponível (429)"); const d = docs.get(c)?.dados || {}; d[k] = (d[k] || 0) + q; docs.set(c, { dados: d }); return d[k]; } };
}
const gastar = (b, qtd, agora = AGORA, adm = false) => rotaMoedas(b, E, adm, { acao: "gastar", qtd }, agora);
const gastas = b => b.docs.get(DOC)?.dados.gastas || 0;

test("grátis: 50 por dia, nem uma a mais", async () => {
  const b = banco(); let ok = 0;
  for (let i = 0; i < 70; i++) ok += (await gastar(b, 1)).ok ? 1 : 0;
  assert.equal(ok, MOEDAS.gratis); assert.equal(gastas(b), MOEDAS.gratis);
});
test("Pro: 300 por dia; Pro vencido volta para 50", async () => {
  const b = banco({ expira: AGORA + D }); let ok = 0;
  for (let i = 0; i < 350; i++) ok += (await gastar(b, 1)).ok ? 1 : 0;
  assert.equal(ok, MOEDAS.pro);
  const v = banco({ expira: AGORA - 1 }); ok = 0;
  for (let i = 0; i < 80; i++) ok += (await gastar(v, 1)).ok ? 1 : 0;
  assert.equal(ok, MOEDAS.gratis);
});
test("cadastro antigo sem data final conta 30 dias", async () => {
  assert.equal((await rotaMoedas(banco({ data: AGORA - 5 * D }), E, false, { acao: "saldo" }, AGORA)).limite, MOEDAS.pro);
  assert.equal((await rotaMoedas(banco({ data: AGORA - 40 * D }), E, false, { acao: "saldo" }, AGORA)).limite, MOEDAS.gratis);
});
test("custo maior que o saldo é recusado e devolvido", async () => {
  const b = banco(); assert.equal((await gastar(b, 45)).ok, true);
  const r = await gastar(b, 6); assert.equal(r.ok, false); assert.equal(r.motivo, "saldo"); assert.equal(gastas(b), 45);
  assert.equal((await gastar(b, 5)).ok, true); assert.equal(gastas(b), 50);
});
test("vários pedidos ao mesmo tempo não furam o limite", async () => {
  const b = banco(); const rs = await Promise.all(Array.from({ length: 40 }, () => gastar(b, 5)));
  assert.equal(rs.filter(r => r.ok).length, 10); assert.equal(gastas(b), 50);
});
test("o saldo volta cheio no dia seguinte e não acumula", async () => {
  const b = banco(); await gastar(b, 50); assert.equal((await gastar(b, 1)).ok, false);
  const amanha = AGORA + D; assert.equal((await rotaMoedas(b, E, false, { acao: "saldo" }, amanha)).gastas, 0);
  let ok = 0; for (let i = 0; i < 60; i++) ok += (await gastar(b, 1, amanha)).ok ? 1 : 0; assert.equal(ok, MOEDAS.gratis);
});
test("administrador sem limite e sem gravar nada", async () => {
  const b = banco(); for (let i = 0; i < 5; i++) assert.equal((await gastar(b, 400, AGORA, true)).ok, true);
  assert.equal(b.docs.size, 0);
});
test("quantidade e ação inválidas não mexem no saldo", async () => {
  const b = banco();
  for (const q of [0, -5, 1.2e9, "x", null, 401]) assert.equal((await gastar(b, q)).ok, false);
  assert.equal((await rotaMoedas(b, E, false, { acao: "zerar" }, AGORA)).ok, false); assert.equal(gastas(b), 0);
});
test("saldo mostra o que já foi gasto hoje", async () => {
  const b = banco(); await gastar(b, 7);
  assert.deepEqual(await rotaMoedas(b, E, false, { acao: "saldo" }, AGORA), { ok: true, dia: diaMoedas(AGORA), gastas: 7, limite: MOEDAS.gratis });
});
test("banco fora do ar vira erro (o site decide), sem contar nada", async () => {
  const b = banco(); b.falha = true; await assert.rejects(gastar(b, 1)); b.falha = false; assert.equal(gastas(b), 0);
});
test("no Firestore a soma vai com a quantidade (e a devolução negativa)", async () => {
  const ch = [], b = bancoFirestore("p", "t", async (u, o) => { ch.push(JSON.parse(o.body)); return new Response(JSON.stringify({ writeResults: [{ transformResults: [{ integerValue: "9" }] }] })); });
  assert.equal(await b.somar("moedas/d/alunos/x", "gastas", 7), 9); await b.somar("moedas/d/alunos/x", "gastas", -7); await b.somar("iareserva/d/alunos/x", "n");
  assert.deepEqual(ch.map(c => c.writes[0].transform.fieldTransforms[0].increment.integerValue), ["7", "-7", "1"]);
});
test("o dia vira à meia-noite de Brasília", () => {
  assert.equal(diaMoedas(Date.UTC(2026, 10, 30, 2, 59)), "2026-11-29"); assert.equal(diaMoedas(Date.UTC(2026, 10, 30, 3, 0)), "2026-11-30");
});
