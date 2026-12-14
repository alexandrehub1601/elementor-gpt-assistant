import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import Equipe from '@/components/Equipe';

export const dynamic = 'force-dynamic';

export default async function PaginaEquipe() {
  const s = await getSessao();
  if (s?.papel !== 'admin') redirect('/');
  return <Equipe />;
}
