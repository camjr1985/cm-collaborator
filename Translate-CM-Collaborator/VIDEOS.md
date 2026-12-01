# Vídeos da página inicial por idioma

Implementação de 01/12/2026, após a PR3. O seletor de idioma da página inicial passa a escolher também os vídeos. A escolha de inglês é **inglês britânico**; espanhol é **espanhol de Espanha**, conforme aceitação do responsável pelo produto.

| Interface | Media | Narração |
| --- | --- | --- |
| PT-BR (`pt`) | Cinco MP4 originais e dois vídeos YouTube já existentes | Conteúdo anterior preservado; não afirmar que já tem transcrição revista |
| PT-PT (`pt-pt`) | `media/modulos/pt-PT/` | Matilde, voz sintética pública nativa pt-PT |
| ES (`es`) | `media/modulos/es-ES/` | Pelayo, voz sintética pública nativa es-ES |
| EN (`en`) | `media/modulos/en-GB/` | Prudence, voz sintética pública nativa en-GB |

São 15 apresentações de módulos e três apresentações gerais. Cada apresentação geral reúne os cinco módulos no mesmo idioma. Não se trata de tradução literal dos MP4 anteriores: são novas apresentações curtas com duas capturas reais da aplicação por módulo e roteiro próprio. As imagens foram capturadas em produção em workspaces de teste fictícios, após a PR3. Conteúdo guardado de teste mantém a língua original, tal como os dados de utilizadores; não o traduzir por manipulação do DOM.

## Comportamento

- `assets/js/home-videos.js` lê `MB_VARIANT` e o catálogo `media/modulos/locales.json`; troca áudio, poster, nome acessível e transcrição em conjunto.
- O seletor comum já recarrega a página e guarda a preferência. O player anterior é pausado imediatamente; o novo começa parado. Não se mantém o tempo de reprodução entre vídeos com durações diferentes.
- Apenas um player HTML5 toca de cada vez. Os MP4 usam `preload="none"`; não descarregar as seis apresentações por abrir a página.
- Fora de PT-BR, os embeds YouTube originais não são carregados. A secção inicial mostra a apresentação geral localizada, com descrição que corresponde ao novo conteúdo.
- A transcrição está em `details` abaixo de cada vídeo. A ligação VTT permite reutilizar as legendas. Os MP4 novos já têm legendas incorporadas; não adicionar uma faixa `track default` por cima sem gerar primeiro uma versão sem legendas incorporadas.
- Se o catálogo falhar, mostrar erro e repetição no idioma selecionado, sem reproduzir áudio PT-BR como fallback. Falha de um MP4 mostra recuperação; após carregar novamente com sucesso, repor transcrição e informação de áudio.
- A marcação `.no-i18n` protege texto editorial que já está no idioma correto; nunca usar o tradutor de fragmentos sobre a transcrição completa.

## Assets e manutenção

Em cada pasta regional: `colab`, `planning`, `itsm`, `sst`, `game` e `overview`, cada um com MP4, JPG, SRT, VTT e TXT. O catálogo contém URLs relativos e a transcrição para apresentação segura com `textContent`.

Vídeo: H.264, yuv420p, 1920 × 1080, 24 fps, AAC. Os ficheiros individuais estão abaixo de 25 MiB. A apresentação geral concatena exports compatíveis; os seus tempos de legendas usam a duração medida de cada clip. Os vídeos não são pré-carregados no service worker nem fazem parte do cache do shell.

A origem editorial, narração completa, tempos por carácter/palavra, scripts de montagem, hashes e relatórios detalhados permanecem no projeto local de produção. Não copiar essa pasta inteira para o site: incluir apenas os exports e ficheiros públicos descritos acima. Nunca publicar URLs temporários da síntese ou dados de conta do serviço.

Para atualizar um vídeo: rever o roteiro e a captura, gerar/exportar novamente, rever o áudio e as legendas, atualizar MP4/poster/SRT/VTT/TXT/catálogo no mesmo commit e versionar os assets para evitar mistura de versões. Preservar os contratos PT-BR existentes. O cache do shell desta entrega é `cmcollab-v64-localized-videos`.

## Verificação

`BASE=http://localhost:8766 node tests/home-videos.ui.mjs` com Playwright disponível (`PW` pode indicar o runtime local).

O teste verifica as três línguas novas em desktop e 390 px, seis players por idioma, correspondência de transcrição e ficheiros, reprodução real de MP4, pausa entre players, ausência de autoplay, preferência após reload, regresso a PT-BR e falhas/recuperação do catálogo e do MP4. Tráfego externo é bloqueado; esta suíte não depende de contas nem escreve no Firebase.

Executar também os checks de `AGENTS.md`: build, catálogos, internacionalização, regressão de idiomas, smoke da raiz e núcleos de regras. Conferir o preview da branch antes de integrar.

## Alcance da revisão editorial

Tempos derivados da síntese efetiva, sem distribuir palavras uniformemente pela duração. Houve validação de equivalência do texto aos caracteres devolvidos, geometria, descodificação integral, áudio presente e revisão visual de ambas as cenas de cada vídeo. Isto não equivale a uma audição integral independente por falantes nativos. A narração PT-PT recebeu apreciação positiva do responsável pelo produto. O catálogo es-ES não certifica uma cidade; não anunciar sotaque de Madrid especificamente.

Não foram gerados avatares nem clonadas vozes. A primeira síntese ES falhou com HTTP 502; só foi repetida após autorização, e a segunda devolveu áudio válido. Os vídeos não comprovam execução de integrações API, cumprimento legal, eficácia pedagógica ou permissões do backend. Tutorial de instalação é uma entrega separada e depende de esclarecer se se refere à instalação/acesso da aplicação ou ao agente ITSM.
