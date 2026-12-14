import { hojeLocal, dataValida } from '@/lib/db';
import { json, erro, rota, exigeLoja } from '@/lib/api';
import { resumoDaLoja } from '@/lib/resumoDia';

export const dynamic = 'force-dynamic';

export const GET = rota(async (req) => {
  const s = await exigeLoja();
  if (!s) return erro('Entre de novo.', 401);
  const hoje = hojeLocal();
  let dia = new URL(req.url).searchParams.get('dia') || hoje;
  if (!dataValida(dia) || dia > hoje) dia = hoje;
  const r = await resumoDaLoja(s.lojaId, dia);
  if (!r.loja) return erro('Loja não encontrada.', 404);
  return json({ ...r, hoje });
});
