# Design - Tarefa Sem Pix

## Identidade atribuída (lote 20/12/2026)

**A escada do golpe como estrutura da página (redesenho AUD-01 de 20/12/2026).** A metáfora organiza a composição inteira, não enfeita um formulário: topo escuro em largura total com a escada desenhada em quatro degraus reais ascendentes (R$ 30 de isca, Pix de R$ 300, Pix maior ainda, saque que nunca vem), navegação como trilho lateral de degraus deslocados, cada pergunta do formulário como um degrau com espelho numerado que avança para a direita até o pico (a escada do ganho, em vermelho) e volta descendo para a saída verde, salvos como patamar e fontes como base escura no pé da escada, com os itens também em degraus. O veredito é o patamar do topo, com piso grosso na cor do veredito: vermelho quando é golpe, âmbar quando é conferir, verde de saída quando não há sinais. Cada sinal ganha seu próprio selo ("Sinal de golpe" / "Confira" / "Confere") e desce um degrau a cada item.

Nenhuma cor da paleta Armadaine (`#0A1628`, `#00D4B8`, `#FFB020`): trava em `tests/static.test.js`. Nenhum logo ou marca de empresa imitado: a escada é genérica, os degraus são decorativos e não codificam dado, e o aviso educativo declara que não há vínculo com empresa ou plataforma de tarefas. Nenhum layout de outro projeto: aqui não há grade de cards nem painel; é uma escada que sobe para o Pix.

## Tokens (versionados em `src/styles.css`, `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--papel` / `--papel-cartao` | `#efe9fb` / `#ffffff` | fundo lavanda e superfície do cartão |
| `--tinta` / `--tinta-suave` | `#241433` / `#55406e` | texto principal e secundário |
| `--ameixa` / `--ameixa-fundo` | `#5b2a86` / `#ece1f7` | títulos de campo, botão principal, fundos suaves |
| `--coral` | `#d94f1e` | faixa do cabeçalho, degraus de alerta, aviso educativo |
| `--pare` / `--pare-fundo` | `#a61c12` / `#fbe9e2` | degrau PARE e erros |
| `--atencao` / `--atencao-fundo` | `#7a4d00` / `#fdf0d0` | degrau CONFIRA |
| `--confere` / `--confere-fundo` | `#1e6b4a` / `#e2f2e9` | degrau SEM SINAIS, selo verde |
| `--borda` / `--linha-form` | `#c9b8e4` / `#8a6bb5` | bordas e linha do formulário |
| `--fonte-titulo` / `--fonte-corpo` | Liberation Sans embutida (woff2, OFL) | títulos em caixa alta e leitura |
| `--esp-1..4`, `--raio`, `--sombra` | escala de respiro | espaçamento consistente |

Cor nunca é o único sinal: cada degrau traz o veredito em frase completa e cada sinal traz selo textual. Contraste conferido pelo axe nos 3 viewports (regra de contraste ligada, zero critical/serious).

## Componentes

- **Topo escada**: faixa escura em largura total, título empilhado em caixa alta, faixa "TRABALHO NÃO COBRA PIX" e a escada do golpe em quatro degraus ascendentes com valores.
- **Trilho de navegação**: três degraus deslocados (subir conferindo, patamar dos salvos, base das fontes), fixo no desktop e em faixa no tablet/celular, toque de 56px ou mais.
- **Formulário subida**: nove degraus com espelho numerado, deslocamento crescente até o pico e decrescente depois, rótulos em caixa alta ameixa, opções em `fieldset` com alvo de 44px e ajuda curta sob o campo.
- **Botão de saída**: verde largo com piso escuro, caixa alta: descer da escada conferindo.
- **Patamar do veredito**: piso grosso na cor do veredito, kicker de conferência local, detalhe em tinta ameixa escura e degraus da descida.
- **Sinais**: itens descendo em degraus, piso na cor do nível, selo textual, título, explicação e fonte+data em texto suave.
- **Patamares**: salvos em faixa ameixa clara com piso verde; fontes em base escura com itens em degraus e aviso em ameixa.
- **Bloco "já pagou"**: moldura vermelha com passos numerados (MED, boletim, senhas, não pagar para recuperar).
- **Roteiro e alertas**: lista numerada de saída e lista de alertas antes de pagar qualquer Pix.

## Estados e responsivo

Carregando (skeleton do degrau com aria-busy no boot e na importação, sem salto de layout), vazio (antes da conferência), erro (preenchimento, com recuperação), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, hover/focus/active com foco visível (`:focus-visible`), desabilitado estilizado, `prefers-reduced-motion` respeitado (sem animação) e impressão limpa (resultado e fontes). Breakpoints em 980px (topo e trilho empilham, trilho vira faixa de degraus) e 640px (deslocamentos dos degraus reduzidos, espelho só com número, botão em largura total). Gate: screenshots 1440x900, 768x1024 e 390x844 (inicial + resultado) olhados no nascimento e travados por regressão visual (`tests/visual/`), zero sobreposição/corte/overflow.
