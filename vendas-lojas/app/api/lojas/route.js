import { q } from '@/lib/db';
import { json, rota } from '@/lib/api';

export const dynamic = 'force-dynamic';

// Lista pública (só nomes) para a tela de entrada
export const GET = rota(async () => {
  const lojas = await q(
    'SELECT id, nome, (pin_hash IS NOT NULL) AS tem_pin FROM lojas WHERE ativa ORDER BY ordem, id'
  );
  return json({ lojas });
});
