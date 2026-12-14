import { q, hojeLocal, dataValida } from '@/lib/db';
import { json, erro, rota, exigeLoja, lerCorpo } from '@/lib/api';

export const POST = rota(async (req) => {
  const s = await exigeLoja();
  if (!s) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);
  const hoje = hojeLocal();
  const dia = dataValida(b.dia) && b.dia <= hoje ? b.dia : hoje;

  if (b.acao === 'reabrir') {
    if (dia !== hoje) return erro('Só o dia de hoje pode ser reaberto pela loja.', 403);
    await q('DELETE FROM fechamentos WHERE loja_id = $1 AND dia = $2', [s.lojaId, dia]);
    return json({ ok: true });
  }

  const obs = String(b.obs || '').trim().slice(0, 300) || null;
  await q(
    `INSERT INTO fechamentos (loja_id, dia, total_centavos, qtd_vendas, obs)
     SELECT $1, $2, coalesce(sum(valor_centavos), 0), count(*), $3
       FROM vendas WHERE loja_id = $1 AND dia = $2 AND excluida_em IS NULL
     ON CONFLICT (loja_id, dia) DO UPDATE SET
       fechado_em = now(), total_centavos = EXCLUDED.total_centavos,
       qtd_vendas = EXCLUDED.qtd_vendas, obs = EXCLUDED.obs`,
    [s.lojaId, dia, obs]
  );
  return json({ ok: true });
});
