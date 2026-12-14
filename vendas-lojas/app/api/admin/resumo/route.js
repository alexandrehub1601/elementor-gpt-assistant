import { q, hojeLocal, dataValida, mesValido } from '@/lib/db';
import { json, erro, rota, exigeAdmin } from '@/lib/api';

export const dynamic = 'force-dynamic';

function limitesMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  const ini = `${mes}-01`;
  const fimD = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const fim = `${mes}-${String(fimD).padStart(2, '0')}`;
  const ant = new Date(Date.UTC(a, m - 2, 1));
  const mesAnt = `${ant.getUTCFullYear()}-${String(ant.getUTCMonth() + 1).padStart(2, '0')}`;
  return { ini, fim, diasNoMes: fimD, mesAnt };
}

export const GET = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const sp = new URL(req.url).searchParams;
  const hoje = hojeLocal();
  const mes = mesValido(sp.get('mes')) ? sp.get('mes') : hoje.slice(0, 7);
  const dia = dataValida(sp.get('dia')) ? sp.get('dia') : hoje;
  const lojaParam = sp.get('loja');
  const loja = lojaParam && /^\d+$/.test(lojaParam) ? Number(lojaParam) : null;

  const { ini, fim, diasNoMes, mesAnt } = limitesMes(mes);
  // Comparação justa: mês anterior até o mesmo dia do mês (se for o mês corrente)
  const ateDia = mes === hoje.slice(0, 7) ? Number(hoje.slice(8, 10)) : diasNoMes;
  const antLim = limitesMes(mesAnt);
  const antFimDia = Math.min(ateDia, antLim.diasNoMes);
  const antFim = `${mesAnt}-${String(antFimDia).padStart(2, '0')}`;

  const F = 'excluida_em IS NULL AND ($3::int IS NULL OR v.loja_id = $3)';
  const pMes = [ini, fim, loja];
  const pDia = [dia, dia, loja];

  const [lojas, porDia, porLoja, porVendedor, porPagamento, anterior,
    diaLoja, diaVendedor, diaPagamento, fechamentos, vendasDia] = await Promise.all([
    q('SELECT id, nome, ativa FROM lojas ORDER BY ordem, id'),
    q(`SELECT dia, loja_id, sum(valor_centavos) AS total, count(*)::int AS vendas, sum(quantidade)::int AS itens
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1, 2 ORDER BY 1`, pMes),
    q(`SELECT loja_id, sum(valor_centavos) AS total, count(*)::int AS vendas, sum(quantidade)::int AS itens
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1`, pMes),
    q(`SELECT s.id, s.nome, v.loja_id, sum(valor_centavos) AS total, count(*)::int AS vendas, sum(quantidade)::int AS itens
         FROM vendas v JOIN vendedores s ON s.id = v.vendedor_id
        WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1, 2, 3 ORDER BY total DESC`, pMes),
    q(`SELECT pagamento AS id, sum(valor_centavos) AS total, count(*)::int AS vendas
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1 ORDER BY total DESC`, pMes),
    q(`SELECT coalesce(sum(valor_centavos), 0) AS total, count(*)::int AS vendas
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F}`, [antLim.ini, antFim, loja]),
    q(`SELECT loja_id, sum(valor_centavos) AS total, count(*)::int AS vendas, sum(quantidade)::int AS itens
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1`, pDia),
    q(`SELECT s.id, s.nome, v.loja_id, sum(valor_centavos) AS total, count(*)::int AS vendas, sum(quantidade)::int AS itens
         FROM vendas v JOIN vendedores s ON s.id = v.vendedor_id
        WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1, 2, 3 ORDER BY total DESC`, pDia),
    q(`SELECT pagamento AS id, sum(valor_centavos) AS total, count(*)::int AS vendas
         FROM vendas v WHERE dia BETWEEN $1 AND $2 AND ${F} GROUP BY 1 ORDER BY total DESC`, pDia),
    q('SELECT loja_id, fechado_em, total_centavos, qtd_vendas, obs FROM fechamentos WHERE dia = $1', [dia]),
    q(`SELECT v.id, v.loja_id, v.valor_centavos, v.quantidade, v.pagamento, v.obs, v.criada_em,
              coalesce(s.nome, '—') AS vendedor
         FROM vendas v LEFT JOIN vendedores s ON s.id = v.vendedor_id
        WHERE dia BETWEEN $1 AND $2 AND ${F} ORDER BY v.criada_em DESC LIMIT 300`, pDia),
  ]);

  const soma = (arr, k) => arr.reduce((s, r) => s + (r[k] || 0), 0);
  return json({
    hoje,
    mes,
    dia,
    loja,
    diasNoMes,
    lojas,
    mesDados: {
      porDia,
      porLoja,
      porVendedor,
      porPagamento,
      totais: { total: soma(porLoja, 'total'), vendas: soma(porLoja, 'vendas'), itens: soma(porLoja, 'itens') },
      anterior: { mes: mesAnt, ateDia: antFimDia, ...anterior[0] },
    },
    diaDados: {
      porLoja: diaLoja,
      porVendedor: diaVendedor,
      porPagamento: diaPagamento,
      fechamentos,
      vendas: vendasDia,
      totais: { total: soma(diaLoja, 'total'), vendas: soma(diaLoja, 'vendas'), itens: soma(diaLoja, 'itens') },
    },
  });
});
