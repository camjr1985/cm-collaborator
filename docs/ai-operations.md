# Operação da IA dos quadros

A IA usa Firebase AI Logic com Gemini Developer API, no projeto Firebase configurado em `assets/js/config.js`. O login do facilitador controla o acesso ao quadro; não seleciona uma assinatura pessoal do Gemini.

## Domínio e App Check

O provedor é reCAPTCHA Enterprise, apresentado nos consoles atuais como Fraud Defense, com chave Website / Score. A chave do código deve coincidir com a chave registrada para a aplicação web em Firebase App Check.

Ao mudar o domínio do site, conferir também a lista de domínios da chave no Google Cloud. Os domínios autorizados do Firebase Authentication são uma configuração diferente. Cadastrar o domínio de produção pretendido, mantendo a verificação de domínio e o App Check ativos.

Em 14/12/2026, foi reproduzido `appCheck/recaptcha-error`, seguido de HTTP 401 `Firebase App Check token is invalid`. A chave aceitava apenas `camjr1985.github.io` e `localhost`. Foi acrescentado `cmcollaborator.com` e o salvamento foi confirmado no console. Não houve mudança de DNS, regras de dados, plano de faturamento ou chave.

Depois de salvar uma mudança de domínio, recarregar a página antes de testar. Um token recusado antes da mudança não comprova o estado atual.

## Sobrecarga e quota

O erro HTTP 429 com razão `GEMINI_DEVELOPER_OVERLOADED` indica sobrecarga temporária. O assistente tenta o próximo modelo já configurado. Se nenhum modelo responder, mostra a mensagem de sobrecarga. Pedidos recusados por quota, autenticação ou App Check não acionam esse fallback.

O contador local de pedidos só aumenta depois de uma resposta processada com sucesso. Ele é um limite da interface, não uma medição da quota do provedor.

## Testes

`node --test tests/ai.test.js` verifica a seleção de modelos, classificação dos erros e contagem com um provedor simulado. Esses testes não verificam a configuração real do projeto Google.

No navegador, testar primeiro **Construir quadro** com cenário fictício e conferir a prévia, sem inseri-la num quadro de equipa. Esse pedido usa o título do quadro e os campos do formulário. **Analisar resultados** envia textos, áreas, votos e comentários ao Google Gemini; usar dados reais apenas com autorização adequada.

Uma resposta bem-sucedida deve aparecer na prévia e incrementar o contador uma vez. Inserir a prévia é uma ação separada que grava objetos no quadro.
