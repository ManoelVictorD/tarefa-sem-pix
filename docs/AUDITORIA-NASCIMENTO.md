# Auditoria de nascimento - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 20/12/2026 (aprovado em 19/12/2026, row 3839). Vereditos sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Auditor que reprova corrige e re-verifica na mesma passada.

## AUD-01 Design/personalidade - PASSA

Identidade atribuída: escada do golpe em degraus, fundo lavanda `#efe9fb`, tinta ameixa escura `#241433`, ameixa `#5b2a86`, coral `#d94f1e`, verde de saída `#1e6b4a`, degraus ascendentes decorativos, seções como degraus numerados, faixa TRABALHO NÃO COBRA PIX. Folha de contato contra os vizinhos recentes: o modelo do lote anterior tinha linguagem de postagem em papelão com picote tracejado; aqui a página é uma escada lavanda/ameixa que sobe degrau a degrau para o Pix, com faixa coral grossa e veredito como degrau largo. Diferenciação estrutural, não troca de cor: sem picote, sem barras decorativas, sem grade de cards, sem gradiente. Paleta Armadaine ausente por trava em teste; nenhum logo ou marca de empresa imitado. Resíduo do modelo conferido por grep: só a lista de termos proibidos do teste estático cita o modelo.

## AUD-02 Layout visual - PASSA

Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (inicial + resultado do exemplo de golpe; baselines em `tests/visual/`) **olhados** um a um: zero sobreposição, zero corte de texto/botão, zero overflow horizontal (reprovado por script), degrau do veredito legível nos três, selos de sinal sem encostar no título, degraus decorativos sem invadir o texto. Português conferido no render, sem travessão em nenhum material.

## AUD-03 UX/navegação/responsivo - PASSA

Tarefa principal executada: contar o que viu (site, canal, promessa, pedido, beneficiário, escada, valor, pressões, já pagou) até o degrau do veredito, sinal por sinal, roteiro de saída e salvar/abrir salvo (console-check percorre exemplo, salvar, abrir). Exemplo de golpe em um toque. Erro de preenchimento volta com lista legível, sem beco sem saída. Mobile não é desktop encolhido: cabeçalho escada empilha, botão ocupa a largura, alvos de 44px ou mais.

## AUD-04 Acessibilidade/performance visual - PASSA

Axe-core no Chromium real, 3 viewports x tela inicial e resultado, zero violação critical/serious e nenhuma regra desligada (contraste incluído). Rótulos/`fieldset`+`legend` em todos os campos, `aria-live` no resultado, foco visível, toque de 44px ou mais, `prefers-reduced-motion` respeitado (sem animação). Performance medida: JS+CSS gzip 12,0 KB (teto 15 KB), HTML gzip 3,8 KB (teto 6 KB), CLS 0,0164 (teto 0,1), carregamento local dentro do teto de 3 s, `scripts/performance-budget.mjs`.

## AUD-05 Front-end - PASSA

Estado derivado do núcleo puro `avaliar()`; salvos relidos do storage a cada renderização. Zero `innerHTML` (trava + teste), zero `fetch` (o site conferido nunca é acessado, travado em teste), zero mensagem de console no fluxo completo (A39), arquivos de UI abaixo de 500 linhas. Erro de storage/clipboard/importação degrada com mensagem, sem tela branca. 104 testes verdes, coverage linhas 100 / branches 100 / funções 100 / statements 100 com thresholds ratchet.

## AUD-06 Back-end - N/A por superfície inexistente

Sem servidor, API, banco, login ou pagamento: PWA estático 100% local. A validação que existiria no servidor vive no núcleo puro com testes adversariais e fuzz de 4000 iterações.

## AUD-07 Full-stack - N/A por superfície inexistente

Sem integração cliente-servidor. O contrato interno (JSON de exportação) é validado na importação com round-trip testado e descarte de campo estranho.

## AUD-08 Arsenal/referências - PASSA

Cadeia referência, decisão e evidência em `docs/ARSENAL-2026-12-20.md`: escada em degraus para a identidade; tokens para `:root`; axe/Playwright/Stryker para os gates; Febraban/Banco Central para regras com fonte+data. Sem bolha temática: o produto é antifraude de tarefa e falso emprego para pessoa comum, fora do eixo IA/LGPD/Cybersecurity como vitrine.

## AUD-09 Cético independente - PASSA

Refutação tentada sobre a evidência bruta: proposta limpa completa não marca PARE; cada pedido de Pix, canal e escada de golpe sozinhos marcam PARE; link encurtado é grave e página gratuita pede conferir; sufixo disfarçado `empresa.com.br.evil.exemplo` não passa como domínio próprio; valor com pedido é grave e sem pedido pede conferir; XSS em rótulo salvo vira texto; importação gigante recusada antes de ler; parâmetro de URL forjado ignorado; canário A49 plantado em 20/12/2026 e conferido por leitura de arquivo (URL nunca acessada). Nenhuma ressalva restante no nascimento.
