import { q, q1 } from './db';

/** Tudo o que a tela da loja precisa para um dia. */
export async function resumoDaLoja(lojaId, dia) {
  const [loja, vendedores, vendas, fechamento] = await Promise.all([
    q1('SELECT id, nome FROM lojas WHERE id = $1', [lojaId]),
    q('SELECT id, nome FROM vendedores WHERE loja_id = $1 AND ativo ORDER BY nome', [lojaId]),
    q(
      `SELECT v.id, v.valor_centavos, v.quantidade, v.pagamento, v.obs, v.criada_em,
              v.vendedor_id, coalesce(s.nome, '—') AS vendedor
         FROM vendas v LEFT JOIN vendedores s ON s.id = v.vendedor_id
        WHERE v.loja_id = $1 AND v.dia = $2 AND v.excluida_em IS NULL
        ORDER BY v.criada_em DESC`,
      [lojaId, dia]
    ),
    q1('SELECT fechado_em, total_centavos, qtd_vendas, obs FROM fechamentos WHERE loja_id = $1 AND dia = $2', [
      lojaId,
      dia,
    ]),
  ]);

  const total = vendas.reduce((s, v) => s + v.valor_centavos, 0);
  const itens = vendas.reduce((s, v) => s + v.quantidade, 0);
  const porVendedor = {};
  const porPagamento = {};
  for (const v of vendas) {
    const k = v.vendedor;
    porVendedor[k] ??= { nome: k, total: 0, vendas: 0, itens: 0 };
    porVendedor[k].total += v.valor_centavos;
    porVendedor[k].vendas += 1;
    porVendedor[k].itens += v.quantidade;
    porPagamento[v.pagamento] ??= { id: v.pagamento, total: 0, vendas: 0 };
    porPagamento[v.pagamento].total += v.valor_centavos;
    porPagamento[v.pagamento].vendas += 1;
  }

  return {
    loja,
    dia,
    vendedores,
    vendas,
    fechamento,
    totais: { total, vendas: vendas.length, itens },
    porVendedor: Object.values(porVendedor).sort((a, b) => b.total - a.total),
    porPagamento: Object.values(porPagamento).sort((a, b) => b.total - a.total),
  };
}
