import { q, q1, hojeLocal } from '@/lib/db';
import { json, erro, rota, exigeLoja, lerCorpo } from '@/lib/api';
import { PAGAMENTOS } from '@/lib/formato';

export const POST = rota(async (req) => {
  const s = await exigeLoja();
  if (!s) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);

  const valor = Math.round(Number(b.valorCentavos));
  const qtd = Math.round(Number(b.quantidade || 1));
  const vendedorId = Number(b.vendedorId);
  const pagamento = PAGAMENTOS.some((p) => p.id === b.pagamento) ? b.pagamento : 'outro';
  const obs = String(b.obs || '').trim().slice(0, 200) || null;

  if (!Number.isFinite(valor) || valor <= 0) return erro('Informe o valor da venda.');
  if (valor > 100_000_000) return erro('Valor alto demais. Confira o número.');
  if (!Number.isFinite(qtd) || qtd < 1 || qtd > 10000) return erro('Quantidade inválida.');

  const vendedor = await q1('SELECT id FROM vendedores WHERE id = $1 AND loja_id = $2 AND ativo', [
    vendedorId,
    s.lojaId,
  ]);
  if (!vendedor) return erro('Escolha quem fez a venda.');

  const dia = hojeLocal();
  const fechado = await q1('SELECT 1 FROM fechamentos WHERE loja_id = $1 AND dia = $2', [s.lojaId, dia]);
  if (fechado) return erro('O dia de hoje já foi fechado. Reabra o dia para lançar mais vendas.', 409);

  const [venda] = await q(
    `INSERT INTO vendas (loja_id, vendedor_id, valor_centavos, quantidade, pagamento, obs, dia)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [s.lojaId, vendedorId, valor, qtd, pagamento, obs, dia]
  );
  return json({ ok: true, id: venda.id });
});
