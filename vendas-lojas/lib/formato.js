export const PAGAMENTOS = [
  { id: 'dinheiro', nome: 'Dinheiro' },
  { id: 'pix', nome: 'Pix' },
  { id: 'debito', nome: 'Débito' },
  { id: 'credito', nome: 'Crédito' },
  { id: 'outro', nome: 'Outro' },
];

export const nomePagamento = (id) => PAGAMENTOS.find((p) => p.id === id)?.nome || 'Outro';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCurto = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const reais = (centavos) => brl.format((Number(centavos) || 0) / 100);
export const reaisCurto = (centavos) => brlCurto.format((Number(centavos) || 0) / 100);
export const numero = (n) => new Intl.NumberFormat('pt-BR').format(Number(n) || 0);

export function dataBR(iso) {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

export function diaSemana(iso) {
  const d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { weekday: 'long' });
}

export function nomeMes(mes) {
  const d = new Date(mes + '-15T12:00:00');
  const s = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function hora(ts) {
  return new Date(ts).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });
}
