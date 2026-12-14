import { q, hojeLocal, mesValido } from '@/lib/db';
import { erro, rota, exigeAdmin } from '@/lib/api';
import { nomePagamento } from '@/lib/formato';

export const dynamic = 'force-dynamic';

const cel = (s) => {
  const t = String(s ?? '');
  return /[";\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
};

// Planilha (CSV para Excel em português: separador ;) com as vendas do mês
export const GET = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const sp = new URL(req.url).searchParams;
  const mes = mesValido(sp.get('mes')) ? sp.get('mes') : hojeLocal().slice(0, 7);
  const rows = await q(
    `SELECT v.dia, to_char(v.criada_em AT TIME ZONE 'America/Sao_Paulo', 'HH24:MI') AS hora,
            l.nome AS loja, coalesce(s.nome, '') AS vendedor, v.quantidade, v.valor_centavos, v.pagamento, v.obs
       FROM vendas v JOIN lojas l ON l.id = v.loja_id LEFT JOIN vendedores s ON s.id = v.vendedor_id
      WHERE to_char(v.dia, 'YYYY-MM') = $1 AND v.excluida_em IS NULL
      ORDER BY v.criada_em`,
    [mes]
  );
  const linhas = [['Data', 'Hora', 'Loja', 'Vendedor', 'Quantidade', 'Valor (R$)', 'Pagamento', 'Observação'].join(';')];
  for (const r of rows) {
    const [a, m, d] = r.dia.split('-');
    linhas.push(
      [
        `${d}/${m}/${a}`,
        r.hora,
        cel(r.loja),
        cel(r.vendedor),
        r.quantidade,
        (r.valor_centavos / 100).toFixed(2).replace('.', ','),
        nomePagamento(r.pagamento),
        cel(r.obs),
      ].join(';')
    );
  }
  return new Response('﻿' + linhas.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="vendas-${mes}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
});
