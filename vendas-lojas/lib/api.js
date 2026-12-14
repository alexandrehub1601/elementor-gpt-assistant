import { NextResponse } from 'next/server';
import { getSessao } from './auth';

export function json(data, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function erro(msg, status = 400) {
  return json({ erro: msg }, status);
}

export async function exigeLoja() {
  const s = await getSessao();
  if (!s || s.papel !== 'loja') return null;
  return s;
}

export async function exigeAdmin() {
  const s = await getSessao();
  if (!s || s.papel !== 'admin') return null;
  return s;
}

export function rota(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (e) {
      console.error(e);
      return erro('Erro no servidor. Tente de novo em instantes.', 500);
    }
  };
}

export async function lerCorpo(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
