# SLO e recuperação - Tarefa Sem Pix

- **Objetivo:** demonstração disponível e íntegra; orçamento de erro
  mensal de 1% das verificações de uptime.
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Ensaio de recuperacao de desastre (DiRT, 2027-01-01)

Servico em producao: a pagina publica de conferencia da proposta,
usada na hora em que a pessoa esta sendo pressionada a pagar.
Ensaio periodico planejado, a cada rotacao de especialistas:
simular a pagina fora do ar e o cache offline servindo versao
velha, medindo a volta pela versao anterior e a exibicao da data
de frescor das regras. Regras de engajamento escritas antes:
emergencia real prevalece, ensaio fora do pico, parada imediata se
quem confere de verdade for atingido. Comando e comunicacao
exercitados junto, registro com hora e HEAD. Esperado contra
observado: veredito volta igual e nenhuma resposta digitada sai do
aparelho. Achado vira correcao com dono e prazo, provada em novo
ensaio.
