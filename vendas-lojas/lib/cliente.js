'use client';

export async function api(url, { method = 'GET', corpo } = {}) {
  const r = await fetch(url, {
    method,
    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
    cache: 'no-store',
  });
  let dados = {};
  try {
    dados = await r.json();
  } catch {}
  if (r.status === 401 && typeof window !== 'undefined') {
    window.location.href = '/';
    throw new Error('Sessão expirada');
  }
  if (!r.ok) throw new Error(dados.erro || 'Algo deu errado.');
  return dados;
}

export async function sair() {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/';
}
