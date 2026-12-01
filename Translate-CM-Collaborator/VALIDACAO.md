# Validação da correção linguística

Data: **01/12/2026**. Base de implementação: arquitetura documentada em `dafc730`.

Nova revisão após `8775da0`: ver [REVISAO-UX-IDIOMAS.md](REVISAO-UX-IDIOMAS.md). A suíte unitária passa a nove testes e a regressão adicional cobre quatro idiomas × duas larguras, dez secções administrativas ITSM, feedback acessível, contexto de duas empresas e progresso SST. Estes ensaios são controlados com mocks, sem operações em dados de clientes.

Verificação pós-publicação do PR #1: acrescentada a tradução do placeholder da pesquisa e tradução do rótulo de estado no momento da apresentação, sem alterar o identificador do estado ou o conteúdo do chamado. A regeneração dos catálogos também normaliza CRLF/LF para funcionar após checkout no Windows.

## Verificações locais realizadas

| Verificação | Evidência / resultado |
| --- | --- |
| Preferência PT-BR, PT-PT, EN, ES | Suite de UI percorreu os quatro idiomas, com dados fictícios e serviços externos bloqueados |
| ITSM | Navegação nas secções, criação de mudança aberta sem envio, título completo, seletor com quatro opções, rótulos conhecidos sem retorno indevido a PT |
| Planning | Relatório executivo ES sem as expressões PT que motivaram a correção |
| Colaboração | Post-it fictício `Nova mudança` preservado nos quatro idiomas; título `Salvar` não deve virar uma tradução |
| Administração | Área da empresa em ES; mensagens e pesquisa sem as expressões PT de regressão |
| SST | Nome do workspace preservado, inclusive em PT-PT; orientação anual ES sem frase PT |
| Guia e ativação de avisos | Cabeçalho em cada idioma; sem submissão do formulário de ativação |
| Internacionalização unitária | 8 testes de regressão: quatro escolhas, identificadores invariantes, cobertura das chamadas `L/LL`, gramática, atributos, conteúdo protegido e contrato CSV |
| Domínio raiz / responsividade | Suite existente passou em desktop 1366 e iPhone 13/390, sem erros, sem rolagem horizontal nas páginas cobertas e sem pedidos ao caminho legado |
| Motores | Suites de simulação empresarial, simulação de projetos e núcleo ITSM executadas para detetar regressão de regras |

Os testes de UI não usaram contas, mensagens ou dados de clientes. O ensaio de origem do site utiliza mocks; não é teste de entrega de e-mail, pagamento ou sincronização API. A suite de idiomas verifica texto conhecido e fluxos amostrados; não é certificação de revisão nativa integral.

## Critérios que devem acompanhar futuras alterações

1. Zero chave literal `L/LL` sem entrada ES nos módulos compartilhados verificados.
2. Identificadores de workflow e prioridade iguais antes/depois de trocar idioma.
3. Campos `name`/`value` e dados do cliente sem tradução implícita.
4. Tradução de fragmentos HTML incompletos não pode consumir ou reescrever atributos dinâmicos.
5. Nomes de colunas do modelo SLA continuam a ser exportados no contrato que o importador reconhece.
6. O build não contém `Translate-CM-Collaborator/`, testes, documentação interna ou dados de auditoria.

O estado da publicação e o commit integrado constam do histórico Git/PR; não confundir validação local com publicação concluída.
