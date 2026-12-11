// POST /api/lead-medico — formulário de campanha para médicos (/medicos).
// Valida e classifica NO SERVIDOR, grava todo cadastro em "fale:leads" e, se for
// qualificado, também envia ao painel (fale:mensagens). Só responde ok depois de tudo gravado.
import crypto from "node:crypto";
import { send, readJson, clientIp, cors } from "./_lib/http.js";
import { saveLead, getLead, addMessage, getMessage, hit } from "./_lib/store.js";

export const FATURAMENTOS = [
  { v: "Ainda não tenho faturamento recorrente.", q: false },
  { v: "Até R$ 10 mil.", q: false },
  { v: "De R$ 10 mil a R$ 30 mil.", q: true },
  { v: "De R$ 30 mil a R$ 50 mil.", q: true },
  { v: "De R$ 50 mil a R$ 100 mil.", q: true },
  { v: "Acima de R$ 100 mil.", q: true },
];
export const DESAFIOS = [
  "Atrair mais pacientes.",
  "Ter uma agenda mais cheia.",
  "Fortalecer minha autoridade profissional.",
  "Construir uma marca de referência.",
  "Melhorar minha presença digital.",
  "Aumentar o faturamento do consultório.",
];
export const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const RASTREIO = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001F\u007F<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPerfil = (v) => /^@?[A-Za-z0-9._]{2,30}$/.test(v) || /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v);
const isId = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") return send(res, 405, { erro: "Use POST." });
  try {
    const b = await readJson(req, 16 * 1024);
    // Campo-isca: pessoas não veem. Robô recebe "ok" e nada é gravado.
    if (b.site_empresa) return send(res, 200, { ok: true, qualificado: false });

    const id = String(b.envioId || "").toLowerCase();
    const l = {
      nome: clean(b.nome, 120),
      email: clean(b.email, 160).toLowerCase(),
      cidade: clean(b.cidade, 80),
      estado: clean(b.estado, 2).toUpperCase(),
      perfil: clean(b.perfil, 200),
      faturamento: clean(b.faturamento, 80),
      desafio: clean(b.desafio, 80),
    };
    const erros = [];
    if (!isId(id)) erros.push("envioId");
    if (l.nome.length < 3 || !/\s/.test(l.nome)) erros.push("nome");
    if (!isEmail(l.email)) erros.push("email");
    if (l.cidade.length < 2) erros.push("cidade");
    if (!UFS.includes(l.estado)) erros.push("estado");
    if (!isPerfil(l.perfil)) erros.push("perfil");
    const fat = FATURAMENTOS.find((f) => f.v === l.faturamento);
    if (!fat) erros.push("faturamento");
    if (!DESAFIOS.includes(l.desafio)) erros.push("desafio");
    if (b.consentimento !== true) erros.push("consentimento");
    if (erros.length) return send(res, 422, { erro: "Confira os campos destacados.", campos: erros });

    const qualificado = fat.q; // a classificação vale a do servidor, nunca a do navegador
    const anterior = await getLead(id);
    if (anterior && anterior.email !== l.email) return send(res, 409, { erro: "Recarregue a página e envie de novo." });

    const ipHash = crypto.createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 16);
    if (!anterior && (await hit("lead:" + ipHash, 600)) > 6) return send(res, 429, { erro: "Muitos envios em pouco tempo. Tente de novo em alguns minutos." });

    const r = b.rastreio && typeof b.rastreio === "object" ? b.rastreio : {};
    const rastreio = {};
    for (const k of RASTREIO) { const v = clean(r[k], 300); if (v) rastreio[k] = v; }
    const pagina = clean(b.pagina, 300);
    const referencia = clean(b.referencia, 300);

    const lead = {
      id,
      criadaEm: anterior?.criadaEm || new Date().toISOString(),
      formulario: "medicos",
      classificacao: qualificado ? "QUALIFICADO" : "NÃO QUALIFICADO",
      ...l,
      rastreio,
      origem: rastreio.utm_source || (rastreio.fbclid ? "facebook/instagram (fbclid)" : "direto"),
      pagina, referencia,
      consentimento: { aceito: true, em: anterior?.consentimento?.em || new Date().toISOString() },
      ipHash,
      painel: anterior?.painel || false,
    };
    await saveLead(lead);

    if (qualificado && !(await getMessage(id))) {
      const utm = Object.entries(rastreio).map(([k, v]) => `${k}: ${v}`).join(" · ");
      await addMessage({
        id, criadaEm: lead.criadaEm, lida: false,
        nome: l.nome,
        contato: l.email,
        negocio: `Consultório médico · ${l.cidade}/${l.estado}`,
        momento: `Faturamento: ${l.faturamento}`,
        projeto: `Lead QUALIFICADO do formulário para médicos (/medicos).\nMaior desafio: ${l.desafio}\nFaturamento mensal: ${l.faturamento}\nOrigem: ${lead.origem}${utm ? "\n" + utm : ""}`,
        link: l.perfil,
        origem: "medicos",
        classificacao: lead.classificacao,
      });
    }
    if (qualificado && !lead.painel) { lead.painel = true; await saveLead(lead); }

    return send(res, anterior ? 200 : 201, { ok: true, qualificado });
  } catch (e) {
    return send(res, e.status && e.status < 500 ? e.status : 503, {
      erro: e.status && e.status < 500 ? e.message : "Não conseguimos registrar suas respostas agora. Tente de novo em instantes.",
    });
  }
}
