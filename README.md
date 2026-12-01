# CM Collaborator

## Translation and interface language rules

See [Translate do CM Collaborator](Translate-CM-Collaborator/README.md) for PT-BR, PT-PT, EN-GB and ES-ES catalogues, editing rules, protected user content and regression checks.

Plataforma colaborativa com quadros, planejamento e módulos adicionais, com autenticação e
dados no **Firebase** (projeto `cm-collaborator`) e acesso por workspace.
Desde **01/12/2026**, a produção é **https://cmcollaborator.com**, na raiz do domínio,
hospedada no **Cloudflare Pages, plano gratuito**. O prefixo `/cm-collaborator/` pertence somente ao endereço antigo.

## Arquitetura e operação vigentes — 01/12/2026

- **Código e deploy:** GitHub [`camjr1985/cm-collaborator`](https://github.com/camjr1985/cm-collaborator), ligado diretamente ao projeto Cloudflare Pages `cm-collaborator`. Push na `main` publica produção; outras branches geram preview em `<branch>.cm-collaborator.pages.dev`. **Não usamos Bitbucket**; o arquivo legado `bitbucket-pipelines.yml` não define o deploy vigente.
- **Build:** `bash scripts/build-dist.sh dist`, saída `dist`. Só arquivos públicos entram no pacote; `notifier/`, `tests/`, `docs/`, `scripts/`, `deploy/`, `database.rules.json` e `*.md` ficam fora. `_headers` aplica `Cache-Control: no-cache` a `sw.js` e às páginas HTML.
- **Domínio:** DNS e domínio na Cloudflare, conta do Carlos; SSL **Full (strict)**, **Always Use HTTPS** e `www` → raiz com **301**, preservando caminho e query. Não alterar DNS, SSL, redirecionamentos, registro do domínio ou e-mail (**MX/SPF/DMARC**).
- **Firebase:** Auth e Realtime Database sem mudança de dados ou regras. Domínios autorizados: `cmcollaborator.com`, `www.cmcollaborator.com`, `cm-collaborator.pages.dev` e `camjr1985.github.io`.
- **Notificador:** `notifier/Code.gs`, `CFG.site = "https://cmcollaborator.com/"`; versão **20** publicada no mesmo deployment. Qualquer alteração no `Code.gs` exige publicar uma nova versão **nesse mesmo deployment**.
- **Compatibilidade:** GitHub Pages continua publicando a `main` para redirecionar links antigos. O redirecionamento em `assets/js/config.js` e no `<head>` de `index.html`, `itsm/agente.html` e `mentoring/**` preserva caminho, query e hash. **Manter até pelo menos junho de 2027; não remover.**

Documento técnico: [docs/arquitetura.md](docs/arquitetura.md).
Desenho e fonte editável: [docs/architecture/](docs/architecture/).
Regras para colaboradores e agentes: [AGENTS.md](AGENTS.md).

![Arquitetura de infraestrutura e segurança](docs/architecture/cm-collaborator-architecture.svg)

## Regras para desenvolvimento e release

1. Dentro do site, usar caminhos relativos, por exemplo `../planning/?id=…`. Para links que saem do navegador (e-mails, instaladores e compartilhamento), usar `window.CMCOLLAB_SITE`, definido em `assets/js/config.js`, ou `CFG.site` no notificador. Não introduzir URLs absolutas do site no código. Preservar os redirecionamentos legados existentes.
2. O nome do produto vem de `window.CMCOLLAB_BRAND`; não fixar o nome no código novo.
3. A cada release da aplicação, incrementar `CACHE` em `sw.js`. Referência da migração: `cmcollab-v60-redirect-old`; próxima release: v61 ou superior, conforme a versão mais recente da `main`. Ao alterar `admin.js`, `i18n.js`, `config.js`, `hub.js`, `modules.js` ou `type.css`, incrementar o `?v=` nas tags `<script>`/`<link>` das páginas que os carregam.
4. Toda página HTML nova deve carregar `assets/js/config.js` pelo caminho relativo correto e registrar o service worker com caminho relativo.
5. Arquivos internos não podem entrar em `dist/`. Toda pasta interna nova deve ser excluída em `scripts/build-dist.sh`.
6. Antes de concluir, executar o build e os testes abaixo. O teste de UI cobre desktop 1366 e iPhone 13: zero erro, sem rolagem horizontal e sem pedidos a `/cm-collaborator/`. Para mudanças grandes na aplicação, abrir branch e conferir o preview antes do merge na `main`.
7. Autor dos commits: `Carlos Alexandre Marques Junior <camjr1985@users.noreply.github.com>`. Rodar `git pull --rebase` antes de **cada** push, pois outras sessões também publicam.

Em um terminal, construir e servir:

```bash
bash scripts/build-dist.sh dist && python3 -m http.server 8766 -d dist
```

Em outro terminal:

```bash
BASE=http://localhost:8766 node tests/site-root.ui.mjs
node --test tests/game-engine.test.js
node --test tests/game-project-engine.test.js
node tests/itsm-core.test.js
```

O teste de UI requer Playwright e Chromium disponíveis no ambiente. Documentação e desenhos ficam fora de `dist/`; uma atualização exclusivamente documental não é uma release da aplicação.

```
index.html                 Landing page
workspaces/                "My workspaces" – sign in, see your workspaces and boards (mentoring/ redirects here)
admin/                     Administration – workspaces, boards, people (admins only)
board/?id=<board-id>       Any board (e.g. board/?id=persona-ana)
feedback/                  Feedback form for testers (answers visible only to admins)
database.rules.json        Security rules (published in the Firebase console – this is what enforces access)
assets/js/config.js        Firebase web config (public by design)
assets/js/auth.js          Sign-in (Google or passwordless e-mail link)
assets/js/admin.js         Administration
assets/js/hub.js           My boards
assets/js/board.js         Whiteboard engine; sync.js live sync; i18n.js EN/PT
assets/js/templates/       persona.js (Persona Map + Priority Map), basic.js (MoSCoW, Blank)
```

## Data model (Realtime Database)
```
admins/<email,with,commas>: true                 who is administrator (edit only in the Firebase console)
workspaces/<ws>/info {name}                      a workspace
workspaces/<ws>/members/<email> {role}           people with access: editor | viewer
workspaces/<ws>/boards/<board> {title,template}  boards in the workspace
userWorkspaces/<email>/<ws>: true                index for "My boards"
boards/<board>/info {title, ws, template}
boards/<board>/data/{stickies, images, fields, photos, meta}   board content (auto-saved)
```

## Daily use
1. **Administration → New workspace** (e.g. "Mentoring 2026").
2. In the workspace: **New board** (name + template: Persona Map, MoSCoW or Blank).
3. **Grant access**: name + e-mail + *Can edit* / *View only* + *Temporary* or *Full access* → the sign-in link is e-mailed automatically (Firebase Auth). "Resend invite" sends it again and shows a personal message to copy.
4. The person opens the site, signs in **with the invited e-mail** and sees only their workspaces.

Tip: one workspace per mentee keeps each mentee's boards private from the others.

## Board – Miro-style
Click to select and drag · type to edit (or click again) · drag on empty board = selection box · Shift+click ·
Space/H to pan · Ctrl+scroll / pinch to zoom · Alt+drag duplicate · Ctrl+C / Ctrl+V (also images and text from
other apps) · drag & drop images · text tool (T) · post-it tool (N) · comments · dot voting · RICE · timer ·
live cursors · undo / redo · export / import · print to PDF.

## Add another administrator
Firebase console → Realtime Database → Data → `admins` → add child `<e-mail with , instead of .>` = `true`.

## Beta testers (7-day access) and feedback
- Administration → New workspace → access period **7 days**. Everyone invited to it gets access that
  closes automatically after 7 days (enforced by the security rules). Use **+7 days** to extend or **Remove limit**.
- The invitation message includes the end date and the feedback link (`/feedback/`).
- Testers can answer the form from the **📣 Feedback** button on any board, from "My boards" or at `/feedback/`.
- Results: Administration → **Tester feedback** (responses, satisfaction, ease of use, NPS, roles, features) → **Export CSV**.

## Beta launch page (hidden)
- `beta/` is a one-page launch site with a sign-up form (full name, e-mail, role). It is **not linked** in the
  navigation – share the link directly: `https://cmcollaborator.com/beta/` (`?lang=pt` for Portuguese).
- Sign-ups are stored in `signups/<e-mail>` (one per e-mail; anyone can create, only admins can read).
- Administration → **Beta sign-ups**: choose the workspace, **Give 7-day access** per person or **Invite all pending**
  (opens an e-mail with everyone in BCC), **Export CSV**.

## Plans, customers and the app
- **Anyone can sign in** (Google or e-mail link) and gets the **Free** plan: 1 own workspace, 3 boards, 2 invited people.
  They create workspaces from "My workspaces" and manage people at `admin/` (owner view – only their own workspaces).
- **Administrator → Plans & licences**: give a customer `Pro`, `Team` or `Enterprise`, number of seats and end date
  (stored in `plans/<e-mail>`; only admins can write it). Limits live in `assets/js/plans.js`.
- **Pricing page**: `pricing/` (USD). Checkout buttons currently e-mail the request; they will open Paddle / app-store checkout.
- **Installable app (PWA)**: `manifest.webmanifest` + `sw.js` – "Add to Home screen" on Android/iPhone.
