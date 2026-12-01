# Revisão de idiomas e fluidez — 01/12/2026

Base anterior: `8775da0b0959ef0b32cc9b443afd4137313bee7d`, após as PRs 1 e 2. A nova inspeção de produção percorreu 79 superfícies × quatro idiomas, com duas reproduções específicas adicionais. Capturas de leitura não equivalem a testes de gravação ou aprovação integral. Evidências brutas permanecem locais porque podem conter nomes de ambientes existentes; não as publicar no site nem neste repositório.

## Alterações desta PR

| Achado | Alteração | Critério de aceite coberto |
| --- | --- | --- |
| CM-01: ajuda SST sobrepõe a ação principal | Painel em fluxo normal, antes da aplicação, inicialmente recolhido; abertura explícita expande e posiciona a ajuda. Minimizar mantém foco; fechar devolve foco ao acionador | Abrir registo com ajuda expandida, desktop e 390 px, nos quatro idiomas |
| CM-02: instrução de Excel ES parcialmente PT | Catálogo do fragmento completo depois dos nomes de folhas | Instrução EN/ES correta e nomes de folhas legados intactos |
| CM-03: prioridades do SLA em PT no EN | Tradução no ponto de apresentação das prioridades na tabela, quadro e gráfico | Rótulo esperado na tabela; códigos P1–P4 permanecem iguais |
| CM-04: visita conclui convocação | Passo passa a descrever a exportação da lista e só conclui após acionar download com linhas | Visita e exportação vazia não concluem; exportação com pessoa fictícia conclui e persiste após reload |
| CM-05: inglês comercial literal | “Pricing and plans”, “NR training courses”, “task in your plan”, “workshop activities”, “Multiple boards per plan”; chaves dos outros idiomas migradas junto | Revisão das frases e regressão geral do carregamento/idioma |
| CM-06: títulos e sufixo do avatar | Títulos de modelos passam pela função de idioma; entradas ES para jornada do cliente, planeamento de sprint e demonstração do sistema. Sufixo do avatar localizado | Retrospectiva no catálogo ES/PT; nome do utilizador e post-it fictício não traduzidos |
| CM-07: escalas sem nome acessível de grupo | Pergunta como `aria-label`; extremos associados por `aria-describedby` com IDs únicos | Três grupos com pergunta e descrição nos quatro idiomas; seta seleciona próximo valor |
| CM-09: empresa errada no link do workspace | Resolve contexto com os workspaces/empresas já carregados para a conta; abre a secção do workspace; mostra contexto e seletor de empresa; trata hash desconhecido e mudanças de hash | Duas empresas sintéticas: link da segunda seleciona segunda; troca explícita funciona; link desconhecido não mantém a empresa anterior |
| CM-10: teste depende do catálogo | Novo teste com expectativas explícitas para os defeitos, dez subsecções ITSM e viewport móvel; guarda heurística também examina atributos e frases PT fora do catálogo | Teste unitário comprova deteção de frase nova sem chave no catálogo; oito combinações de UI |

A Administração continua a mostrar os workspaces já autorizados à conta; o seletor de empresa representa o contexto do plano/gestão da empresa, não um filtro de segurança. Não foram mudadas regras Firebase, permissões, planos ou dados persistidos. A correção de contexto também repara dois atalhos que procuravam `det-...` quando o elemento real usa `wsd-...`.

O estado `due-export-v1` é separado da antiga visita a `due`; esta não deve ser interpretada como prova de exportação. O download é uma ação do navegador, não envio de convocação por e-mail. A lista não é marcada como concluída por abrir a aba ou exportar uma lista vazia. O escopo de progresso continua local ao navegador/workspace, como antes; não é trilho de auditoria centralizado.

## Idioma e conteúdo

- Traduzir apenas rótulos de sistema; preservar nomes, tarefas, post-its, dados clínicos, IDs e contratos de ficheiros.
- Usar o catálogo editorial como fonte das novas traduções. Regenerar `i18n-ui.js`; não editar apenas o resultado gerado.
- `Scrum`, `Kanban`, `backlog`, `OKR`, `PI Planning` e `roadmap` podem manter-se como termos técnicos. Isso não autoriza conservar frases inteiras em inglês fora de contexto.
- A redação comercial EN usa inglês britânico. PT-PT tem frases próprias e não é validação jurídica de requisitos brasileiros como NR, CAT ou eSocial.
- A oferta inicial de 7 dias e a extensão posterior para 30 continuam uma decisão comercial; não foram alteradas.

## Testes e limites

`tests/language-followup.ui.mjs`: quatro idiomas × 1280/390 px, dez subsecções administrativas ITSM, preservação do contrato Excel, grupos de feedback, navegação por setas, título de modelo, sufixo do avatar, post-it preservado, duas empresas, link desconhecido e jornada SST com download vazio/preenchido e persistência. Usa Firebase mockado, dados fictícios e bloqueia tráfego externo. Não comprova autorização real entre tenants.

`tests/mixed-language.mjs` acrescenta uma heurística de resíduos PT independente da existência de uma chave no catálogo. Só deve ser aplicada a fixtures controladas: conteúdo legítimo de utilizadores pode estar em qualquer idioma. A heurística não é certificação linguística, e as expectativas explícitas dos fluxos continuam necessárias. A suíte legada agora inclui atributos visíveis `aria-label`, `placeholder` e `title`.

Executar os checks de `AGENTS.md`, incluindo `tests/languages.ui.mjs`, o novo `tests/language-followup.ui.mjs`, smoke de raiz, internacionalização unitária e os três núcleos de regras. O build exclui esta pasta e os testes. Preview da branch antes de qualquer merge; abrir uma PR não publica alterações na produção.

## Pendências que esta PR não encerra

**CM-08 — vídeos:** existem cinco MP4 de módulos sem faixas `track` no HTML. Não foram produzidas legendas nem transcrições nesta PR porque ainda falta transcrição fonte conferida com o áudio; texto e timestamps não podem ser inventados. Próxima entrega: inventariar versões/durações, rever a fala original, produzir VTT PT-BR/PT-PT/EN/ES, oferecer transcrição HTML e verificar sincronização. Só anunciar áudio traduzido se houver dublagem efetiva. Rever textos incorporados na imagem e PDFs separadamente.

Continuam pendentes: revisão humana integral por falantes dos idiomas, leitor de ecrã, dispositivos móveis reais, permissões em contas distintas, recuperação após falha de rede, colaboração simultânea, checkout, APIs e SLAs em execução. Os testes de viewport de 390 px desta PR são novos e controlados; não devem ser apresentados como uso em telemóvel real nem como certificação empresarial.

## Referências consultadas em 01/12/2026

- [Atlassian — Language and grammar](https://atlassian.design/foundations/content/language-and-grammar/): clareza e consistência editorial.
- [Miro — Board access rights](https://help.miro.com/hc/en-us/articles/360017572194-Board-access-rights): comunicar alcance e nível de acesso.
- [W3C — Focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html): referência de desenho para conteúdo sobreposto, sem alegar conformidade integral.
- [W3C — Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/): legendas sincronizadas e revisão humana.
