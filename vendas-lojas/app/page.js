import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import Entrada from '@/components/Entrada';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const s = await getSessao();
  if (s?.papel === 'loja') redirect('/loja');
  if (s?.papel === 'admin') redirect('/admin');
  return <Entrada />;
}
