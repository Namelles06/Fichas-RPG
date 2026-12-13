# Fichas de RPG

Site/app para criar, editar e evoluir fichas de RPG. Sistemas incluídos: D&D 5e, Tormenta20, Runarcana, Pathfinder 2e (Remaster), Call of Cthulhu 7e, Ordem Paranormal (livro oficial), GURPS, Savage Worlds, Deadlands e Avatar Legends.

- Login com e-mail, apelido e senha forte (maiúscula, minúscula, número e caractere especial).
- Raça, classe e antecedentes escolhidos em listas, de acordo com cada sistema.
- XP com botões de soma rápida (na lista e dentro da ficha). O nível sobe sozinho e PV, PM e Sanidade são recalculados.
- Instalável no celular como app (PWA) e funciona sem internet depois do primeiro acesso.

## 1. Publicar no GitHub Pages (sem instalar nada)

1. Crie uma conta em https://github.com e entre.
2. Clique em **New repository**. Nome sugerido: `fichas-rpg`. Deixe como **Public** e crie.
3. Na página do repositório, clique em **uploading an existing file**.
4. Arraste **todos os arquivos** desta pasta (descompacte o zip antes) e clique em **Commit changes**.
5. Vá em **Settings > Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e clique em **Save**.
6. Em 1 a 2 minutos o site fica em `https://SEU-USUARIO.github.io/fichas-rpg/`. Mande esse endereço aos amigos.

Para atualizar depois, envie os arquivos alterados do mesmo jeito (Add file > Upload files).

## 2. Instalar como app no celular

- **Android (Chrome):** menu de três pontos > **Adicionar à tela inicial** (ou **Instalar app**).
- **iPhone (Safari):** botão de compartilhar > **Adicionar à Tela de Início**.

## 3. Modo local ou modo nuvem

| | Modo local (padrão) | Modo nuvem (Supabase) |
|---|---|---|
| Configuração | nenhuma | 10 minutos, uma vez |
| Onde ficam as fichas | no navegador de cada pessoa | na nuvem, em qualquer aparelho |
| E-mail de confirmação | não existe | sim, o link volta para o site |
| Risco | limpar os dados do navegador apaga tudo | nenhum desse tipo |

No modo local as contas ficam só no aparelho: quem cria conta no celular não a encontra no computador.

## 4. Ativar o modo nuvem (Supabase)

1. Crie uma conta gratuita em https://supabase.com e um projeto novo.
2. Em **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**. Isso cria a tabela e as regras para cada pessoa ver só as próprias fichas.
3. Em **Authentication > URL Configuration**, coloque o endereço do seu site em **Site URL** e também em **Redirect URLs**.
4. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public**.
5. Abra `config.js` e preencha `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SITE_URL`. Envie o arquivo atualizado ao GitHub.

A chave anon é pública por natureza e pode ficar no código. Quem protege os dados são as regras do `supabase.sql`. Nunca coloque a chave `service_role` neste projeto.

### Atenção: e-mails de confirmação

O serviço de e-mail padrão do Supabase serve só para testes: envia apenas para endereços da equipe do seu projeto e tem limite baixo de envios por hora. Para os amigos receberem o link de confirmação, você tem duas opções:

- **Configurar um SMTP próprio** em Authentication > SMTP Settings (por exemplo Brevo ou Resend, ambos com plano gratuito). É o jeito correto.
- **Desligar a confirmação** em Authentication > Providers > Email, opção **Confirm email**. Todos conseguem entrar sem receber e-mail, mas qualquer pessoa pode criar conta com um e-mail que não é dela.

## 5. Adicionar um sistema

Abra `systems.js` e copie um objeto existente, como `SYS.dnd5e`. Os campos principais:

- `name`, `cl` (nome do campo de classe), `classes` (nome e dado de vida ou dados da classe)
- `attrs` (atributos e rótulos), `attrDefault` e `range` (valor inicial e limites)
- `xp(n)` e `max` (XP necessário para o nível n) ou `prog(s)` (para sistemas que não evoluem por tabela)
- `calc(s, L)` (devolve `pv`, `pm`, `rows` com os resultados exibidos)
- opcionais: `races`, `bgs` (antecedentes), `bgMax`, `xpq` (botões de XP rápido)

## Arquivos

- `index.html`, `style.css`, `app.js`: telas e lógica
- `systems.js`: regras de cada sistema
- `store.js`: login e armazenamento (local ou Supabase)
- `config.js`: configuração opcional da nuvem
- `supabase.sql`: tabela e regras de segurança da nuvem
- `sw.js`, `manifest.webmanifest`, ícones: instalação como app e uso sem internet
