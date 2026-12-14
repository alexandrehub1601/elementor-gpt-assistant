'use client';
import { useMemo, useRef, useState } from 'react';
import { reais, reaisCurto, numero } from '@/lib/formato';

const CORES = ['var(--serie-1)', 'var(--serie-2)', 'var(--serie-3)', 'var(--serie-4)', 'var(--serie-5)'];

/** Cor fixa por loja (segue a loja, nunca a posição no ranking). */
export function corDaLoja(lojas, id) {
  const i = lojas.findIndex((l) => l.id === id);
  return i >= 0 && i < CORES.length ? CORES[i] : '#8f897f';
}

function escala(max) {
  if (max <= 0) return { topo: 100_00, passo: 25_00 };
  const bruto = max / 4;
  const exp = Math.pow(10, Math.floor(Math.log10(bruto)));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * exp).find((v) => v >= bruto);
  return { topo: Math.ceil(max / passo) * passo, passo };
}

/** Barras por dia do mês, empilhadas por loja. */
export function VendasPorDia({ porDia, lojas, lojasVisiveis, diasNoMes, mes, diaSelecionado, onDia }) {
  const [hover, setHover] = useState(null);
  const [tabela, setTabela] = useState(false);
  const caixa = useRef(null);

  const dias = useMemo(() => {
    const arr = Array.from({ length: diasNoMes }, (_, i) => ({ d: i + 1, porLoja: {}, total: 0, vendas: 0 }));
    for (const r of porDia) {
      const d = Number(r.dia.slice(8, 10));
      const o = arr[d - 1];
      if (!o) continue;
      o.porLoja[r.loja_id] = r.total;
      o.total += r.total;
      o.vendas += r.vendas;
    }
    return arr;
  }, [porDia, diasNoMes]);

  const W = 760, H = 250, ml = 52, mr = 8, mt = 22, mb = 26;
  const pw = W - ml - mr, ph = H - mt - mb;
  const { topo: max, passo: tickPasso } = escala(Math.max(...dias.map((d) => d.total)));
  const passo = pw / diasNoMes;
  const bw = Math.max(4, Math.min(22, passo * 0.68));
  const y = (v) => mt + ph - (v / max) * ph;
  const ticks = Array.from({ length: Math.round(max / tickPasso) + 1 }, (_, i) => i * tickPasso);
  const maior = dias.reduce((a, b) => (b.total > a.total ? b : a), dias[0]);
  const diaSel = diaSelecionado && diaSelecionado.startsWith(mes) ? Number(diaSelecionado.slice(8, 10)) : null;
  const multi = lojasVisiveis.length > 1;

  function topoArredondado(x, y0, w, h, r) {
    r = Math.min(r, h, w / 2);
    return `M${x},${y0 + h} V${y0 + r} Q${x},${y0} ${x + r},${y0} H${x + w - r} Q${x + w},${y0} ${x + w},${y0 + r} V${y0 + h} Z`;
  }

  const dh = hover ? dias[hover - 1] : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {multi ? (
          <div className="legenda">
            {lojasVisiveis.map((l) => (
              <span key={l.id}>
                <i className="ponto" style={{ background: corDaLoja(lojas, l.id) }} /> {l.nome}
              </span>
            ))}
          </div>
        ) : (
          <span />
        )}
        <button className="btn claro pequeno" onClick={() => setTabela((t) => !t)}>
          {tabela ? 'Ver gráfico' : 'Ver tabela'}
        </button>
      </div>

      {tabela ? (
        <div className="rolagem" style={{ maxHeight: 360 }}>
          <table className="tab">
            <thead>
              <tr>
                <th>Dia</th>
                {multi && lojasVisiveis.map((l) => <th key={l.id} className="dir">{l.nome}</th>)}
                <th className="dir">Total</th>
                <th className="dir">Vendas</th>
              </tr>
            </thead>
            <tbody>
              {dias.filter((d) => d.vendas > 0).map((d) => (
                <tr key={d.d}>
                  <td>{String(d.d).padStart(2, '0')}/{mes.slice(5)}</td>
                  {multi && lojasVisiveis.map((l) => <td key={l.id} className="dir num">{reais(d.porLoja[l.id] || 0)}</td>)}
                  <td className="dir num"><strong>{reais(d.total)}</strong></td>
                  <td className="dir num">{d.vendas}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!dias.some((d) => d.vendas) && <p className="vazio">Sem vendas neste mês.</p>}
        </div>
      ) : (
        <div className="graf" ref={caixa} onMouseLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vendas por dia do mês">
            {ticks.map((t, i) => (
              <g key={i}>
                <line x1={ml} x2={W - mr} y1={y(t)} y2={y(t)} stroke={i === 0 ? 'var(--linha-forte)' : 'var(--grade)'} strokeWidth="1" />
                <text x={ml - 8} y={y(t) + 4} textAnchor="end">{reaisCurto(t)}</text>
              </g>
            ))}
            {dias.map((d) => {
              const cx = ml + passo * (d.d - 0.5);
              const x = cx - bw / 2;
              let acc = 0;
              const segs = lojasVisiveis.map((l) => ({ id: l.id, v: d.porLoja[l.id] || 0 })).filter((s) => s.v > 0);
              const apagado = hover && hover !== d.d;
              return (
                <g key={d.d} opacity={apagado ? 0.45 : 1}>
                  {segs.map((s, i) => {
                    const y0 = y(acc + s.v);
                    const h = Math.max(1, y(acc) - y0 - (i > 0 ? 2 : 0));
                    acc += s.v;
                    const cor = corDaLoja(lojas, s.id);
                    return i === segs.length - 1 ? (
                      <path key={s.id} d={topoArredondado(x, y0, bw, h, 4)} fill={cor} />
                    ) : (
                      <rect key={s.id} x={x} y={y0} width={bw} height={h} fill={cor} />
                    );
                  })}
                  {(d.d === 1 || d.d % 5 === 0 || d.d === diaSel) && (
                    <text x={cx} y={H - 8} textAnchor="middle" style={d.d === diaSel ? { fill: 'var(--tinta)', fontWeight: 700 } : null}>
                      {d.d}
                    </text>
                  )}
                  {d === maior && d.total > 0 && !hover && (
                    <text x={cx} y={y(d.total) - 6} textAnchor={d.d > diasNoMes - 3 ? 'end' : 'middle'} style={{ fill: 'var(--tinta)', fontWeight: 650 }}>
                      {reaisCurto(d.total)}
                    </text>
                  )}
                  <rect
                    x={ml + passo * (d.d - 1)}
                    y={mt}
                    width={passo}
                    height={ph + mb}
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHover(d.d)}
                    onClick={() => onDia?.(`${mes}-${String(d.d).padStart(2, '0')}`)}
                  />
                </g>
              );
            })}
          </svg>
          {dh && (
            <div className="dica" style={{ left: `${((ml + passo * (dh.d - 0.5)) / W) * 100}%`, top: `${(Math.max(y(dh.total), mt + 30) / H) * 100}%` }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                Dia {dh.d} · {dh.vendas} {dh.vendas === 1 ? 'venda' : 'vendas'}
              </div>
              {multi &&
                lojasVisiveis.map((l) => (
                  <div className="l" key={l.id}>
                    <span><i className="ponto" style={{ background: corDaLoja(lojas, l.id) }} />{l.nome}</span>
                    <span className="num">{reais(dh.porLoja[l.id] || 0)}</span>
                  </div>
                ))}
              <div className="l" style={{ marginTop: 4, fontWeight: 700 }}>
                <span>Total</span>
                <span className="num">{reais(dh.total)}</span>
              </div>
              {onDia && <div style={{ opacity: 0.7, marginTop: 4, fontSize: '0.75rem' }}>Clique para ver o dia</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Barras horizontais com rótulo e valor (rankings). */
export function BarrasH({ itens, vazio = 'Sem vendas no período.' }) {
  if (!itens.length) return <p className="vazio">{vazio}</p>;
  const max = Math.max(...itens.map((i) => i.valor), 1);
  return (
    <div className="barras-h">
      {itens.map((i) => (
        <div className="barra-h" key={i.chave} title={`${i.nome}: ${reais(i.valor)}${i.detalhe ? ' · ' + i.detalhe : ''}`}>
          <div className="nome">
            {i.nome}
            {i.sub && <small>{i.sub}</small>}
          </div>
          <div className="trilho">
            <div className="enche" style={{ width: `${(i.valor / max) * 100}%`, background: i.cor || 'var(--serie-1)' }} />
          </div>
          <div className="v num">
            {reais(i.valor)}
            {i.detalhe && <div className="sec peq" style={{ fontWeight: 400 }}>{i.detalhe}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Kpi({ rotulo, valor, detalhe }) {
  return (
    <div className="kpi">
      <div className="rot">{rotulo}</div>
      <div className="val num">{valor}</div>
      {detalhe && <div className="det">{detalhe}</div>}
    </div>
  );
}

export const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`;
