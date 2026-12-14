import { q, q1 } from '@/lib/db';
import { json, erro, rota, lerCorpo } from '@/lib/api';
import { criarSessao, conferePin, confereSenhaAdmin } from '@/lib/auth';

const MAX_FALHAS = 8;
const BLOQUEIO_MIN = 15;

export const POST = rota(async (req) => {
  const b = await lerCorpo(req);

  if (b.tipo === 'admin') {
    if (!process.env.ADMIN_PASSWORD) return erro('ADMIN_PASSWORD não configurada na Vercel.', 500);
    const t = await q1('SELECT falhas, bloqueado_ate FROM admin_tentativas WHERE id = 1');
    if (t?.bloqueado_ate && new Date(t.bloqueado_ate) > new Date())
      return erro(`Muitas tentativas. Espere ${BLOQUEIO_MIN} minutos.`, 429);
    if (!confereSenhaAdmin(b.senha || '')) {
      await q(
        `INSERT INTO admin_tentativas (id, falhas) VALUES (1, 1)
         ON CONFLICT (id) DO UPDATE SET
           falhas = CASE WHEN admin_tentativas.falhas + 1 >= $1 THEN 0 ELSE admin_tentativas.falhas + 1 END,
           bloqueado_ate = CASE WHEN admin_tentativas.falhas + 1 >= $1 THEN now() + ($2 || ' minutes')::interval ELSE NULL END`,
        [MAX_FALHAS, String(BLOQUEIO_MIN)]
      );
      return erro('Senha incorreta.', 401);
    }
    await q('UPDATE admin_tentativas SET falhas = 0, bloqueado_ate = NULL WHERE id = 1');
    await criarSessao({ papel: 'admin' });
    return json({ ok: true, destino: '/admin' });
  }

  const lojaId = Number(b.lojaId);
  const loja = await q1('SELECT id, nome, pin_hash, falhas, bloqueada_ate FROM lojas WHERE id = $1 AND ativa', [lojaId]);
  if (!loja) return erro('Loja não encontrada.', 404);
  if (!loja.pin_hash) return erro('Esta loja ainda não tem senha. Peça para o admin cadastrar.', 403);
  if (loja.bloqueada_ate && new Date(loja.bloqueada_ate) > new Date())
    return erro(`Muitas tentativas erradas. Espere ${BLOQUEIO_MIN} minutos.`, 429);

  if (!conferePin(String(b.pin || ''), loja.pin_hash)) {
    await q(
      `UPDATE lojas SET
         falhas = CASE WHEN falhas + 1 >= $2 THEN 0 ELSE falhas + 1 END,
         bloqueada_ate = CASE WHEN falhas + 1 >= $2 THEN now() + ($3 || ' minutes')::interval ELSE NULL END
       WHERE id = $1`,
      [loja.id, MAX_FALHAS, String(BLOQUEIO_MIN)]
    );
    return erro('Senha incorreta.', 401);
  }
  await q('UPDATE lojas SET falhas = 0, bloqueada_ate = NULL WHERE id = $1', [loja.id]);
  await criarSessao({ papel: 'loja', lojaId: loja.id });
  return json({ ok: true, destino: '/loja' });
});
