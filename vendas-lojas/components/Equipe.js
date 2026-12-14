'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/cliente';
import TopoAdmin from './TopoAdmin';

export default function Equipe() {
  const [d, setD] = useState(null);
  const [msg, setMsg] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setD(await api('/api/admin/lojas'));
    } catch (e) {
      setMsg({ tipo: 'erro', texto: e.message });
    }
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function enviar(url, method, corpo, ok) {
    setMsg(null);
    try {
      await api(url, { method, corpo });
      if (ok) setMsg({ tipo: 'ok', texto: ok });
      await carregar();
      return true;
    } catch (e) {
      setMsg({ tipo: 'erro', texto: e.message });
      return false;
    }
  }

  return (
    <>
      <TopoAdmin ativo="equipe" />
      <main className="pagina grade" style={{ maxWidth: 900 }}>
        <h1>Lojas e equipe</h1>
        <p className="sec" style={{ margin: 0 }}>
          Cada loja entra com a sua senha (de 4 a 8 números). Os vendedores cadastrados aparecem para escolher na hora de lançar a venda.
        </p>
        {msg && <div className={'aviso ' + msg.tipo} role="status">{msg.texto}</div>}
        {!d && !msg && <p className="sec">Carregando…</p>}
        {d?.lojas.map((l) => (
          <CartaoLoja key={l.id} loja={l} vendedores={d.vendedores.filter((v) => v.loja_id === l.id)} lojas={d.lojas} enviar={enviar} />
        ))}
        {d && <NovaLoja enviar={enviar} />}
      </main>
    </>
  );
}

function CartaoLoja({ loja, vendedores, lojas, enviar }) {
  const [nome, setNome] = useState(loja.nome);
  const [pin, setPin] = useState('');
  const [novo, setNovo] = useState('');
  const ativos = vendedores.filter((v) => v.ativo);
  const inativos = vendedores.filter((v) => !v.ativo);

  return (
    <section className="cartao grade" style={{ gap: 16, opacity: loja.ativa ? 1 : 0.7 }}>
      <div className="cab" style={{ marginBottom: 0 }}>
        <h2>{loja.nome}</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {loja.tem_pin ? <span className="selo fechado">✓ tem senha</span> : <span className="selo aberto" style={{ background: 'var(--aviso-suave)' }}>sem senha</span>}
          {!loja.ativa && <span className="selo aberto">desativada</span>}
        </div>
      </div>

      <div className="grade g2" style={{ gap: 12 }}>
        <form
          className="grade"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            enviar('/api/admin/lojas', 'PATCH', { id: loja.id, nome }, 'Nome salvo.');
          }}
        >
          <label className="campo">
            Nome da loja
            <input className="ctrl" value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} />
          </label>
          <button className="btn claro pequeno" style={{ justifySelf: 'start' }} disabled={nome.trim() === loja.nome}>Salvar nome</button>
        </form>
        <form
          className="grade"
          style={{ gap: 8 }}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await enviar('/api/admin/lojas', 'PATCH', { id: loja.id, pin }, `Senha da ${loja.nome} definida: ${pin}. Anote e passe para a loja.`)) setPin('');
          }}
        >
          <label className="campo">
            {loja.tem_pin ? 'Trocar a senha da loja' : 'Criar senha da loja'}
            <input className="ctrl num" inputMode="numeric" placeholder="ex.: 4821" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))} />
          </label>
          <button className="btn claro pequeno" style={{ justifySelf: 'start' }} disabled={pin.length < 4}>Salvar senha</button>
        </form>
      </div>

      <div>
        <h3 className="peq sec" style={{ marginBottom: 6 }}>Vendedores</h3>
        {ativos.length === 0 && <p className="sec peq">Ninguém cadastrado ainda.</p>}
        <ul className="lista">
          {ativos.map((v) => (
            <Vendedor key={v.id} v={v} lojas={lojas} enviar={enviar} />
          ))}
        </ul>
        <form
          style={{ display: 'flex', gap: 8, marginTop: 10 }}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await enviar('/api/admin/vendedores', 'POST', { lojaId: loja.id, nome: novo }, `${novo.trim()} cadastrado(a).`)) setNovo('');
          }}
        >
          <input className="ctrl" placeholder="Nome de quem vende" maxLength={60} value={novo} onChange={(e) => setNovo(e.target.value)} />
          <button className="btn" disabled={!novo.trim()}>Adicionar</button>
        </form>
        {inativos.length > 0 && (
          <details style={{ marginTop: 12 }}>
            <summary className="sec peq" style={{ cursor: 'pointer' }}>Desativados ({inativos.length})</summary>
            <ul className="lista">
              {inativos.map((v) => (
                <li key={v.id}>
                  <div className="princ sec">{v.nome}</div>
                  <button className="btn claro pequeno" onClick={() => enviar('/api/admin/vendedores', 'PATCH', { id: v.id, ativo: true }, `${v.nome} reativado(a).`)}>Reativar</button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div>
        <button
          className="btn claro pequeno"
          onClick={() =>
            confirm(loja.ativa ? `Desativar ${loja.nome}? Ela some da tela de entrada (as vendas antigas continuam no painel).` : `Reativar ${loja.nome}?`) &&
            enviar('/api/admin/lojas', 'PATCH', { id: loja.id, ativa: !loja.ativa }, loja.ativa ? 'Loja desativada.' : 'Loja reativada.')
          }
        >
          {loja.ativa ? 'Desativar loja' : 'Reativar loja'}
        </button>
      </div>
    </section>
  );
}

function Vendedor({ v, lojas, enviar }) {
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(v.nome);
  const [lojaId, setLojaId] = useState(v.loja_id);

  if (editando) {
    return (
      <li style={{ flexWrap: 'wrap' }}>
        <input className="ctrl" style={{ flex: '1 1 160px' }} value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} />
        <select className="ctrl" style={{ width: 'auto' }} value={lojaId} onChange={(e) => setLojaId(Number(e.target.value))} aria-label="Loja">
          {lojas.map((l) => (
            <option key={l.id} value={l.id}>{l.nome}</option>
          ))}
        </select>
        <button
          className="btn pequeno"
          onClick={async () => {
            if (await enviar('/api/admin/vendedores', 'PATCH', { id: v.id, nome, lojaId }, 'Salvo.')) setEditando(false);
          }}
        >
          Salvar
        </button>
        <button className="btn claro pequeno" onClick={() => setEditando(false)}>Cancelar</button>
      </li>
    );
  }
  return (
    <li>
      <div className="princ t">{v.nome}</div>
      <button className="btn claro pequeno" onClick={() => setEditando(true)}>Editar</button>
      <button
        className="btn perigo pequeno"
        onClick={() =>
          confirm(`Desativar ${v.nome}? A pessoa some da tela de vendas, mas as vendas dela continuam no painel.`) &&
          enviar('/api/admin/vendedores', 'PATCH', { id: v.id, ativo: false }, `${v.nome} desativado(a).`)
        }
      >
        Desativar
      </button>
    </li>
  );
}

function NovaLoja({ enviar }) {
  const [nome, setNome] = useState('');
  return (
    <form
      className="cartao"
      style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (await enviar('/api/admin/lojas', 'POST', { nome }, 'Loja criada. Agora defina a senha dela.')) setNome('');
      }}
    >
      <label className="campo" style={{ flex: 1, minWidth: 200 }}>
        Adicionar outra loja
        <input className="ctrl" placeholder="Nome da loja" maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <button className="btn" disabled={!nome.trim()}>Criar loja</button>
    </form>
  );
}
