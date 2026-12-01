# Regras obrigatórias do CM Collaborator

Aplicam-se a todo trabalho novo neste repositório. Arquitetura vigente desde 01/12/2026:
[docs/arquitetura.md](docs/arquitetura.md); desenho em [docs/architecture/](docs/architecture/).

- Produção na raiz de `https://cmcollaborator.com`, sem `/cm-collaborator/`. Cloudflare Pages gratuito, projeto `cm-collaborator`, integrado diretamente ao GitHub `camjr1985/cm-collaborator`; não usamos Bitbucket. `main` publica produção automaticamente; branches geram previews em `<branch>.cm-collaborator.pages.dev`.
- Build: `bash scripts/build-dist.sh dist`; saída `dist`. Arquivos internos nunca devem ser publicados. Preservar as exclusões de `notifier/`, `tests/`, `docs/`, `scripts/`, `deploy/`, `database.rules.json` e `*.md`; excluir novas pastas internas no script. Preservar `_headers` com no-cache para HTML e `sw.js`.
- Não alterar DNS, SSL, regras de redirecionamento, registro de domínio ou e-mail (MX/SPF/DMARC). A conta Cloudflare é do Carlos; Full (strict), Always Use HTTPS, `www` → raiz com 301 preservando caminho/query.
- Firebase Auth + Realtime Database, projeto `cm-collaborator`: a migração não altera dados ou regras. Domínios autorizados: `cmcollaborator.com`, `www.cmcollaborator.com`, `cm-collaborator.pages.dev`, `camjr1985.github.io`.
- Não introduzir URL absoluta do site no código novo. Navegação interna usa caminhos relativos (`../planning/?id=…`); links externos ao navegador usam `window.CMCOLLAB_SITE` (config.js) ou `CFG.site` (notificador). Nome do produto vem de `window.CMCOLLAB_BRAND`.
- Cada nova página HTML carrega `assets/js/config.js` pelo caminho relativo correto e registra o service worker com caminho relativo.
- Preservar o redirecionamento legado do GitHub Pages na `main`, o início de `assets/js/config.js` e os scripts no `<head>` de `index.html`, `itsm/agente.html` e `mentoring/**`. Preservar caminho/query/hash de `/cm-collaborator/` para a raiz atual. Não remover antes de pelo menos junho de 2027.
- Notificador: `notifier/Code.gs`, `CFG.site = "https://cmcollaborator.com/"`; referência da migração: versão 20 publicada. Qualquer alteração em `Code.gs` exige publicar nova versão no MESMO deployment; não criar outro deployment.
- Cada release da aplicação incrementa `CACHE` em `sw.js` (migração: `cmcollab-v60-redirect-old`; próxima: v61 ou maior conforme `main`). Ao alterar `admin.js`, `i18n.js`, `config.js`, `hub.js`, `modules.js` ou `type.css`, incrementar `?v=` nas tags `<script>`/`<link>` das páginas afetadas.
- Antes de concluir: `bash scripts/build-dist.sh dist && python3 -m http.server 8766 -d dist`; em outro terminal, `BASE=http://localhost:8766 node tests/site-root.ui.mjs` (desktop 1366 + iPhone 13, zero erro, sem rolagem horizontal, nenhum pedido a `/cm-collaborator/`); `node --test tests/game-engine.test.js`; `node --test tests/game-project-engine.test.js`; `node tests/itsm-core.test.js`.
- Para mudanças grandes na aplicação, criar branch e conferir `<branch>.cm-collaborator.pages.dev` antes do merge na `main`.
- Commits com autor `Carlos Alexandre Marques Junior <camjr1985@users.noreply.github.com>`. Executar `git pull --rebase` antes de cada push; integrar mudanças concorrentes sem sobrescrevê-las.
- Traduções: seguir [Translate-CM-Collaborator/README.md](Translate-CM-Collaborator/README.md). Nunca traduzir dados de utilizadores, identificadores ou contratos CSV por substituição global; `CMUI.literal` recebe apenas literais estáticos confiáveis.
- Ao alterar mensagens/idiomas: `node scripts/build-translations.cjs --check`, `node --test tests/i18n.test.js` e `BASE=http://localhost:8766 node tests/languages.ui.mjs`, além dos checks da arquitetura acima. Manter `Translate-CM-Collaborator/` fora de `dist/`.
