# Translate do CM Collaborator

Regras de tradução da interface, implementadas em **01/12/2026**. Esta pasta fica no GitHub e é excluída do site público por `scripts/build-dist.sh`.

Revisão após a nova varredura: [REVISAO-UX-IDIOMAS.md](REVISAO-UX-IDIOMAS.md). Inclui correções de rótulos ITSM, catálogo de modelos, inglês comercial, acessibilidade do feedback, jornada SST e contexto de Administração. O cache desta revisão é `cmcollab-v63-ux-language`; as referências v61 abaixo descrevem a primeira entrega.

Vídeos localizados e seleção pela língua da página inicial: [VIDEOS.md](VIDEOS.md). Esta entrega acrescenta 15 apresentações de módulos e três apresentações gerais, com áudio PT-PT/ES-ES/EN-GB, legendas e transcrições; preserva os vídeos PT-BR. Cache desta entrega: `cmcollab-v64-localized-videos`.

## Idiomas e responsabilidade

| Interface | Código interno | Formatação |
| --- | --- | --- |
| Português do Brasil | `pt` | `pt-BR` |
| Português de Portugal | `pt-pt` | `pt-PT` |
| Inglês | `en` | `en-GB` |
| Espanhol | `es` | `es-ES` |

A preferência pertence ao utilizador. `?lang=…` prevalece sobre a preferência guardada, que prevalece sobre o padrão PT-BR. Não fixar `MB_LANG = "pt"` num módulo. Idioma não muda permissões, país, moeda contratada, fuso de um SLA ou jurisdição. CAT, NR, eSocial, ANPD e LGPD continuam a identificar os contextos brasileiros existentes; traduzir a explicação não muda a regra de negócio.

## O que foi corrigido

- ITSM carrega os quatro idiomas, oferece o seletor e deixou de sobrescrever a preferência com português. Navegação, formulários, ajuda, estados, calendário, conhecimento, monitorização e configuração recebem traduções explícitas dos seus textos estáticos.
- Foram acrescentadas 350 entradas espanholas ao catálogo de compatibilidade, incluindo os relatórios do Planning, a gestão empresarial, conexões e orientação SST. Uma chave espanhola em falta deixou de devolver silenciosamente PT-BR.
- Frases completas PT-PT têm precedência sobre as substituições de vocabulário legadas. Foram corrigidos, entre outros, `Registe`, `Formação NR`, `Ajustar ao ecrã` e mensagens de orientação.
- PT-BR usa `Ajustar à tela`. Títulos de criação ITSM usam frases completas, como `Nova mudança` e `Nova requisição`, com género definido em cada idioma.
- Datas do ITSM usam `MB_LOCALE` na apresentação. O relógio de SLA mantém a configuração existente.
- O guia do agente e a ativação de avisos receberam seleção de idioma e tradução dos textos de documentação. Código, comandos e nomes de fornecedores permanecem identificáveis.
- Títulos de páginas recebem o idioma selecionado. Os conteúdos dinâmicos de SST foram protegidos contra a tradução automática do DOM.
- Cache do shell atualizado para `cmcollab-v61-translate`; referências aos assets afetados usam `?v=61`.

**Decisão comercial confirmada pelo responsável do produto:** a oferta inicial de 7 dias e a extensão posterior para 30 dias são intencionais. Esta correção linguística não muda preços, prazos, regras do trial ou a estratégia comercial.

## Onde editar

| Ficheiro | Finalidade |
| --- | --- |
| `spanish.psv` | Inglês de origem e tradução espanhola das chamadas legadas `L/LL` |
| `portuguese-source.psv` | Texto estático PT-BR de origem, EN, ES e frase PT-PT |
| `pt-PT.psv` | Frases PT-PT que prevalecem sobre o adaptador de vocabulário |
| `../assets/js/i18n-ui.js` | Catálogo de execução e tradução de fragmentos estáticos confiáveis |
| `../assets/js/i18n.js` | Preferência, seletor, dicionário legado e API `MBL/MBt` |
| `../assets/js/i18n-es.js` | Catálogo espanhol legado, preservado |
| `../assets/js/i18n-static-page.js` | Tradução de documentação explicitamente marcada como estática |
| `static-inventory.json` | Inventário inicial dos locais convertidos; não é prova de cobertura total nem lista de textos de clientes |

PSV usa `|` como separador; não colocar esse símbolo no texto sem ampliar primeiro o formato. Espaços nas extremidades são significativos em mensagens legadas concatenadas. `\n` representa uma mudança de linha dentro de uma entrada. Não colocar dados reais de clientes nesta pasta.

Após editar as tabelas:

```bash
node scripts/build-translations.cjs
node scripts/build-translations.cjs --check
node --test tests/i18n.test.js
```

O gerador atualiza as entradas editoriais e preserva as entradas de compatibilidade já existentes. Uma mensagem retirada precisa de limpeza explícita no catálogo e nos seus consumidores; não presumir que apagar uma linha remove todos os usos.

## Contrato de implementação

1. **Traduzir antes de inserir dados do utilizador.** `CMUI.literal()` só recebe literais confiáveis do código. Nunca recebe HTML já montado, `innerHTML`, resposta de IA, nomes, comentários, descrição, artigo ou importação de cliente.
2. Preservar `.no-i18n` nos conteúdos dinâmicos. No ITSM, Planning, Game e SST a renderização explícita resolve o idioma; retirar a proteção da raiz para “traduzir tudo” pode modificar a apresentação de conteúdos de clientes.
3. Na documentação, usar `i18n-static-page.js` apenas em páginas sem dados de utilizadores, com `data-cm-static-page`. O helper ignora `script`, `style`, `pre`, `code`, formulários e `.no-i18n`.
4. Nunca traduzir IDs de estados, tipos, categorias técnicas, caminhos Firebase, chaves de objetos, `name`, `value`, seletores, endpoints, tokens ou comandos executáveis. Traduzir o rótulo apresentado. Exemplo: o estado continua `new`, mesmo quando se apresenta `Nuevo`.
5. Os nomes de folhas e cabeçalhos do modelo de importação SLA são um contrato legado. Manter a exportação reimportável; mudanças nesse contrato exigem parser multilingue e teste de ida e volta. Mostrar esses nomes como código nas instruções.
6. Usar frases completas em ações com género, plural ou números. Não concatenar `Novo` com qualquer substantivo. Para novos contadores, usar `Intl.PluralRules` e mensagens completas por quantidade; manter parâmetros separados dos identificadores.
7. Uma chave espanhola ausente usa inglês como fallback técnico único. **Não é aceitável publicar uma chave nova sem espanhol:** o teste de cobertura bloqueia as chamadas literais `L/LL` dos módulos compartilhados. O fallback evita o retorno oculto ao português; não certifica completude de tradução.
8. Novas mensagens devem ter identidade estável e contexto claro. No legado, a frase inglesa ainda é a chave de `L/LL`; ao alterar essa frase, atualizar o catálogo e todos os consumidores no mesmo commit. Não adicionar mais substituições globais como solução para frases novas.

Exemplo seguro:

```js
const label = window.CMUI.literal('Responsável'); // literal do sistema
const html = '<label>' + label + '</label><span class="no-i18n">'
  + esc(person.name) + '</span>'; // nome preservado e escapado
```

Exemplo proibido:

```js
// NÃO traduzir HTML ou dados já preenchidos pelo utilizador:
window.CMUI.literal(renderedHTML);
window.CMUI.literal(customerComment);
```

## Guia editorial

| Conceito | PT-BR | PT-PT | EN-GB | ES-ES |
| --- | --- | --- | --- | --- |
| Pessoa que utiliza | usuário | utilizador | user | usuario |
| Grupo de trabalho | equipe | equipa | team | equipo |
| Ficheiro | arquivo | ficheiro | file | archivo |
| Superfície visível | tela | ecrã | screen | pantalla |
| Persistir alterações | salvar | guardar | save | guardar |
| Inserir registo | registrar | registar | register | registrar |
| Formação | treinamento | formação | training | formación |
| Pedido de serviço | requisição | pedido | request | solicitud |
| Alteração ITSM | mudança | alteração | change | cambio |

- Usar linguagem direta, com a ação no início do botão e mensagem de erro que explique a recuperação.
- Capitalização de frase; não colocar todas as palavras de um botão em maiúsculas.
- PT-PT tem frases próprias; não o apresentar como PT-BR com algumas palavras trocadas. O adaptador lexical permanece apenas por compatibilidade no texto legado ainda não migrado.
- Inglês e espanhol devem soar naturais, não ser tradução palavra a palavra. Nomes de marca, siglas, comandos e termos técnicos aprovados não são, por si só, mistura de idiomas.
- Rever rótulos, erros, placeholders, tooltips, nomes acessíveis, estados vazios, modais, relatórios e exportações. Não limitar a revisão à navegação.
- Não usar o idioma para converter valores monetários ou fazer equivalências legais.

## Validação de cada mudança

```bash
bash scripts/build-dist.sh dist
# Servir dist/ na raiz, em localhost:8766, num terminal separado.
BASE=http://localhost:8766 node tests/site-root.ui.mjs
BASE=http://localhost:8766 node tests/languages.ui.mjs
BASE=http://localhost:8766 node tests/language-followup.ui.mjs
node --test tests/i18n.test.js
node --test tests/game-engine.test.js
node --test tests/game-project-engine.test.js
node tests/itsm-core.test.js
```

`PW` pode apontar para uma instalação local de Playwright conforme o ambiente. As suites de UI usam Firebase mockado e bloqueiam serviços externos; não comprovam configuração de autenticação ou backend em produção. Ver [VALIDACAO.md](VALIDACAO.md).

Antes de integrar: preview da branch, verificar o texto visível no idioma escolhido e o conteúdo de cliente preservado. Incrementar o cache e as versões dos assets conforme `AGENTS.md`. Não alterar DNS, SSL, regras de dados ou o notificador por uma correção editorial.

## Limites e próximos controlos

- O teste verifica as jornadas e mensagens indicadas, não todas as combinações de dados, papéis, erros de rede ou integrações possíveis. Revisão profissional por falantes nativos continua recomendada para a terminologia especializada.
- Artigos, quadros, nomes e dados de demonstração já guardados não são reescritos automaticamente. Podem estar noutra língua por serem conteúdo, não interface.
- Vídeos MP4 com texto incorporado, PDFs e áudio não foram reeditados por esta alteração de interface. Legendas e transcrições devem ter fonte identificada, revisão auditiva, ficheiros por idioma e correspondência de versão; nunca inventar fala ou sincronização.
- Notificações emitidas pelo Apps Script têm ciclo de publicação próprio. Não declarar esses e-mails traduzidos sem uma alteração específica e testes do deployment correspondente.
