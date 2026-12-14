import { json, rota } from '@/lib/api';
import { encerrarSessao } from '@/lib/auth';

export const POST = rota(async () => {
  await encerrarSessao();
  return json({ ok: true });
});
