# Changelog

Formato baseado em Keep a Changelog e versionamento SemVer. Mudança sem registro aqui é defeito.

## [Não lançado]

### Adicionado

- Performance de campo e quadros longos, fronteira de erro acessível, runbook com alerta por taxa de queima, documentação nos quatro modos, canal de release com verificação de atestação e conferência de links no CI.

## Correção AUD-01 - 2026-12-20

- Composição redesenhada a partir da metáfora da escada do golpe: topo escuro em largura total com os quatro degraus da escada, navegação em trilho de degraus, cada pergunta como degrau que sobe até o pico e desce para a saída, salvos como patamar e fontes como base escura. Produto, regras e conteúdo intactos; regressão nomeada em `tests/static.test.js` e baselines visuais refeitas após olhar os screenshots nos 3 tamanhos.

## 1.0.0 - 2026-12-20

Nascimento completo (lote GitHub 20/12/2026, aprovado em 19/12/2026):

- Verificação guiada local do golpe da tarefa e do falso emprego (Febraban, conferido em 13/12/2026; falso emprego mai/2026): site da plataforma (encurtador, página gratuita, domínio próprio), canal da proposta, promessa de ganho, pedido de Pix, beneficiário, escada do ganho pequeno e do saldo travado, valor e pressões do golpe (nome de empresa conhecida, pedido de senha/código/documento, promessa de saque maior, prints e pressão no grupo), com fonte e data em cada regra.
- Veredito no degrau (PARE / CONFIRA / SEM SINAIS DO GOLPE DA TAREFA), roteiro de saída passo a passo e bloco "se já pagou" (MED em até 80 dias, boletim de ocorrência, troca de senhas, não pagar para recuperar).
- Identidade própria: escada do golpe em degraus, fundo lavanda `#efe9fb`, tinta ameixa escura `#241433`, ameixa `#5b2a86`, coral `#d94f1e`, verde de saída `#1e6b4a` e degraus ascendentes decorativos.
- PWA offline, tudo local; conferências salvas no aparelho com export/import JSON, resumo copiável e impressão. O site conferido nunca é acessado; a página nunca pede senha, CPF ou cartão.
- Piso de nascimento: coverage com threshold medido, mutação agendada com break, axe, regressão visual 3 viewports, performance budget, frescor de dados com validade, zero innerHTML, gate visual completo, canário A49 plantado e auditoria AUD-01 a 09.
