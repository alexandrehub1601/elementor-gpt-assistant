import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'sessao_vendas';
const DIAS_LOJA = 60;
const DIAS_ADMIN = 7;

function secret() {
  const s =
    process.env.SESSION_SECRET ||
    crypto
      .createHash('sha256')
      .update('vendas:' + (process.env.ADMIN_PASSWORD || '') + ':' + (process.env.DATABASE_URL || process.env.POSTGRES_URL || ''))
      .digest('hex');
  return s;
}

function b64(s) {
  return Buffer.from(s).toString('base64url');
}

function sign(payload) {
  const body = b64(JSON.stringify(payload));
  const mac = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return body + '.' + mac;
}

function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!p.exp || p.exp < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

export async function getSessao() {
  const jar = await cookies();
  return verify(jar.get(COOKIE)?.value);
}

export async function criarSessao(dados) {
  const dias = dados.papel === 'admin' ? DIAS_ADMIN : DIAS_LOJA;
  const exp = Date.now() + dias * 86400000;
  const jar = await cookies();
  jar.set(COOKIE, sign({ ...dados, exp }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: dias * 86400,
  });
}

export async function encerrarSessao() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return salt + ':' + h;
}

export function conferePin(pin, guardado) {
  if (!guardado) return false;
  const [salt, h] = guardado.split(':');
  const calc = crypto.scryptSync(String(pin), salt, 32);
  const ok = Buffer.from(h, 'hex');
  return ok.length === calc.length && crypto.timingSafeEqual(ok, calc);
}

export function confereSenhaAdmin(senha) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = crypto.createHash('sha256').update(String(senha)).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}
