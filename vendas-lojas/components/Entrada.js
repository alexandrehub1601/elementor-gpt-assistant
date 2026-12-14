'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/cliente';

export default function Entrada() {
  const [lojas, setLojas] = useState(null);
  const [loja, setLoja] = useState(null);
  const [modoAdmin, setModoAdmin] = useState(false);
  const [segredo, setSegredo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api('/api/lojas')
      .then((d) => setLojas(d.lojas))
      .catch((e) => setErro(e.message));
  }, []);

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const corpo = modoAdmin ? { tipo: 'admin', senha: segredo } : { tipo: 'loja', lojaId: loja.id, pin: segredo };
      const r = await api('/api/login', { method: 'POST', corpo });
      window.location.href = r.destino;
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  function voltar() {
    setLoja(null);
    setModoAdmin(false);
    setSegredo('');
    setErro('');
  }

  const escolhendo = !loja && !modoAdmin;

  return (
    <main className="entrada">
      <div className="cartao">
        <h1 style={{ marginBottom: 4 }}>Vendas das Lojas</h1>
        <p className="sec" style={{ marginTop: 0 }}>
          {escolhendo ? 'Em qual loja você está?' : modoAdmin ? 'Acesso da administração' : loja.nome}
        </p>

        {escolhendo && (
          <>
            <div className="lojas-escolha">
              {lojas === null && !erro && <p className="sec">Carregando…</p>}
              {lojas?.map((l) => (
                <button key={l.id} className="loja-btn" onClick={() => setLoja(l)}>
                  {l.nome}
                </button>
              ))}
            </div>
            <p style={{ textAlign: 'center', marginTop: 20 }}>
              <button className="btn claro pequeno" onClick={() => setModoAdmin(true)}>
                Sou a administração
              </button>
            </p>
          </>
        )}

        {!escolhendo && (
          <form onSubmit={entrar} className="grade" style={{ gap: 14 }}>
            {loja && !loja.tem_pin && (
              <div className="aviso">Esta loja ainda não tem senha. A administração precisa cadastrar uma.</div>
            )}
            <label className="campo">
              {modoAdmin ? 'Senha' : 'Senha da loja'}
              <input
                className={'ctrl' + (modoAdmin ? '' : ' pin')}
                type="password"
                inputMode={modoAdmin ? 'text' : 'numeric'}
                autoComplete="current-password"
                autoFocus
                value={segredo}
                onChange={(e) => setSegredo(modoAdmin ? e.target.value : e.target.value.replace(/\D/g, '').slice(0, 8))}
              />
            </label>
            <button className="btn grande" disabled={enviando || !segredo}>
              {enviando ? 'Entrando…' : 'Entrar'}
            </button>
            <button type="button" className="btn claro" onClick={voltar}>
              Voltar
            </button>
          </form>
        )}

        {erro && (
          <div className="aviso erro" role="alert" style={{ marginTop: 14 }}>
            {erro}
          </div>
        )}
      </div>
    </main>
  );
}
