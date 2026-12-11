// Testa a API real com um Redis REST simulado em memória.
import assert from "node:assert/strict";
process.env.KV_REST_API_URL = "https://redis.fake"; process.env.KV_REST_API_TOKEN = "t";
const db = new Map(), z = new Map(); let falharPainel = false, falharTudo = false;
globalThis.fetch = async (url, o) => {
  const [c, ...a] = JSON.parse(o.body);
  const r = (result) => ({ ok: true, json: async () => ({ result }) });
  if (falharTudo || (falharPainel && c === "SET" && a[0].startsWith("fale:mensagem:"))) return { ok: false, status: 500, json: async () => ({ error: "simulado" }) };
  if (c === "SET") { db.set(a[0], a[1]); return r("OK"); }
  if (c === "GET") return r(db.get(a[0]) ?? null);
  if (c === "MGET") return r(a.map((k) => db.get(k) ?? null));
  if (c === "INCR") { const n = (+db.get(a[0]) || 0) + 1; db.set(a[0], String(n)); return r(n); }
  if (c === "EXPIRE") return r(1);
  if (c === "ZADD") { const s = z.get(a[0]) || new Map(); s.set(a[2], +a[1]); z.set(a[0], s); return r(1); }
  if (c === "ZRANGE") return r([...(z.get(a[0]) || new Map())].sort((x, y) => y[1] - x[1]).map((x) => x[0]));
  throw new Error("cmd " + c);
};
const api = (await import(new URL("../api/lead-medico.js", import.meta.url))).default;
const { listMessages, listLeads } = await import(new URL("../api/_lib/store.js", import.meta.url));
let ip = 0;
async function post(body) {
  const req = { method: "POST", body, headers: { "x-forwarded-for": "10.0.0." + (ip++ % 3) } };
  let out = {}; const res = { setHeader() {}, end(s) { out.body = JSON.parse(s); }, set statusCode(v) { out.status = v; } };
  await api(req, res); return out;
}
const base = (o) => ({ envioId: crypto.randomUUID(), nome: "Ana Souza", email: "ana@clinica.com", cidade: "Pouso Alegre", estado: "MG", perfil: "@dra.ana", desafio: "Atrair mais pacientes.", consentimento: true, ...o });

// A — não qualificado
let b = base({ faturamento: "Até R$ 10 mil." }); let r = await post(b);
assert.equal(r.status, 201); assert.equal(r.body.qualificado, false);
let lead = (await listLeads()).find((l) => l.id === b.envioId);
assert.equal(lead.classificacao, "NÃO QUALIFICADO"); assert.ok(lead.criadaEm);
assert.equal((await listMessages()).length, 0, "não qualificado não vai ao painel");
console.log("A ok");

// B — qualificado + D rastreio
b = base({ faturamento: "De R$ 30 mil a R$ 50 mil.", perfil: "https://www.clinica.com.br", rastreio: { utm_source: "instagram", utm_medium: "paid", utm_campaign: "medicos-dez", utm_content: "ad40", utm_term: "branding", fbclid: "IwAR123", lixo: "x" } });
r = await post(b); assert.equal(r.status, 201); assert.equal(r.body.qualificado, true);
lead = (await listLeads()).find((l) => l.id === b.envioId);
assert.equal(lead.classificacao, "QUALIFICADO"); assert.equal(lead.painel, true);
assert.deepEqual(Object.keys(lead.rastreio), ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid"]);
assert.equal(lead.origem, "instagram");
const msg = (await listMessages()).find((m) => m.id === b.envioId);
assert.ok(msg && msg.lida === false && msg.classificacao === "QUALIFICADO" && /utm_campaign: medicos-dez/.test(msg.projeto));
console.log("B ok / D ok");

// Duplo clique / reenvio: mesmo id não duplica
r = await post(b); assert.equal(r.status, 200);
assert.equal((await listLeads()).filter((l) => l.id === b.envioId).length, 1);
assert.equal((await listMessages()).filter((m) => m.id === b.envioId).length, 1);
console.log("reenvio sem duplicar ok");

// Classificação no servidor: o navegador não decide
r = await post(base({ faturamento: "Até R$ 10 mil.", qualificado: true, classificacao: "QUALIFICADO" }));
assert.equal(r.body.qualificado, false);
r = await post(base({ faturamento: "Faturamento inventado" })); assert.equal(r.status, 422);
console.log("classificação no backend ok");

// C — falha no painel: erro, sem ok; nova tentativa conclui sem duplicar
b = base({ faturamento: "Acima de R$ 100 mil." });
falharPainel = true; r = await post(b); assert.equal(r.status, 503); assert.equal(r.body.ok, undefined);
assert.equal((await listMessages()).filter((m) => m.id === b.envioId).length, 0);
falharPainel = false; r = await post(b); assert.equal(r.status, 200); assert.equal(r.body.qualificado, true);
assert.equal((await listLeads()).filter((l) => l.id === b.envioId).length, 1);
assert.equal((await listMessages()).filter((m) => m.id === b.envioId).length, 1);
falharTudo = true; r = await post(base({ faturamento: "Acima de R$ 100 mil." })); assert.equal(r.status, 503); falharTudo = false;
console.log("C ok");

// Validação e segurança
r = await post(base({ faturamento: "Acima de R$ 100 mil.", nome: "Ana", email: "x@", estado: "XX", perfil: "não é perfil!", consentimento: false }));
assert.equal(r.status, 422); assert.deepEqual(r.body.campos.sort(), ["consentimento","email","estado","nome","perfil"]);
r = await post(base({ faturamento: "Acima de R$ 100 mil.", envioId: "abc" })); assert.deepEqual(r.body.campos, ["envioId"]);
const n0 = (await listLeads()).length; r = await post(base({ faturamento: "Acima de R$ 100 mil.", site_empresa: "spam" }));
assert.equal(r.status, 200); assert.equal((await listLeads()).length, n0, "honeypot não grava");
r = await post(base({ faturamento: "Acima de R$ 100 mil.", nome: "Ana <script>alert(1)</script> Souza" }));
assert.ok(!/[<>]/.test((await listLeads())[0].nome));
for (const p of ["dra.ana", "@dra_ana", "instagram.com/dra.ana", "https://www.instagram.com/dra.ana/", "clinica.com.br"]) { r = await post(base({ faturamento: "Até R$ 10 mil.", perfil: p })); assert.equal(r.status, 201, p); }
console.log("validação/sanitização/honeypot ok");

// Rate limit por IP
ip = 0; let last; const one = async () => { const req = { method: "POST", body: base({ faturamento: "Até R$ 10 mil." }), headers: { "x-forwarded-for": "9.9.9.9" } }; let o = {}; await api(req, { setHeader() {}, end(s) { o.body = JSON.parse(s); }, set statusCode(v) { o.status = v; } }); return o; };
for (let i = 0; i < 7; i++) last = await one(); assert.equal(last.status, 429);
console.log("limite de envios ok");
