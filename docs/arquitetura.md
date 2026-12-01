# Arquitetura de infraestrutura e segurança

**Vigência:** 01/12/2026. **Repositório:** [camjr1985/cm-collaborator](https://github.com/camjr1985/cm-collaborator).
Esta é a arquitetura operacional informada para a migração do domínio e a referência para trabalhos novos.
A migração muda a entrega do frontend; mantém o projeto Firebase, seus dados, suas regras e o deployment do notificador.

Desenho: [SVG](architecture/cm-collaborator-architecture.svg) · [fonte Mermaid](architecture/cm-collaborator-architecture.mmd) · [pasta de arquitetura](architecture/).

![Arquitetura vigente](architecture/cm-collaborator-architecture.svg)

## Componentes e responsabilidades

| Componente | Configuração vigente | Responsabilidade |
| --- | --- | --- |
| GitHub | `camjr1985/cm-collaborator`, branch de produção `main` | Fonte do frontend e documentação; integração direta com Cloudflare Pages |
| Cloudflare Pages | Plano gratuito, projeto `cm-collaborator` | Build e hospedagem estática na raiz do domínio; deploy de produção e previews |
| Domínio e DNS | Cloudflare, conta do Carlos | `cmcollaborator.com` e `www.cmcollaborator.com`; SSL Full (strict), Always Use HTTPS |
| Navegador / PWA | HTML, CSS, JS, `config.js`, `sw.js` | Interface, navegação relativa, configuração central de marca/site e cache do shell |
| Firebase Authentication | Projeto `cm-collaborator` | Autenticação; domínios autorizados listados abaixo |
| Firebase Realtime Database | Mesmo projeto e regras existentes | Persistência, sincronização e autorização de acesso aos dados |
| Google Apps Script | `notifier/Code.gs`; versão 20 no deployment existente | Notificações por e-mail; base de links em `CFG.site` |
| GitHub Pages legado | Publicação da `main` | Compatibilidade de links antigos por redirecionamento para a produção atual |

Não usamos Bitbucket. `bitbucket-pipelines.yml` é um arquivo legado, excluído do pacote público; não é a fonte de configuração do deploy vigente.
O frontend estático não substitui a autorização do Firebase. Ocultar controles na interface não concede nem revoga acesso no banco.

## Fluxos de publicação e acesso

1. Push na `main` dispara o build no Cloudflare Pages e publica **https://cmcollaborator.com**, sem prefixo de caminho.
2. Push em outras branches produz preview em `<branch>.cm-collaborator.pages.dev`. Conferir o preview de mudanças grandes antes do merge na `main`.
3. Build configurado: `bash scripts/build-dist.sh dist`. Diretório de saída: `dist`.
4. O navegador obtém o frontend do Pages e acessa Firebase Auth e Realtime Database conforme a configuração e as regras existentes. O Pages hospeda arquivos estáticos; não executa `Code.gs`.
5. O notificador executa no Google Apps Script e envia e-mails com links baseados em `CFG.site = "https://cmcollaborator.com/"`. Toda alteração no arquivo exige publicar uma **nova versão no mesmo deployment**.

### Limite do pacote público

`scripts/build-dist.sh` exclui `notifier/`, `tests/`, `docs/`, `scripts/`, `deploy/`, `database.rules.json`, `*.md`, metadados Git, `node_modules/`, a própria saída e o pipeline legado do Bitbucket.
Desenhos ficam em `docs/architecture/`, disponíveis pelo GitHub e fora do site publicado. Incluir qualquer nova pasta interna nas exclusões antes de publicar.

`_headers` define `Cache-Control: no-cache` para `sw.js` e páginas HTML, permitindo revalidação nas atualizações. O service worker continua responsável pelo cache do shell da aplicação.

## Domínio, transporte e Firebase

- Produção: `https://cmcollaborator.com` (raiz).
- `www.cmcollaborator.com` redireciona com **301** para a raiz, preservando **caminho e query**.
- Domínio e DNS pertencem à conta Cloudflare do Carlos; SSL **Full (strict)** e **Always Use HTTPS** estão na configuração vigente.
- **Não alterar** DNS, SSL, regras de redirecionamento, registro do domínio ou e-mail (**MX/SPF/DMARC**).
- Firebase Auth autoriza `cmcollaborator.com`, `www.cmcollaborator.com`, `cm-collaborator.pages.dev` e `camjr1985.github.io`. Essa lista não implica autorização automática de cada hostname de preview; verificar o fluxo de autenticação quando necessário, sem presumir wildcard.
- Dados e regras do Realtime Database permanecem inalterados pela migração. Este documento não autoriza migração de dados nem publicação de novas regras.

## Compatibilidade do endereço antigo

GitHub Pages continua publicando a `main` para manter este fluxo:

```text
https://camjr1985.github.io/cm-collaborator/<caminho>?<query>#<hash>
  → https://cmcollaborator.com/<caminho>?<query>#<hash>
```

Preservar o redirecionamento no início de `assets/js/config.js` e os scripts no `<head>` de `index.html`, `itsm/agente.html` e `mentoring/**`.
Esses scripts mantêm **caminho, query e hash**. Não remover: a compatibilidade deve existir **até pelo menos junho de 2027**.
`deploy/github-pages-redirect/` contém os artefatos auxiliares do legado; sua existência não muda o build do Cloudflare Pages nem autoriza substituir o conteúdo da `main` por uma página de redirecionamento.

## Contrato para código novo

| Necessidade | Regra |
| --- | --- |
| Navegação interna | Caminhos relativos, como `../planning/?id=…`; sem URL absoluta do site no código novo |
| E-mail, instalador ou compartilhamento | Base em `window.CMCOLLAB_SITE`, definida em `assets/js/config.js`, ou `CFG.site` no notificador |
| Nome do produto | Ler `window.CMCOLLAB_BRAND`; não fixar no código |
| Página HTML nova | Carregar `assets/js/config.js` pelo caminho relativo correto e registrar service worker com caminho relativo |
| Release da aplicação | Incrementar `CACHE` de `sw.js`; referência da migração: `cmcollab-v60-redirect-old`, próxima v61 ou maior conforme a `main` |
| Alterar assets compartilhados | Ao mudar `admin.js`, `i18n.js`, `config.js`, `hub.js`, `modules.js` ou `type.css`, incrementar `?v=` nas tags `<script>`/`<link>` das páginas afetadas |
| Alterar `Code.gs` | Publicar uma nova versão no deployment existente; referência da migração: versão 20 |
| Nova pasta interna | Excluir em `scripts/build-dist.sh` e conferir que não entrou em `dist/` |

As URLs literais neste documento descrevem infraestrutura. No código, os pontos centrais de configuração e os redirecionamentos legados existentes devem ser preservados.
Atualizações exclusivamente documentais não mudam o shell publicado e não são uma release da aplicação.

## Verificação antes de concluir

Executar o build e manter o servidor local em um terminal:

```bash
bash scripts/build-dist.sh dist && python3 -m http.server 8766 -d dist
```

Em outro terminal, com Playwright e Chromium disponíveis:

```bash
BASE=http://localhost:8766 node tests/site-root.ui.mjs
node --test tests/game-engine.test.js
node --test tests/game-project-engine.test.js
node tests/itsm-core.test.js
```

O teste de UI cobre desktop de largura **1366** e **iPhone 13**. Critérios: zero erro, sem rolagem horizontal, nenhum pedido a `/cm-collaborator/` e service worker no escopo `/`.
O teste usa mock do Firebase; não comprova configuração de DNS, console Firebase ou deployment do Apps Script. Registrar separadamente falhas preexistentes e limitações do ambiente, sem declarar aprovação quando houver falha.

Para mudanças grandes na aplicação, trabalhar em branch e conferir `<branch>.cm-collaborator.pages.dev` antes do merge na `main`.
Antes de **cada push**, executar `git pull --rebase`, pois outras sessões também publicam. Resolver conflitos preservando o trabalho concorrente.
Autor dos commits: **Carlos Alexandre Marques Junior <camjr1985@users.noreply.github.com>**.
