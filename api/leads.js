// GET /api/leads — painel: todos os cadastros de campanha (qualificados e não), em JSON ou CSV (?formato=csv). Exige login.
import { send, isAuthed } from "./_lib/http.js";
import { listLeads } from "./_lib/store.js";

const COLS = [
  ["criadaEm", "Data"], ["classificacao", "Classificação"], ["nome", "Nome"], ["email", "E-mail"],
  ["cidade", "Cidade"], ["estado", "Estado"], ["perfil", "Instagram ou site"], ["faturamento", "Faturamento"],
  ["desafio", "Maior desafio"], ["origem", "Origem"], ["utm_source", "utm_source"], ["utm_medium", "utm_medium"],
  ["utm_campaign", "utm_campaign"], ["utm_content", "utm_content"], ["utm_term", "utm_term"], ["fbclid", "fbclid"],
  ["formulario", "Formulário"],
];
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // evita fórmula ao abrir no Excel
  return '"' + s.replace(/"/g, '""') + '"';
};

export default async function handler(req, res) {
  try {
    if (!isAuthed(req)) return send(res, 401, { erro: "Faça login no painel (/admin) para continuar." });
    if (req.method !== "GET") return send(res, 405, { erro: "Use GET." });
    const leads = await listLeads();
    const csv = new URL(req.url, "http://x").searchParams.get("formato") === "csv";
    if (!csv) return send(res, 200, { leads });
    const rows = leads.map((l) => COLS.map(([k]) => cell(k in (l.rastreio || {}) ? l.rastreio[k] : l[k])).join(";"));
    const body = "﻿" + [COLS.map(([, h]) => cell(h)).join(";"), ...rows].join("\r\n");
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="leads-medicos-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.setHeader("Cache-Control", "no-store");
    res.end(body);
  } catch (e) {
    return send(res, e.status || 500, { erro: e.message || "Erro ao listar os leads." });
  }
}
