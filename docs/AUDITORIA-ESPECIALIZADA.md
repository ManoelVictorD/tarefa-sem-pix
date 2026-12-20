# Auditoria especializada - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 20/12/2026 (aprovado em 19/12/2026, row 3839), sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Detalhe em `docs/AUDITORIA-NASCIMENTO.md`. Auditor que reprova corrige e re-verifica na mesma passada.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Escada do golpe em degraus ameixa/coral (`#efe9fb`, `#241433`, `#5b2a86`, `#d94f1e`, `#1e6b4a`, degraus ascendentes decorativos, faixa TRABALHO NÃO COBRA PIX) contra o modelo de postagem do lote anterior: diferenciação estrutural, anti-padrão IA ausente, paleta Armadaine proibida em teste, sem logo de empresa imitado, resíduo do modelo só na lista de proibidos do teste estático |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (inicial + resultado) olhados; rubrica: zero sobreposição, zero corte, zero overflow horizontal no gate visual |
| AUD-03 UX/navegação | PASSA | Percurso contar o que viu, degrau, sinal por sinal, roteiro de saída, salvar/abrir exercitado no console-check; estados carregando (skeleton aria-busy), vazio com próxima ação e erro com recuperação testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core 0 violações critical/serious nos 3 viewports (inicial + resultado); performance JS+CSS gzip 12,0 KB (teto 15 KB), HTML gzip 3,8 KB (teto 6 KB), CLS 0,0164 |
| AUD-05 Front-end | PASSA | Console zero no fluxo completo, zero innerHTML e zero fetch (travas em teste), 104 testes verdes, coverage 100/100/100/100, UI abaixo de 500 linhas, payload XSS como texto |
| AUD-06 Back-end | N/A | Superfície inexistente: sem servidor, API, banco, login ou pagamento (PWA estático 100% local); validação no núcleo puro com testes adversariais e fuzz |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem integração cliente-servidor; contrato interno de exportação JSON validado na importação com round-trip testado |
| AUD-08 Arsenal/referências | PASSA | Referência, decisão e evidência em `docs/ARSENAL-2026-12-20.md` (escada ameixa/coral, tokens, axe/Playwright/Stryker, fontes Febraban/Banco Central) |
| AUD-09 Cético independente | PASSA | Refutação registrada em `docs/AUDITORIA-NASCIMENTO.md`: bordas de domínio/canal/urgência/cobrança reexecutadas, XSS vira texto, importação gigante recusada, URL forjada ignorada, canário A49 plantado e conferido por leitura (URL nunca acessada) |

## Correção AUD-01 - 2026-12-20 (auditoria especializada das 05:30)

AUD-01 reprovou bloqueante na folha de contato comparativa: semelhança de assinatura 0,906 com o par nomeado na auditoria, mesmo esqueleto de formulário de conferência em cartão estreito (hero em card, links de navegação, seção numerada, campo de endereço, radios), diferença sobretudo de paleta e título. Correção na mesma passada, sem tocar no outro repo: a composição foi redesenhada a partir da metáfora do domínio. A escada do golpe virou a estrutura da página: topo escuro em largura total com os quatro degraus reais da escada (isca, Pix, Pix maior, saque que nunca vem), navegação como trilho lateral de degraus, cada uma das nove perguntas como degrau com espelho numerado que sobe até o pico (a escada do ganho) e desce para a saída, salvos como patamar e fontes como base escura com itens em degraus. Produto, regras, conteúdo, ids e valores de formulário intactos. Regressão nomeada em `tests/static.test.js` ("regressão AUD-01 20/12/2026") trava a composição: quatro degraus no topo, trilho de três degraus, posições dos degraus do formulário [0,1,2,3,4,5,4,3,2] e ausência do esqueleto anterior.

| Auditor | Veredito | Evidência da correção |
|---|---|---|
| AUD-01 Design/personalidade (A98) | PASSA | Esqueleto novo nascido da metáfora (escada como estrutura, não enfeite); screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844, inicial e resultado, olhados; semelhança anterior era de composição e foi removida na composição |
| AUD-02 Layout visual (A99) | PASSA | Screenshots dos 3 tamanhos olhados (inicial, resultado e página inteira): zero sobreposição, zero corte, zero overflow horizontal; rótulo do espelho que quebrava no meio da palavra corrigido e reconferido |
| AUD-03 UX/navegação (A100) | PASSA | Trilho de degraus como navegação principal, percurso subir conferindo, veredito, descer; teclado-check ok (38 focáveis em ordem natural, skip link e foco presentes) |
| AUD-04 Acessibilidade/performance (A101) | PASSA | Axe-core 0 violações critical/serious nos 3 viewports (inicial + resultado); performance JS+CSS gzip 12,8 KB (teto 15 KB), HTML gzip 4,2 KB (teto 6 KB), CLS 0 |
| AUD-05 Front-end/console (A102) | PASSA | Console zero no fluxo completo; lint, typecheck e format-check verdes; 106 testes com coverage 100/100/100/100; fuzz 4000 iterações ok |
| AUD-06 Back-end/segurança (A103) | N/A | Superfície inexistente: sem servidor, API, banco, login ou pagamento (PWA estático 100% local), inalterado nesta correção |
| AUD-07 Full-stack/contratos (A104) | N/A | Superfície inexistente: sem integração cliente-servidor; contrato de exportação JSON inalterado e testado |
| AUD-08 Arsenal/referências (A105) | PASSA | Metáfora do domínio (escada do golpe, Febraban) aplicada como decisão de composição com evidência visual; identidade ameixa/coral mantida, sem paleta de outro projeto |
| AUD-09 Cético independente (A106) | PASSA | Re-verificação tentando refutar: ids, nomes e valores do formulário conferidos intactos por teste e fluxo do exemplo (veredito PARE, salvar e abrir no console-check); baselines visuais novas adotadas só depois de olhar os screenshots |
