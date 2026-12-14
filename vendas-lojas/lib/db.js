import pg from 'pg';

// DATE como texto (YYYY-MM-DD), BIGINT/NUMERIC como número
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(20, (v) => Number(v));
pg.types.setTypeParser(1700, (v) => Number(v));

export const TZ = 'America/Sao_Paulo';

function connectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  );
}

function makePool() {
  const cs = connectionString();
  if (!cs) throw new Error('Banco não configurado: defina DATABASE_URL.');
  const local = /localhost|127\.0\.0\.1/.test(cs);
  return new pg.Pool({
    connectionString: cs,
    ssl: local ? false : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 10000,
  });
}

const g = globalThis;

function pool() {
  if (!g.__vendasPool) g.__vendasPool = makePool();
  return g.__vendasPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS lojas (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  pin_hash TEXT,
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  ordem INT NOT NULL DEFAULT 0,
  falhas INT NOT NULL DEFAULT 0,
  bloqueada_ate TIMESTAMPTZ,
  criada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vendedores (
  id SERIAL PRIMARY KEY,
  loja_id INT NOT NULL REFERENCES lojas(id),
  nome TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vendas (
  id SERIAL PRIMARY KEY,
  loja_id INT NOT NULL REFERENCES lojas(id),
  vendedor_id INT REFERENCES vendedores(id),
  valor_centavos BIGINT NOT NULL CHECK (valor_centavos > 0),
  quantidade INT NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  pagamento TEXT NOT NULL DEFAULT 'outro',
  obs TEXT,
  dia DATE NOT NULL,
  criada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  excluida_em TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS vendas_dia_idx ON vendas (dia, loja_id) WHERE excluida_em IS NULL;
CREATE TABLE IF NOT EXISTS fechamentos (
  loja_id INT NOT NULL REFERENCES lojas(id),
  dia DATE NOT NULL,
  fechado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  total_centavos BIGINT NOT NULL,
  qtd_vendas INT NOT NULL,
  obs TEXT,
  PRIMARY KEY (loja_id, dia)
);
CREATE TABLE IF NOT EXISTS admin_tentativas (
  id INT PRIMARY KEY DEFAULT 1,
  falhas INT NOT NULL DEFAULT 0,
  bloqueado_ate TIMESTAMPTZ
);
`;

async function ensureSchema() {
  if (!g.__vendasSchema) {
    g.__vendasSchema = (async () => {
      const c = await pool().connect();
      try {
        await c.query('SELECT pg_advisory_lock(424242)');
        await c.query(SCHEMA);
        const { rows } = await c.query('SELECT count(*)::int AS n FROM lojas');
        if (rows[0].n === 0) {
          await c.query(
            `INSERT INTO lojas (nome, ordem) VALUES ('Loja 1', 1), ('Loja 2', 2), ('Loja 3', 3)`
          );
        }
      } finally {
        await c.query('SELECT pg_advisory_unlock(424242)').catch(() => {});
        c.release();
      }
    })().catch((e) => {
      g.__vendasSchema = null;
      throw e;
    });
  }
  return g.__vendasSchema;
}

export async function q(text, params = []) {
  await ensureSchema();
  const r = await pool().query(text, params);
  return r.rows;
}

export async function q1(text, params = []) {
  const rows = await q(text, params);
  return rows[0] || null;
}

/** Data de hoje (YYYY-MM-DD) no fuso de São Paulo. */
export function hojeLocal() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function dataValida(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
}

export function mesValido(s) {
  return typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}
