'use client';
import { sair } from '@/lib/cliente';

export default function TopoAdmin({ ativo }) {
  return (
    <header className="topo">
      <div>
        <div className="marca">Painel das Lojas</div>
        <div className="sub">Administração</div>
      </div>
      <nav>
        <a href="/admin" className={ativo === 'painel' ? 'ativo' : ''}>Painel</a>
        <a href="/admin/equipe" className={ativo === 'equipe' ? 'ativo' : ''}>Lojas e equipe</a>
        <button className="link" onClick={sair}>Sair</button>
      </nav>
    </header>
  );
}
