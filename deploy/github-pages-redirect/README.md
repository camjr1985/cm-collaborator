# GitHub Pages → cmcollaborator.com (redirect only)

Estado vigente desde **01/12/2026**: produção em https://cmcollaborator.com, hospedada no Cloudflare Pages, projeto `cm-collaborator`, integrado diretamente à `main` de `camjr1985/cm-collaborator`.

O GitHub Pages continua publicando a `main` para redirecionar os acessos antigos:
`/cm-collaborator/<path>?<query>#<hash>` → `https://cmcollaborator.com/<path>?<query>#<hash>`.

O fluxo ativo está no início de `assets/js/config.js` e nos scripts do `<head>` de `index.html`, `itsm/agente.html` e `mentoring/**`. Preservar caminho, query e hash. **Não remover; manter até pelo menos junho de 2027.**

Esta pasta contém artefatos auxiliares de redirecionamento (`index.html`, `404.html`, `sw.js`). Seu `sw.js` limpa caches `cmcollab-*` e cancela o registro do service worker antigo quando esses artefatos são utilizados. Eles não substituem o frontend da `main`: o Cloudflare Pages também publica essa branch. A pasta é excluída de `dist/`.

Não alterar as regras de redirecionamento da Cloudflare, DNS, SSL, domínio ou e-mail. Ver [arquitetura vigente](../../docs/arquitetura.md).
