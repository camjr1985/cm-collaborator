# Participação por link num quadro (7 dias, sem cadastro)

Para aulas e oficinas: o professor libera **um quadro** para uma equipe por link. Os alunos abrem o link, informam só um nome e editam juntos durante 168 horas.

## Como funciona

| Peça | Onde | Quem grava |
| --- | --- | --- |
| `boardLinks/<quadro> = {token, created, by}` | Realtime Database | só o dono do workspace do quadro ou um administrador |
| `boardGuests/<quadro>/<uid> = {token, name, joined}` | Realtime Database | o próprio visitante, só com o token certo e dentro do prazo |
| Identidade do aluno | Firebase Auth anônimo, persistência da aba (`session`) | criada automaticamente, sem e-mail |

- `token`: 32 bytes aleatórios (`crypto.getRandomValues`), 43 caracteres base64url. Vai no fragmento do link (`#k=`), que não é enviado ao servidor web, e sai da barra de endereço assim que a página o lê.
- `created` e `joined` só aceitam o horário do servidor (`ServerValue.TIMESTAMP`; a regra exige `== now`). O prazo é `created + 604800000` (168 h).
- As regras de `boards/$board` (leitura), `boards/$board/data` (escrita) e `boards/$board/presence/$uid` aceitam o visitante só quando o token gravado em `boardGuests` é igual ao de `boardLinks` **daquele quadro** e o prazo não venceu. Trocar o ID na URL não dá acesso: cada quadro tem o seu token.
- O visitante não pode apagar o quadro (nó `boards/$board`), mudar título ou workspace (`info`), apagar o quadro inteiro de uma vez (`data` = null), ver ou alterar participantes, ler o token ou mexer no link.
- Abrir o link de novo não renova o prazo. Renovar = o professor gera um **novo** token (o anterior deixa de valer e `boardGuests` é limpo). Revogar = apagar `boardLinks/<quadro>` e `boardGuests/<quadro>`.
- Sessão aberta: a página acompanha `boardLinks/<quadro>/created` e o relógio do servidor (`.info/serverTimeOffset`); ao vencer, revogar ou renovar, desliga a conexão (`goOffline`) e mostra “O acesso desta atividade terminou. Fale com o professor.”. Os ouvintes do quadro também tratam o cancelamento por falta de permissão.
- Limite conhecido do Realtime Database: o servidor recusa toda nova leitura e gravação no instante do vencimento, mas um ouvinte já aberto num navegador adulterado só é reavaliado quando o token de autenticação é renovado (até ~1 h). O conteúdo continua protegido contra gravação.

## Arquivos

- `database.rules.json` – nós `boardLinks` e `boardGuests`; ramo de visitante em `boards`.
- `assets/js/auth.js` – `CMAuth.signInGuest()` e `CMAuth.isGuest()`.
- `assets/js/board.js` – painel “Participação por link” em Compartilhar; entrada do visitante (`guestEntry`, `guestJoin`, `guestWatch`, `guestEnded`).
- `assets/js/sync.js` – cancelamento dos ouvintes em tempo real.
- `assets/js/i18n.js`, `assets/js/i18n-es.js`, `assets/css/board.css`.
- Testes: `tests/board-guest-link.rules.test.cjs` (regras, simulador offline `tests/rtdb-rules-sim.cjs`) e `tests/board-guest-link.ui.mjs` (interface).

## Configuração necessária (uma vez)

1. Firebase Console → Authentication → Sign-in method → **Anônimo** → Ativar.
2. Firebase Console → Realtime Database → Regras: publicar o `database.rules.json` desta versão (antes, conferir se o texto publicado é igual ao da `main`).
