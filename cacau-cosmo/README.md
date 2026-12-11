# Cacau Cosmo — páginas e templates

Mesmo visual da Home (cores, Recoleta, Pinopolis e Syne, céu estrelado, menu lateral, PT/EN e o mesmo header e footer).

## O que tem aqui

| Arquivo | O que é | Como usar |
|---|---|---|
| `paginas/quem-somos.html` | Página Quem Somos | Widget **HTML** (Elementor) |
| `paginas/contato.html` | Página Contato | Widget **HTML** (Elementor) |
| `elementor/loja-woocommerce.json` | Template da loja (arquivo de produtos) | Importar no Theme Builder |
| `elementor/produto-woocommerce.json` | Template de produto | Importar no Theme Builder |
| `elementor/post-journal.json` | Template de post do Journal | Importar no Theme Builder |
| `elementor/carrinho-woocommerce.json` | Página de carrinho | Importar e inserir na página /carrinho/ |
| `elementor/checkout-woocommerce.json` | Finalizar compra + pedido confirmado | Importar e inserir na página /finalizar-compra/ |
| `elementor/minha-conta-woocommerce.json` | Minha conta (Círculo) | Importar e inserir na página /minha-conta/ |
| `wordpress/circulo.php` | O Círculo: cadastro, curadoria, e-mails e site fechado | Colar no plugin WPCode |
| `paginas/home.html` | Home com o formulário novo do Círculo | Widget **HTML** da Home |
| `paginas/formulario-circulo.html` | Só o formulário (para o popup) | Widget **HTML** do popup |
| `wordpress/mensagens-contato.php` | Painel "Mensagens" do Contato | Colar no plugin WPCode |

## 1. Quem Somos e Contato (igual à Home)

1. **Páginas → Adicionar nova**: título "Quem Somos", slug `quem-somos`. Para a outra: título "Contato", slug `contato`.
2. Em **Atributos da página → Modelo**, escolha **Elementor Canvas**.
3. Clique em **Editar com Elementor**, arraste um widget **HTML** e cole o arquivo inteiro.
4. Publique.

### Mensagens do Contato no painel do WordPress

O formulário do Contato envia para o painel do WordPress. Para ativar (uma vez só):

1. Instale o plugin gratuito **WPCode** (Plugins → Adicionar novo → "WPCode").
2. **Code Snippets → Add Snippet → Add Your Custom Code**, tipo **PHP Snippet**.
3. Cole o conteúdo de `wordpress/mensagens-contato.php` **sem a primeira linha `<?php`**.
4. Em *Insert Method*, deixe **Auto Insert / Run Everywhere**. Ative e salve.

Pronto: aparece o menu **Mensagens** no wp-admin, com contador de mensagens novas, e cada mensagem também chega em `hello@cacaucosmo.com`. Responder esse e-mail responde direto ao cliente. A lista tem botão **Exportar CSV**. Para trocar o e-mail, mude `CC_CONTATO_EMAIL` no início do código.

Para mostrar o WhatsApp na página, preencha `WHATSAPP: '5521999999999'` em `window.CC_CONTACT`, no fim do `contato.html`.

## 1b. O Círculo (cadastro → aprovação → acesso)

Segue o fluxo combinado em 23/10: a Home fica aberta com o formulário; Loja, Journal, Quem somos, Contato e Minha conta só abrem para membros aprovados.

**Instalar (uma vez):**
1. **WPCode → Add Snippet → PHP Snippet**: cole `wordpress/circulo.php` sem a primeira linha `<?php`. Antes de ativar, preencha a CONFIGURAÇÃO no topo:
   - `CC_MC_API_KEY`: no Mailchimp, **Perfil → Extras → Chaves de API → Criar chave** (a chave termina em `-us22`). O ID da audiência já está certo. Os campos WhatsApp, Instagram, Estado, Cidade e Idade são criados sozinhos na audiência.
   - `CC_WHATSAPP_AVISOS`: telefone e apikey da Nicole e da Isa no CallMeBot. Cada uma salva o contato **+34 694 25 79 57** e manda "I allow callmebot to send me messages"; o bot responde com a apikey.
   - `CC_CIRCULO_IDADE_MIN` (18) e `CC_CIRCULO_EMAIL_AVISO` (hello@cacaucosmo.com).
2. **WooCommerce → Configurações → Visibilidade do site → Ao vivo.** O modo "Em breve" do WooCommerce sai; quem fecha o site agora é o Círculo.
3. **Home:** no widget HTML da Home, troque o código por `paginas/home.html` (é a Home atual com o formulário novo no lugar do Mailchimp).
4. **Popup** "O próximo ritual está chegando": troque o conteúdo do widget HTML por `paginas/formulario-circulo.html`.
5. Instale **WP Mail SMTP** para os e-mails de aprovação não caírem no spam.

**No dia a dia (menu Círculo no wp-admin):**
- Cada solicitação chega no WhatsApp da Nicole e da Isa e por e-mail, com o link para decidir.
- Filtros: Aguardando, Aprovadas, Não aprovadas. Busca por nome, e-mail, cidade ou Instagram. Exportar CSV.
- **Aprovar**: cria o login (cliente do WooCommerce, já com WhatsApp, estado e cidade no cadastro), envia o e-mail "Você foi selecionada" com o botão para criar a senha e troca a tag no Mailchimp para `circulo-aprovada`.
- **Não aprovar**: envia o e-mail "Sua solicitação não foi aprovada" e marca `circulo-nao-aprovada` no Mailchimp.
- Dá para aprovar vários de uma vez (Ações em massa) e reenviar o e-mail de acesso.
- Clientes antigos ou convidados: **Usuários → editar → "Membro do Círculo"**.
- Pedido pago: a Nicole recebe no WhatsApp os dados de envio.

**E-mails para a pessoa** (remetente **Cacau Cosmo <ola@cacaucosmo.com.br>**; quem clica em Responder escreve para **hello@cacaucosmo.com**, em `CC_EMAIL_RESPONDER`): os três saem **direto do WordPress**: solicitação enviada (na hora), aprovada (com o botão para criar a senha) e não aprovada. Os textos ficam nas funções `cc_circulo_email_recebida`, `cc_circulo_email_aprovada` e `cc_circulo_email_recusada`. Prévia: `wordpress/emails-circulo-preview.png`. A coluna **Envios** mostra, para cada pessoa, se foi para o Mailchimp e quais e-mails recebeu.

**Mailchimp (só recebe os dados, não envia esses e-mails):** cada cadastro e cada decisão atualiza o contato na audiência com nome, WhatsApp, estado, cidade, idade, **Situação no Círculo** (Aguardando / Aprovada / Não aprovada), data da solicitação e link de senha, além das tags `circulo-site`, `circulo-pendente`, `circulo-aprovada` e `circulo-nao-aprovada`. **Sincronizar todas com o Mailchimp** leva quem já se cadastrou e cria os campos novos.

## 2. Templates WooCommerce e Post (Elementor Pro)

1. **Templates → Templates salvos → Importar templates** e envie os 3 `.json`.
2. Abra cada template em **Templates → Theme Builder** e:
   - em **Configurações (engrenagem) → Layout da página**, escolha **Elementor Canvas**. Sem isso aparece o header padrão do tema Hello;
   - clique em **Publicar** e defina as **Condições**:
     - Loja: **Arquivo de produtos → Todos os arquivos de produtos**
     - Produto: **Produtos → Todos**
     - Post: **Posts → Todos**
   > **Erro "This source does not support import"?** Importe pelo painel (**wp-admin → Templates → Templates salvos → botão Importar templates**), e não pela janela de dentro do editor. Se o erro continuar, importe `loja-woocommerce-alternativo.json`. Depois crie em **Theme Builder → Adicionar novo → Arquivo de produtos**, clique no ícone de pasta, vá em **Meus modelos** e clique em **Inserir** no modelo "Cacau Cosmo — Loja".
3. Para ver os templates, você precisa de pelo menos 1 produto (com imagem e descrição curta) e 1 post com imagem destacada.

Tudo que é dinâmico vem do WooCommerce ou do WordPress: título, preço, galeria, comprar, abas, relacionados, conteúdo do post, autor e posts relacionados. As categorias da loja aparecem como filtros automaticamente. O ícone de sacola no topo mostra a quantidade de itens no carrinho.

## Antes de publicar

- Procure por **`[ TROCAR FOTO ]`** e **`[ REVISAR ]`**. Os textos de FAQ, os selos ("Envio para todo o Brasil", "Como guardar") e as etapas do processo são genéricos: confirme prazos e políticas reais.
- O menu agora aponta para `/loja/`, `/quem-somos/`, `/journal/` e `/contato/`. **Na Home** o link Shop ainda vai para `/loja-soon/` com o selo "Em breve": troque quando a loja abrir.
- Os links legais apontam para `/politica-de-privacidade/` e `/termos/`. Crie essas páginas ou ajuste os links.

## Editar o código-fonte

Os arquivos de `src/` são a fonte: `shared/` tem header, footer e base, `pages/` tem as páginas e `elementor/` tem o CSS dos templates. Depois de editar, rode:

```bash
python3 cacau-cosmo/build.py
```

O comando gera de novo `paginas/` e `elementor/`. Header e footer saem iguais em todos os arquivos.

## 2b. Carrinho

1. **Templates → Templates salvos → Importar templates** e envie `carrinho-woocommerce.json`.
2. Abra a página **Carrinho** (Páginas → Carrinho, a que está em `/carrinho/`). Em **Modelo**, escolha **Elementor Canvas** e clique em **Editar com Elementor**.
3. Apague o que estiver na página. Clique no ícone de pasta, vá em **Meus modelos** e clique em **Inserir** em "Cacau Cosmo — Carrinho". Publique.
4. Confira em **WooCommerce → Configurações → Avançado** se a **Página do carrinho** continua sendo essa.

Cupom, frete, quantidade com − e + (atualiza sozinho) e "Concluir compra" são os do próprio WooCommerce.

## 2c. Finalizar compra

1. Importe `checkout-woocommerce.json` em **Templates → Templates salvos → Importar templates**.
2. Abra a página de **Finalização de compra** (veja qual é em **WooCommerce → Configurações → Avançado → Página de finalização de compra**). Em **Modelo**, escolha **Elementor Canvas** e clique em **Editar com Elementor**.
3. Apague o bloco de checkout que está lá. Pela pasta → **Meus modelos**, clique em **Inserir** em "Cacau Cosmo — Finalizar compra" e publique.
4. Faça um pedido de teste. A mesma página vira **"Pedido confirmado"** depois do pagamento.

Usa o checkout clássico do WooCommerce (`[woocommerce_checkout]`), compatível com gateways brasileiros (PIX, Mercado Pago, Pagar.me…) e com o plugin "Brazilian Market" (CPF/CNPJ, número, bairro).

## 2d. Minha conta

1. Importe `minha-conta-woocommerce.json` em **Templates → Templates salvos → Importar templates**.
2. Abra a página **Minha conta** (veja qual é em **WooCommerce → Configurações → Avançado → Página Minha conta**). Em **Modelo**, escolha **Elementor Canvas** e clique em **Editar com Elementor**.
3. Apague o conteúdo atual. Pela pasta → **Meus modelos**, clique em **Inserir** em "Cacau Cosmo — Minha conta" e publique.
4. Para permitir que clientes criem conta por essa página: **WooCommerce → Configurações → Contas e privacidade → "Permitir que clientes criem uma conta na página Minha conta"**.

Logado: "Olá, nome · Bem-vindo ao seu Círculo", cartões para Pedidos, Endereços, Dados da conta, Loja, Journal e Contato, e o menu normal do WooCommerce. Deslogado: "Entre no seu Círculo" com Entrar e Criar conta lado a lado.

## 3. Produtos (6: Saturno, Lua e Sol em 33 g e 100 g)

`woocommerce/produtos-cacau-cosmo.csv` traz os seis produtos, com dados da página "Coleção Cacau Cosmo 3D": nome, percentual, ritual, perfil, intenção da tampa, ingredientes, alérgicos, descrição, ficha técnica, peso e medidas para o frete e posição na loja.

| SKU | Produto | Situação |
|---|---|---|
| CC-SATURNO-33 / CC-SATURNO-100 | Saturno 47% · Ritual das Raízes | à venda |
| CC-LUA-33 / CC-LUA-100 | Lua 100% · Ritual dos Ciclos | à venda |
| CC-SOL-33 / CC-SOL-100 | Sol 70% · Ritual da Luz | **indisponível** (aparece no site, sem botão de comprar) |

1. Mande para a lixeira os produtos antigos (Saturno, Sol e Lua da versão anterior).
2. **Produtos → Importar**: envie o CSV e execute o importador.
3. Em cada produto, preencha o **preço** e coloque as fotos de `woocommerce/imagens/`: principal `<produto>-33g.jpg` ou `<produto>-100g.jpg`; galeria `<produto>-frente.jpg` e `<produto>-tampa.jpg`.
4. **WooCommerce → Configurações → Produtos → Inventário**: deixe desmarcado "Ocultar itens fora de estoque", para o Sol continuar aparecendo.

**Pendências:** a tabela nutricional da Lua e do Sol (os versos das caixas repetem o rótulo do Saturno); confirmar no Saturno a receita (cacau, açúcar de coco, aveia e shiitake) e a frase de glúten; peso e medidas das caixas.

Fotos: `python3 cacau-cosmo/woocommerce/fotos_reais.py` (fundo azul, caixa de 100 g maior). Produtos: `python3 cacau-cosmo/woocommerce/produtos.py`.

### Página de produto no céu de cada astro (caixa 3D)

O template de produto se adapta sozinho a cada barra, pelo endereço (`/produto/lua-100-33g/`): céu e cor da Lua, do Sol ou do Saturno, caixa 3D que gira (Frente, Lateral, Verso, Outro lado, Topo, Por dentro), botões para trocar de astro e de tamanho (33 g / 100 g, com a caixa de 100 g maior) e a simulação de frete do Melhor Envio em linha própria.

Para a caixa 3D aparecer, envie as 21 faces de `woocommerce/faces-3d.zip` em **Mídia → Adicionar nova** (arraste todas de uma vez, sem renomear). O template procura as imagens `cc3d-<astro>-<face>`; enquanto elas não estiverem lá, a página mostra a galeria de fotos normal.

## 4. Posts do Journal

`journal/journal-posts.xml` tem os 12 posts da categoria Blog de theamazonapothecary.com, com data original, resumo, tags, imagem destacada e imagens do texto. Os posts entram na categoria **Blog**.

1. **Ferramentas → Importar → WordPress**: instale o importador, se pedir, e clique em **Executar importador**.
2. Envie o `journal-posts.xml`.
3. Em *Atribuir autores*, escolha o seu usuário e marque **Baixar e importar anexos**. Esse passo traz as imagens para a sua Biblioteca de Mídia.
4. Clique em **Enviar**. As imagens são baixadas uma a uma, então pode levar 1 ou 2 minutos.

Para baixar de novo (por exemplo, se entrarem posts novos lá), rode `python3 cacau-cosmo/journal/importar_posts.py`. Para importar como rascunho, troque `STATUS = "draft"` no script.


## Topo: home x páginas internas

- **Home** (`elementor/pagina-home.json`, ou o HTML em `paginas/home.html`): menu só com **Home**, botão **Entrar no Círculo** (leva ao formulário) e ícone de pessoa (login em `/minha-conta/`). O botão vai sempre para o formulário do Círculo. Seções tiradas: "Chocolate, from another universe" e os links "Conheça nossa origem" e "Conheça a história".
- **Páginas internas** (loja, produto, carrinho, checkout, conta, journal, Quem Somos, Contato): no topo e no menu lateral, **Minha conta** e **Sair**. Sem nenhum "Entrar no Círculo": a faixa que convidava para o Círculo virou um convite para o Journal.
- O link **Sair** já vem assinado pelo WordPress (sai direto, sem tela de confirmação). Isso vem do `circulo.php` (`window.CC_USER`), então cole a versão nova no WPCode.
- E-mail de contato: **hello@cacaucosmo.com**. O remetente técnico continua `CC_EMAIL_DE`, porque o envio sai do servidor do `.com.br`.
- Também há `pagina-quem-somos.json` e `pagina-contato.json` para importar como página.

## Página do Journal (`elementor/pagina-journal.json`)

- Topo novo (Minha conta / Sair), céu com a manchete, **3 matérias em destaque** em carrossel e a lista de todas as matérias com "Carregar mais". Sem Atlas e sem formulário do Círculo.
- Destaques: os posts marcados como **Fixar no topo do blog** (no editor do post → Status). Se não houver nenhum, entram os 3 mais recentes.
- Importar em Modelos → Importar, inserir na página Journal com o layout Elementor Canvas.

## Loja com as caixas sem fundo

- Na loja (arquivo de produtos), os cartões mostram a caixa **sem fundo** sobre o creme; na página do produto continua a foto de fundo azul e a caixa 3D.
- Suba as 6 imagens de `woocommerce/fotos-transparentes.zip` (`cc-card-<astro>-<peso>.png`) em **Mídia → Adicionar nova**, sem renomear, e reimporte `elementor/loja-woocommerce.json`.
- Sem as imagens na mídia, os cartões continuam com a foto atual.
- Para gerar de novo: `python3 woocommerce/fotos_reais.py`.

## Home nova (novembro)

Depois do bloco Cacau × Cosmo: frase "Cacau como origem…", **Do fruto** (texto + foto dos frutos), **Manifesto**, faixa de foto dos bombons, **Founder** (frase, foto da Nicole, assinatura) e o **Círculo** com os campos em coluna e botão "Entrar".

- Fotos em `home-fotos.zip` (`cc-home-cacau.jpg`, `cc-home-barra.jpg`, `cc-home-nicole.jpg`; a barra roxa substituiu os bombons na coluna do meio): subir em Mídia sem renomear. Se a URL do mês não bater, a página acha o arquivo pela Biblioteca de Mídia.

## Avisos no WhatsApp (novo cadastro no Círculo e pedido pago)

No `circulo.php`, bloco WHATSAPP da configuração:
- `CC_WHATSAPP_NUMEROS`: quem recebe (`'Nicole' => '5521999999999'`). `CC_WHATSAPP_PEDIDOS` vazio = todos recebem os pedidos.
- Envio grátis pela **Whapi.Cloud** (plano Sandbox, `CC_WHAPI_TOKEN`), ou pago pela **Z-API** (`CC_ZAPI_INSTANCIA`, `CC_ZAPI_TOKEN`, `CC_ZAPI_CLIENT_TOKEN`): o número que envia é conectado na Z-API por QR Code.
- Sem Z-API, usa o **CallMeBot** (`CC_WHATSAPP_AVISOS`, grátis, quando houver vaga para novos números).
- Botão **Testar WhatsApp** no menu Círculo manda uma mensagem e mostra o resultado de cada número.

## Universo (ações, encontros, histórias)

- Página `/universo/` (`elementor/pagina-universo.json`): mostra os posts da categoria **Universo**; as subcategorias com posts viram filtros. Título "Nome — subtítulo" vira título + subtítulo.
- No menu e no rodapé de todas as páginas internas; na home aparece no menu só para quem está logado.
- O Journal não mostra os posts do Universo. No post, "Continue lendo" sugere o mesmo tipo (Universo ou Journal).
- `universo/universo-inicial.xml`: categoria, subcategorias e os rascunhos Outubro Rosa e Cosmo Café. `pacote-cacau-cosmo.zip` traz tudo com o passo a passo.

## Pedido recebido (obrigado) com Pix do Mercado Pago

A tela de pedido recebido é o mesmo modelo de checkout (`checkout-woocommerce.json`). Com Pix pendente, o topo diz "Pedido recebido" com a etapa "Pagamento" em aberto, o bloco do Pix sobe para logo abaixo do topo e ganha o visual da marca (QR code, valor, copiar código com aviso, "30 minutos" em português). O título repetido do WooCommerce sai e o resumo do pedido não deixa o e-mail passar por cima do total.

## Como conheceu a Cacau Cosmo (formulário do Círculo)

Campo obrigatório com Instagram, Outras redes sociais, Google, Recomendação e Outros (`CC_CIRCULO_ORIGENS` no `circulo.php`). Em Recomendação abre "Quem recomendou?", também obrigatório. Aparece na lista do Círculo (coluna e filtro "Como conheceu", busca pelo nome de quem indicou), na ficha, no CSV, no aviso de WhatsApp/e-mail e no Mailchimp (campos ORIGEM e INDICACAO).

## Trufas Sol (produto e página própria)

- `trufas/produto-trufas-sol.csv`: importar em Produtos → Importar (SKU CC-TRUFAS-SOL, R$ 88, categorias Trufas e Ritual da Luz). Preencher ingredientes, alérgicos, peso e medidas.
- `trufas-midia.zip`: texturas da caixa 3D (`cc-trufa-*`), caixa sem fundo para a loja (`cc-card-trufas-sol.png`) e fotos do produto (aberta/fechada). Subir sem renomear.
- `elementor/produto-trufas-woocommerce.json`: modelo de produto só das trufas (condição no Theme Builder: Produto → Trufas Sol). Caixa 3D com Aberta/Fechada, céu do Sol.
- Loja: shortcode por SKU com as 3 barras de 100 g + trufas, ordenadas por script; 4 colunas no computador.
