'use client';

// Campo de dinheiro "estilo maquininha": digita só números e ele preenche os centavos.
export default function CampoValor({ centavos, onChange, id }) {
  const texto = centavos
    ? (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '';
  return (
    <div style={{ position: 'relative' }}>
      <span
        aria-hidden
        style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--tinta-2)', fontWeight: 650, fontSize: '1.2rem' }}
      >
        R$
      </span>
      <input
        id={id}
        className="ctrl valor-grande num"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0,00"
        value={texto}
        onChange={(e) => {
          const dig = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
          onChange(dig ? parseInt(dig, 10) : 0);
        }}
        style={{ paddingLeft: 52 }}
      />
    </div>
  );
}
