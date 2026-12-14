import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import TelaLoja from '@/components/TelaLoja';

export const dynamic = 'force-dynamic';

export default async function PaginaLoja() {
  const s = await getSessao();
  if (s?.papel !== 'loja') redirect('/');
  return <TelaLoja />;
}
