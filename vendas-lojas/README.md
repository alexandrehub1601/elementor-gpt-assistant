# Vendas das Lojas

Sistema simples para as 3 lojas registrarem as vendas do dia, com um painel da administração.

- **Lojas** (celular ou computador do balcão): entram com a senha da loja, escolhem quem vendeu, digitam o valor total, a quantidade de peças e a forma de pagamento. Veem o total do dia, por vendedor e por pagamento, e podem (se quiserem) **fechar o dia**.
- **Administração**: painel com o total do mês (e comparação com o mês anterior), ticket médio, gráfico de vendas por dia separado por loja, ranking de quem mais vendeu, formas de pagamento, detalhes de qualquer dia (quais lojas fecharam o caixa) e planilha do mês para Excel.
- **Lojas e equipe**: a administração cadastra vendedores, define a senha de cada loja e renomeia as lojas.

## Como colocar no ar (Vercel)

1. Na Vercel, clique em **Add New → Project** e importe este repositório.
2. Em **Root Directory**, escolha a pasta `vendas-lojas`. O framework (Next.js) é detectado sozinho.
3. Antes de terminar, abra **Environment Variables** e adicione:
   - `ADMIN_PASSWORD`: a senha da administração (escolha uma forte).
   - `SESSION_SECRET`: uma frase longa e aleatória qualquer (ex.: 40 letras e números misturados).
4. Clique em **Deploy**.
5. Crie o banco: no projeto, vá em **Storage → Create Database → Neon (Postgres)**, plano gratuito, e conecte ao projeto. Isso cria a variável `DATABASE_URL` sozinho.
6. Em **Deployments**, clique nos três pontinhos do último deploy → **Redeploy** (para ele enxergar o banco).

As tabelas são criadas sozinhas no primeiro acesso, já com "Loja 1", "Loja 2" e "Loja 3".

## Primeiro uso

1. Abra o site → **Sou a administração** → senha do `ADMIN_PASSWORD`.
2. Vá em **Lojas e equipe**: renomeie as lojas, crie a senha de cada uma (4 a 8 números) e cadastre os vendedores.
3. Em cada loja, abra o site, escolha a loja e digite a senha dela. O login da loja dura 60 dias naquele aparelho.

Dica: no celular, use "Adicionar à tela de início" para virar um ícone de app.

## Regras importantes

- Os dias seguem o horário de Brasília.
- A loja só pode excluir vendas **de hoje** e enquanto o dia não foi fechado. A administração pode excluir qualquer venda.
- Fechar o dia é opcional. Depois de fechado, a loja não lança mais vendas naquele dia, a não ser que clique em **Reabrir o dia**.
- Depois de 8 senhas erradas, a loja (ou a administração) fica bloqueada por 15 minutos.
- Vendedores e lojas são **desativados**, nunca apagados, para não perder o histórico.

## Rodar no computador (desenvolvimento)

Precisa de Node 20+ e um Postgres. Crie `vendas-lojas/.env.local` com:

```
DATABASE_URL=postgres://usuario:senha@localhost:5432/vendas
ADMIN_PASSWORD=uma-senha
SESSION_SECRET=qualquer-frase-longa
```

```bash
npm install
```

```bash
npm run dev
```
