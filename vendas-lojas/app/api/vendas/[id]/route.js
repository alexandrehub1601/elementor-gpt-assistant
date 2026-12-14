import { q, q1, hojeLocal } from '@/lib/db';
import { json, erro, rota, lerCorpo } from '@/lib/api';
import { getSessao } from '@/lib/auth';

// Excluir venda: a loja só pode excluir vendas de hoje (dia aberto); o admin, qualquer uma.
export const DELETE = rota(async (req, { params }) => {
  const s = await getSessao();
  if (!s) return erro('Entre de novo.', 401);
  const { id } = await params;
  const v = await q1('SELECT id, loja_id, dia FROM vendas WHERE id = $1 AND excluida_em IS NULL', [Number(id)]);
  if (!v) return erro('Venda não encontrada.', 404);

  if (s.papel === 'loja') {
    if (v.loja_id !== s.lojaId) return erro('Venda de outra loja.', 403);
    if (v.dia !== hojeLocal()) return erro('Só dá para excluir vendas de hoje. Fale com o admin.', 403);
    const fechado = await q1('SELECT 1 FROM fechamentos WHERE loja_id = $1 AND dia = $2', [v.loja_id, v.dia]);
    if (fechado) return erro('O dia já foi fechado. Reabra o dia para corrigir.', 409);
  } else if (s.papel !== 'admin') {
    return erro('Sem permissão.', 403);
  }

  await q('UPDATE vendas SET excluida_em = now() WHERE id = $1', [v.id]);
  // Se o dia estava fechado (admin corrigindo), atualiza o fechamento
  await q(
    `UPDATE fechamentos f SET
       total_centavos = coalesce((SELECT sum(valor_centavos) FROM vendas WHERE loja_id = f.loja_id AND dia = f.dia AND excluida_em IS NULL), 0),
       qtd_vendas = (SELECT count(*) FROM vendas WHERE loja_id = f.loja_id AND dia = f.dia AND excluida_em IS NULL)
     WHERE loja_id = $1 AND dia = $2`,
    [v.loja_id, v.dia]
  );
  return json({ ok: true });
});
