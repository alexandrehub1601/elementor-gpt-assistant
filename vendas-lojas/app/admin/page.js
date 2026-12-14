import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import Painel from '@/components/Painel';

export const dynamic = 'force-dynamic';

export default async function PaginaAdmin() {
  const s = await getSessao();
  if (s?.papel !== 'admin') redirect('/');
  return <Painel />;
}
