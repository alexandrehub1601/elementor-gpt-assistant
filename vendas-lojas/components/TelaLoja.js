'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, sair } from '@/lib/cliente';
import { PAGAMENTOS, reais, numero, dataBR, diaSemana, hora, nomePagamento } from '@/lib/formato';
import CampoValor from './CampoValor';

const CHAVE_VENDEDOR = 'vendas:ultimoVendedor';

export default function TelaLoja() {
  const [dados, setDados] = useState(null);
  const [dia, setDia] = useState('');
  const [erroCarga, setErroCarga] = useState('');

  const carregar = useCallback(async (d) => {
    try {
      const r = await api('/api/loja/dia' + (d ? `?dia=${d}` : ''));
      setDados(r);
      setErroCarga('');
    } catch (e) {
      setErroCarga(e.message);
    }
  }, []);

  useEffect(() => {
    carregar(dia);
  }, [dia, carregar]);

  // Atualiza sozinho a cada minuto (caso duas pessoas lancem ao mesmo tempo)
  useEffect(() => {
    const t = setInterval(() => carregar(dia), 60000);
    return () => clearInterval(t);
  }, [dia, carregar]);

  if (!dados) {
    return (
      <>
        <Topo nome="" />
        <main className="pagina estreita">
          {erroCarga ? <div className="aviso erro">{erroCarga}</div> : <p className="sec">Carregando…</p>}
        </main>
      </>
    );
  }

  const ehHoje = dados.dia === dados.hoje;
  const fechado = !!dados.fechamento;

  return (
    <>
      <Topo nome={dados.loja.nome} />
      <main className="pagina estreita grade">
        {ehHoje ? (
          fechado ? (
            <div className="cartao">
              <span className="selo fechado">✓ Dia fechado às {hora(dados.fechamento.fechado_em)}</span>
              <p className="sec peq" style={{ marginBottom: 0 }}>
                Para lançar mais vendas hoje, reabra o dia lá embaixo.
              </p>
            </div>
          ) : (
            <NovaVenda vendedores={dados.vendedores} aoSalvar={() => carregar(dia)} />
          )
        ) : (
          <div className="aviso">
            Você está vendo o dia {dataBR(dados.dia)}.{' '}
            <button className="btn claro pequeno" onClick={() => setDia('')}>
              Voltar para hoje
            </button>
          </div>
        )}

        <Resumo dados={dados} ehHoje={ehHoje} />

        <ListaVendas dados={dados} podeExcluir={ehHoje && !fechado} aoMudar={() => carregar(dia)} />

        {ehHoje && <FecharDia dados={dados} aoMudar={() => carregar(dia)} />}

        <div className="cartao">
          <label className="campo">
            Ver outro dia
            <input
              type="date"
              className="ctrl"
              max={dados.hoje}
              value={dia || dados.hoje}
              onChange={(e) => setDia(e.target.value === dados.hoje ? '' : e.target.value)}
            />
          </label>
        </div>
      </main>
    </>
  );
}

function Topo({ nome }) {
  return (
    <header className="topo">
      <div>
        <div className="marca">{nome || 'Vendas'}</div>
        <div className="sub">Registro de vendas</div>
      </div>
      <nav>
        <button className="link" onClick={sair}>
          Sair
        </button>
      </nav>
    </header>
  );
}

function NovaVenda({ vendedores, aoSalvar }) {
  const [vendedorId, setVendedorId] = useState(null);
  const [valor, setValor] = useState(0);
  const [qtd, setQtd] = useState(1);
  const [pagamento, setPagamento] = useState('');
  const [obs, setObs] = useState('');
  const [mostrarObs, setMostrarObs] = useState(false);
  const [msg, setMsg] = useState(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const ult = Number(localStorage.getItem(CHAVE_VENDEDOR));
    if (vendedores.some((v) => v.id === ult)) setVendedorId(ult);
    else if (vendedores.length === 1) setVendedorId(vendedores[0].id);
  }, [vendedores]);

  if (vendedores.length === 0) {
    return (
      <div className="cartao">
        <h2>Nova venda</h2>
        <div className="aviso">Ainda não há vendedores cadastrados nesta loja. Peça para a administração cadastrar.</div>
      </div>
    );
  }

  const falta = !vendedorId ? 'Escolha quem vendeu' : !valor ? 'Digite o valor' : !pagamento ? 'Escolha o pagamento' : '';

  async function salvar(e) {
    e.preventDefault();
    if (falta) return setMsg({ tipo: 'erro', texto: falta + '.' });
    setSalvando(true);
    setMsg(null);
    try {
      await api('/api/vendas', {
        method: 'POST',
        corpo: { vendedorId, valorCentavos: valor, quantidade: qtd, pagamento, obs },
      });
      localStorage.setItem(CHAVE_VENDEDOR, String(vendedorId));
      setMsg({ tipo: 'ok', texto: `Venda de ${reais(valor)} registrada!` });
      setValor(0);
      setQtd(1);
      setPagamento('');
      setObs('');
      setMostrarObs(false);
      aoSalvar();
    } catch (e) {
      setMsg({ tipo: 'erro', texto: e.message });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="cartao grade" style={{ gap: 18 }} onSubmit={salvar}>
      <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Nova venda</h2>

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="campo" style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 8 }}>
          Quem vendeu
        </legend>
        <div className="chips">
          {vendedores.map((v) => (
            <button type="button" key={v.id} className="chip" aria-pressed={vendedorId === v.id} onClick={() => setVendedorId(v.id)}>
              {v.nome}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="campo" htmlFor="valor">
        Valor total da venda
      </label>
      <div style={{ marginTop: -12 }}>
        <CampoValor id="valor" centavos={valor} onChange={setValor} />
      </div>

      <div className="campo">
        <span>Quantidade de peças</span>
        <div className="qtd">
          <button type="button" aria-label="Diminuir" onClick={() => setQtd((n) => Math.max(1, n - 1))}>
            −
          </button>
          <input
            className="ctrl num"
            inputMode="numeric"
            aria-label="Quantidade"
            value={qtd}
            onChange={(e) => setQtd(Math.max(1, parseInt(e.target.value.replace(/\D/g, '') || '1', 10)))}
          />
          <button type="button" aria-label="Aumentar" onClick={() => setQtd((n) => n + 1)}>
            +
          </button>
        </div>
      </div>

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 8 }}>Forma de pagamento</legend>
        <div className="chips">
          {PAGAMENTOS.map((p) => (
            <button type="button" key={p.id} className="chip" aria-pressed={pagamento === p.id} onClick={() => setPagamento(p.id)}>
              {p.nome}
            </button>
          ))}
        </div>
      </fieldset>

      {mostrarObs ? (
        <label className="campo">
          Observação (opcional)
          <input className="ctrl" maxLength={200} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: cliente pagou metade no Pix" />
        </label>
      ) : (
        <button type="button" className="btn claro pequeno" style={{ justifySelf: 'start' }} onClick={() => setMostrarObs(true)}>
          + Observação
        </button>
      )}

      <button className="btn grande" disabled={salvando}>
        {salvando ? 'Salvando…' : valor ? `Registrar venda de ${reais(valor)}` : 'Registrar venda'}
      </button>

      {msg && (
        <div className={'aviso ' + msg.tipo} role="status">
          {msg.texto}
        </div>
      )}
    </form>
  );
}

function Resumo({ dados, ehHoje }) {
  const t = dados.totais;
  return (
    <section className="cartao">
      <div className="cab">
        <h2>{ehHoje ? 'Vendas de hoje' : `Vendas de ${dataBR(dados.dia)}`}</h2>
        <span className="sec peq">{diaSemana(dados.dia)}</span>
      </div>
      <div className="num" style={{ fontSize: '2.3rem', fontWeight: 750, letterSpacing: '-0.02em' }}>
        {reais(t.total)}
      </div>
      <div className="sec">
        {numero(t.vendas)} {t.vendas === 1 ? 'venda' : 'vendas'} · {numero(t.itens)} {t.itens === 1 ? 'peça' : 'peças'}
      </div>

      {t.vendas > 0 && (
        <div className="grade g2" style={{ marginTop: 16, gap: 20 }}>
          <div>
            <h3 className="peq sec" style={{ marginBottom: 4 }}>Por vendedor</h3>
            <ul className="lista">
              {dados.porVendedor.map((v) => (
                <li key={v.nome}>
                  <div className="princ">
                    <div className="t">{v.nome}</div>
                    <div className="s">
                      {v.vendas} {v.vendas === 1 ? 'venda' : 'vendas'} · {v.itens} {v.itens === 1 ? 'peça' : 'peças'}
                    </div>
                  </div>
                  <div className="v num">{reais(v.total)}</div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="peq sec" style={{ marginBottom: 4 }}>Por pagamento</h3>
            <ul className="lista">
              {dados.porPagamento.map((p) => (
                <li key={p.id}>
                  <div className="princ">
                    <div className="t">{nomePagamento(p.id)}</div>
                    <div className="s">
                      {p.vendas} {p.vendas === 1 ? 'venda' : 'vendas'}
                    </div>
                  </div>
                  <div className="v num">{reais(p.total)}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

function ListaVendas({ dados, podeExcluir, aoMudar }) {
  const [erro, setErro] = useState('');
  async function excluir(v) {
    if (!confirm(`Excluir a venda de ${reais(v.valor_centavos)} (${v.vendedor}, ${hora(v.criada_em)})?`)) return;
    try {
      await api(`/api/vendas/${v.id}`, { method: 'DELETE' });
      aoMudar();
    } catch (e) {
      setErro(e.message);
    }
  }
  return (
    <section className="cartao">
      <h2>Vendas lançadas</h2>
      {erro && <div className="aviso erro">{erro}</div>}
      {dados.vendas.length === 0 ? (
        <p className="vazio">Nenhuma venda ainda.</p>
      ) : (
        <ul className="lista">
          {dados.vendas.map((v) => (
            <li key={v.id}>
              <div className="num sec peq" style={{ width: 44 }}>
                {hora(v.criada_em)}
              </div>
              <div className="princ">
                <div className="t">{v.vendedor}</div>
                <div className="s">
                  {v.quantidade} {v.quantidade === 1 ? 'peça' : 'peças'} · {nomePagamento(v.pagamento)}
                  {v.obs ? ` · ${v.obs}` : ''}
                </div>
              </div>
              <div className="v num">{reais(v.valor_centavos)}</div>
              {podeExcluir && (
                <button className="btn perigo pequeno" aria-label="Excluir venda" onClick={() => excluir(v)}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FecharDia({ dados, aoMudar }) {
  const [abrindo, setAbrindo] = useState(false);
  const [obs, setObs] = useState('');
  const [erro, setErro] = useState('');
  const fechado = dados.fechamento;

  async function acao(tipo) {
    setErro('');
    try {
      await api('/api/loja/fechar', { method: 'POST', corpo: { acao: tipo, obs } });
      setAbrindo(false);
      setObs('');
      aoMudar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <section className="cartao">
      <h2>Fechamento do dia</h2>
      {fechado ? (
        <>
          <p style={{ marginTop: 0 }}>
            <span className="selo fechado">✓ Fechado</span>{' '}
            <span className="sec">
              às {hora(fechado.fechado_em)} com {reais(fechado.total_centavos)} em {fechado.qtd_vendas} vendas.
            </span>
          </p>
          {fechado.obs && <p className="sec">Obs.: {fechado.obs}</p>}
          <button className="btn claro" onClick={() => confirm('Reabrir o dia para lançar ou corrigir vendas?') && acao('reabrir')}>
            Reabrir o dia
          </button>
        </>
      ) : abrindo ? (
        <div className="grade" style={{ gap: 12 }}>
          <p style={{ margin: 0 }}>
            Total do dia: <strong className="num">{reais(dados.totais.total)}</strong> em {dados.totais.vendas} vendas.
          </p>
          {dados.porPagamento.length > 0 && (
            <p className="sec peq" style={{ margin: 0 }}>
              {dados.porPagamento.map((p) => `${nomePagamento(p.id)}: ${reais(p.total)}`).join(' · ')}
            </p>
          )}
          <label className="campo">
            Observação (opcional)
            <input className="ctrl" maxLength={300} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: sobrou R$ 5 no caixa" />
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => acao('fechar')}>
              Confirmar fechamento
            </button>
            <button className="btn claro" onClick={() => setAbrindo(false)}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="sec peq" style={{ marginTop: 0 }}>
            Opcional. Ao fechar, o total fica registrado para a administração e não dá para lançar mais vendas hoje (a não ser que reabra).
          </p>
          <button className="btn claro" onClick={() => setAbrindo(true)}>
            Fechar o dia
          </button>
        </>
      )}
      {erro && <div className="aviso erro" style={{ marginTop: 10 }}>{erro}</div>}
    </section>
  );
}
