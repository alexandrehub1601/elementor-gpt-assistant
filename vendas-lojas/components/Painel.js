'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/cliente';
import { reais, numero, dataBR, diaSemana, nomeMes, hora, nomePagamento } from '@/lib/formato';
import { VendasPorDia, BarrasH, Kpi, corDaLoja, plural } from './Graficos';
import TopoAdmin from './TopoAdmin';

export default function Painel() {
  const [mes, setMes] = useState('');
  const [dia, setDia] = useState('');
  const [loja, setLoja] = useState('');
  const [d, setD] = useState(null);
  const [erro, setErro] = useState('');
  const refDia = useRef(null);

  const carregar = useCallback(async () => {
    try {
      const p = new URLSearchParams();
      if (mes) p.set('mes', mes);
      if (dia) p.set('dia', dia);
      if (loja) p.set('loja', loja);
      setD(await api('/api/admin/resumo?' + p));
      setErro('');
    } catch (e) {
      setErro(e.message);
    }
  }, [mes, dia, loja]);

  useEffect(() => {
    carregar();
    const t = setInterval(carregar, 60000);
    return () => clearInterval(t);
  }, [carregar]);

  if (!d) {
    return (
      <>
        <TopoAdmin ativo="painel" />
        <main className="pagina">{erro ? <div className="aviso erro">{erro}</div> : <p className="sec">Carregando…</p>}</main>
      </>
    );
  }

  const nomeLoja = (id) => d.lojas.find((l) => l.id === id)?.nome || '—';
  const lojasVisiveis = d.loja ? d.lojas.filter((l) => l.id === d.loja) : d.lojas.filter((l) => l.ativa);
  const M = d.mesDados;
  const D = d.diaDados;
  const ticket = M.totais.vendas ? M.totais.total / M.totais.vendas : 0;
  const ant = M.anterior;
  const delta = ant.total > 0 ? (M.totais.total - ant.total) / ant.total : null;
  const ehMesAtual = d.mes === d.hoje.slice(0, 7);

  function escolherDia(novo) {
    setDia(novo);
    setTimeout(() => refDia.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  return (
    <>
      <TopoAdmin ativo="painel" />
      <main className="pagina">
        <div className="filtros">
          <label className="campo">
            Mês
            <input type="month" className="ctrl" value={d.mes} max={d.hoje.slice(0, 7)} onChange={(e) => e.target.value && setMes(e.target.value)} />
          </label>
          <label className="campo">
            Loja
            <select className="ctrl" value={loja} onChange={(e) => setLoja(e.target.value)}>
              <option value="">Todas as lojas</option>
              {d.lojas.map((l) => (
                <option key={l.id} value={l.id}>{l.nome}</option>
              ))}
            </select>
          </label>
          <a className="btn claro pequeno" style={{ minHeight: 42, textDecoration: 'none' }} href={`/api/admin/exportar?mes=${d.mes}`}>
            Baixar planilha do mês
          </a>
        </div>
        {erro && <div className="aviso erro" style={{ marginBottom: 12 }}>{erro}</div>}

        <h1 style={{ marginBottom: 12 }}>
          {nomeMes(d.mes)}
          {d.loja ? <span className="sec" style={{ fontWeight: 500 }}> · {nomeLoja(d.loja)}</span> : null}
        </h1>

        <div className="kpis" style={{ marginBottom: 16 }}>
          <Kpi
            rotulo="Vendido no mês"
            valor={reais(M.totais.total)}
            detalhe={
              delta === null ? (
                'Sem dados do mês anterior'
              ) : (
                <>
                  <span className={'delta ' + (delta >= 0 ? 'sobe' : 'desce')}>
                    {delta >= 0 ? '▲' : '▼'} {Math.abs(delta * 100).toFixed(0)}%
                  </span>{' '}
                  vs. {nomeMes(ant.mes).split(' ')[0].toLowerCase()}
                  {ehMesAtual ? ` (até dia ${ant.ateDia})` : ''}
                </>
              )
            }
          />
          <Kpi rotulo="Vendas" valor={numero(M.totais.vendas)} detalhe={plural(M.totais.itens, 'peça', 'peças')} />
          <Kpi rotulo="Ticket médio" valor={reais(ticket)} detalhe="valor médio por venda" />
          {ehMesAtual && (
            <Kpi rotulo="Hoje" valor={reais(d.dia === d.hoje ? D.totais.total : sumHoje(M.porDia, d.hoje))} detalhe={dataBR(d.hoje)} />
          )}
        </div>

        <section className="cartao" style={{ marginBottom: 16 }}>
          <div className="cab">
            <h2>Vendas por dia</h2>
            <span className="sec peq">Clique num dia para ver os detalhes</span>
          </div>
          <VendasPorDia
            porDia={M.porDia}
            lojas={d.lojas}
            lojasVisiveis={lojasVisiveis}
            diasNoMes={d.diasNoMes}
            mes={d.mes}
            diaSelecionado={d.dia}
            onDia={escolherDia}
          />
        </section>

        <div className="grade g2" style={{ marginBottom: 16 }}>
          {!d.loja && (
            <section className="cartao">
              <h2>Por loja no mês</h2>
              <BarrasH
                itens={d.lojas
                  .map((l) => {
                    const r = M.porLoja.find((x) => x.loja_id === l.id);
                    return r && { chave: l.id, nome: l.nome, valor: r.total, cor: corDaLoja(d.lojas, l.id), detalhe: plural(r.vendas, 'venda', 'vendas') };
                  })
                  .filter(Boolean)}
              />
            </section>
          )}
          <section className="cartao">
            <h2>Quem mais vendeu no mês</h2>
            <BarrasH
              itens={M.porVendedor.slice(0, 10).map((v, i) => ({
                chave: v.id + '-' + v.loja_id,
                nome: `${i + 1}º ${v.nome}`,
                sub: d.loja ? null : nomeLoja(v.loja_id),
                valor: v.total,
                cor: corDaLoja(d.lojas, v.loja_id),
                detalhe: plural(v.vendas, 'venda', 'vendas'),
              }))}
            />
          </section>
          <section className="cartao">
            <h2>Formas de pagamento no mês</h2>
            <BarrasH
              itens={M.porPagamento.map((p) => ({
                chave: p.id,
                nome: nomePagamento(p.id),
                valor: p.total,
                cor: 'var(--marca-2)',
                detalhe: plural(p.vendas, 'venda', 'vendas'),
              }))}
            />
          </section>
        </div>

        <div ref={refDia} style={{ scrollMarginTop: 80 }}>
          <div className="filtros" style={{ alignItems: 'center' }}>
            <h1 style={{ marginRight: 8 }}>
              {d.dia === d.hoje ? 'Hoje' : dataBR(d.dia)}{' '}
              <span className="sec" style={{ fontWeight: 500, fontSize: '1rem' }}>{diaSemana(d.dia)}</span>
            </h1>
            <input type="date" className="ctrl" value={d.dia} max={d.hoje} onChange={(e) => e.target.value && setDia(e.target.value)} />
            {d.dia !== d.hoje && (
              <button className="btn claro pequeno" style={{ minHeight: 42 }} onClick={() => setDia('')}>
                Voltar para hoje
              </button>
            )}
          </div>
          <DiaDetalhe d={d} lojasVisiveis={lojasVisiveis} nomeLoja={nomeLoja} aoMudar={carregar} />
        </div>
      </main>
    </>
  );
}

function sumHoje(porDia, hoje) {
  return porDia.filter((r) => r.dia === hoje).reduce((s, r) => s + r.total, 0);
}

function DiaDetalhe({ d, lojasVisiveis, nomeLoja, aoMudar }) {
  const D = d.diaDados;
  const [erro, setErro] = useState('');

  async function excluir(v) {
    if (!confirm(`Excluir a venda de ${reais(v.valor_centavos)} (${v.vendedor}, ${nomeLoja(v.loja_id)}, ${hora(v.criada_em)})?`)) return;
    try {
      await api(`/api/vendas/${v.id}`, { method: 'DELETE' });
      aoMudar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="grade" style={{ gap: 16 }}>
      <div className="kpis">
        {lojasVisiveis.map((l) => {
          const r = D.porLoja.find((x) => x.loja_id === l.id);
          const f = D.fechamentos.find((x) => x.loja_id === l.id);
          return (
            <div className="kpi" key={l.id}>
              <div className="rot" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <i className="ponto" style={{ background: corDaLoja(d.lojas, l.id) }} /> {l.nome}
              </div>
              <div className="val num">{reais(r?.total || 0)}</div>
              <div className="det">
                {plural(r?.vendas || 0, 'venda', 'vendas')} ·{' '}
                {f ? (
                  <span className="selo fechado" title={f.obs || ''}>✓ fechado {hora(f.fechado_em)}</span>
                ) : (
                  <span className="selo aberto">aberto</span>
                )}
              </div>
              {f?.obs && <div className="det">Obs.: {f.obs}</div>}
            </div>
          );
        })}
        {lojasVisiveis.length > 1 && <Kpi rotulo="Total do dia" valor={reais(D.totais.total)} detalhe={plural(D.totais.vendas, 'venda', 'vendas')} />}
      </div>

      <div className="grade g2">
        <section className="cartao">
          <h2>Quem vendeu no dia</h2>
          <BarrasH
            vazio="Sem vendas neste dia."
            itens={D.porVendedor.map((v) => ({
              chave: v.id + '-' + v.loja_id,
              nome: v.nome,
              sub: d.loja ? null : nomeLoja(v.loja_id),
              valor: v.total,
              cor: corDaLoja(d.lojas, v.loja_id),
              detalhe: plural(v.vendas, 'venda', 'vendas'),
            }))}
          />
        </section>
        <section className="cartao">
          <h2>Pagamentos no dia</h2>
          <BarrasH
            vazio="Sem vendas neste dia."
            itens={D.porPagamento.map((p) => ({ chave: p.id, nome: nomePagamento(p.id), valor: p.total, cor: 'var(--marca-2)', detalhe: plural(p.vendas, 'venda', 'vendas') }))}
          />
        </section>
      </div>

      <section className="cartao">
        <h2>Vendas do dia</h2>
        {erro && <div className="aviso erro">{erro}</div>}
        {D.vendas.length === 0 ? (
          <p className="vazio">Nenhuma venda neste dia.</p>
        ) : (
          <div className="rolagem">
            <table className="tab">
              <thead>
                <tr>
                  <th>Hora</th>
                  {!d.loja && <th>Loja</th>}
                  <th>Vendedor</th>
                  <th className="dir">Peças</th>
                  <th>Pagamento</th>
                  <th className="dir">Valor</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {D.vendas.map((v) => (
                  <tr key={v.id}>
                    <td className="num">{hora(v.criada_em)}</td>
                    {!d.loja && <td>{nomeLoja(v.loja_id)}</td>}
                    <td>
                      {v.vendedor}
                      {v.obs && <div className="sec peq">{v.obs}</div>}
                    </td>
                    <td className="dir num">{v.quantidade}</td>
                    <td>{nomePagamento(v.pagamento)}</td>
                    <td className="dir num"><strong>{reais(v.valor_centavos)}</strong></td>
                    <td className="dir">
                      <button className="btn perigo pequeno" aria-label="Excluir venda" onClick={() => excluir(v)}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
