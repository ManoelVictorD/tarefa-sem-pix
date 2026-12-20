# Design - Tarefa Sem Pix

## Identidade atribuída (lote 20/12/2026)

**A escada do golpe desenhada em degraus.** A pessoa reconhece a linguagem antes de ler: fundo lavanda com textura sutil, cabeçalho como o topo da escada (cartão branco com faixa coral grossa à esquerda, faixa "TRABALHO NÃO COBRA PIX", degraus ascendentes ameixa/coral desenhados e a escada em texto "R$ 30 DE ISCA · PIX DE R$ 300 · PIX MAIOR · SAQUE QUE NUNCA VEM"), seções numeradas como degraus ("Degrau 01/02/03"), campos com linha sólida de preenchimento e o veredito como **degrau largo** com faixa lateral grossa na cor do veredito: vermelho quando é golpe, âmbar quando é conferir, verde de saída quando não há sinais. Cada sinal ganha seu próprio selo ("Sinal de golpe" / "Confira" / "Confere").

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

- **Cabeçalho escada**: cartão branco com faixa coral, kicker da escada, faixa "TRABALHO NÃO COBRA PIX", título em caixa alta, degraus decorativos e navegação (toque de 44px ou mais).
- **Formulário degrau**: seções numeradas, rótulos em caixa alta ameixa, linha sólida de preenchimento, opções em `fieldset` com alvo de 44px e ajuda curta sob o campo.
- **Botão degrau**: ameixa sólido, caixa alta: o ato de conferir a escada.
- **Degrau do veredito**: faixa lateral grossa na cor do veredito, kicker de conferência local, detalhe em tinta ameixa escura e degraus decorativos.
- **Sinais**: itens com barra lateral na cor do nível, selo textual, título, explicação e fonte+data em texto suave.
- **Bloco "já pagou"**: moldura vermelha com passos numerados (MED, boletim, senhas, não pagar para recuperar).
- **Roteiro e alertas**: lista numerada de saída e lista de alertas antes de pagar qualquer Pix.

## Estados e responsivo

Carregando (skeleton do degrau com aria-busy no boot e na importação, sem salto de layout), vazio (antes da conferência), erro (preenchimento, com recuperação), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, hover/focus/active com foco visível (`:focus-visible`), desabilitado estilizado, `prefers-reduced-motion` respeitado (sem animação) e impressão limpa (resultado e fontes). Breakpoint em 640px empilha o cabeçalho e o botão ocupa a largura. Gate: screenshots 1440x900, 768x1024 e 390x844 (inicial + resultado) olhados no nascimento e travados por regressão visual (`tests/visual/`), zero sobreposição/corte/overflow.
