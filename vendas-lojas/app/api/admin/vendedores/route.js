import { q, q1 } from '@/lib/db';
import { json, erro, rota, exigeAdmin, lerCorpo } from '@/lib/api';

export const POST = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);
  const nome = String(b.nome || '').trim().slice(0, 60);
  const loja = await q1('SELECT id FROM lojas WHERE id = $1', [Number(b.lojaId)]);
  if (!loja) return erro('Escolha a loja.');
  if (!nome) return erro('Escreva o nome da pessoa.');
  const [v] = await q('INSERT INTO vendedores (loja_id, nome) VALUES ($1, $2) RETURNING id', [loja.id, nome]);
  return json({ ok: true, id: v.id });
});

export const PATCH = rota(async (req) => {
  if (!(await exigeAdmin())) return erro('Entre de novo.', 401);
  const b = await lerCorpo(req);
  const v = await q1('SELECT id FROM vendedores WHERE id = $1', [Number(b.id)]);
  if (!v) return erro('Pessoa não encontrada.', 404);
  if (b.nome !== undefined) {
    const nome = String(b.nome).trim().slice(0, 60);
    if (!nome) return erro('O nome não pode ficar vazio.');
    await q('UPDATE vendedores SET nome = $2 WHERE id = $1', [v.id, nome]);
  }
  if (b.lojaId !== undefined) {
    const loja = await q1('SELECT id FROM lojas WHERE id = $1', [Number(b.lojaId)]);
    if (!loja) return erro('Loja não encontrada.');
    await q('UPDATE vendedores SET loja_id = $2 WHERE id = $1', [v.id, loja.id]);
  }
  if (b.ativo !== undefined) await q('UPDATE vendedores SET ativo = $2 WHERE id = $1', [v.id, !!b.ativo]);
  return json({ ok: true });
});
