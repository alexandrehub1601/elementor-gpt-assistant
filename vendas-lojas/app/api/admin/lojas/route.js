import { q, q1 } from '@/lib/db';
import { json, erro, rota, exigeAdmin, lerCorpo } from '@/lib/api';
import { hashPin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const GET = rota(async () => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const lojas = await q(
    'SELECT id, nome, ativa, ordem, (pin_hash IS NOT NULL) AS tem_pin FROM lojas ORDER BY ordem, id'
  );
  const vendedores = await q('SELECT id, loja_id, nome, ativo FROM vendedores ORDER BY nome');
  return json({ lojas, vendedores });
});

// Criar loja
export const POST = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);
  const nome = String(b.nome || '').trim().slice(0, 60);
  if (!nome) return erro('Dê um nome para a loja.');
  const [l] = await q(
    'INSERT INTO lojas (nome, ordem) VALUES ($1, (SELECT coalesce(max(ordem), 0) + 1 FROM lojas)) RETURNING id',
    [nome]
  );
  return json({ ok: true, id: l.id });
});

// Editar loja: nome, senha (pin), ativa
export const PATCH = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);
  const loja = await q1('SELECT id FROM lojas WHERE id = $1', [Number(b.id)]);
  if (!loja) return erro('Loja não encontrada.', 404);

  if (b.nome !== undefined) {
    const nome = String(b.nome).trim().slice(0, 60);
    if (!nome) return erro('O nome não pode ficar vazio.');
    await q('UPDATE lojas SET nome = $2 WHERE id = $1', [loja.id, nome]);
  }
  if (b.pin !== undefined) {
    const pin = String(b.pin).trim();
    if (!/^\d{4,8}$/.test(pin)) return erro('A senha da loja deve ter de 4 a 8 números.');
    await q('UPDATE lojas SET pin_hash = $2, falhas = 0, bloqueada_ate = NULL WHERE id = $1', [loja.id, hashPin(pin)]);
  }
  if (b.ativa !== undefined) {
    await q('UPDATE lojas SET ativa = $2 WHERE id = $1', [loja.id, !!b.ativa]);
  }
  return json({ ok: true });
});
