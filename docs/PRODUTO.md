# Produto - Tarefa Sem Pix

Verificação guiada e 100% local do golpe da tarefa e do falso emprego: site da plataforma, canal da proposta, promessa de ganho, pedido de Pix, beneficiário e escada do ganho pequeno e do saldo travado viram veredito no degrau, roteiro de saída e o que fazer se já pagou. PWA offline, tudo local, ferramenta educativa.

## Persona

Quem procura renda extra ou emprego, recebeu a proposta no WhatsApp, Telegram, anúncio ou grupo de tarefas, talvez já ganhou uns reais e agora precisa decidir, sob pressão, se paga o Pix que pedem para liberar a próxima tarefa, a vaga ou o saque. Sem persona inventada além do uso documentado.

## Métrica de sucesso

A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite

- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo sem necessidade declarada (ver PRIVACY.md).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando recebo uma proposta que promete ganho e pede Pix, quero um veredito sinal por sinal e um roteiro de saída, para não pagar a isca nem perder mais se já paguei.

Métrica North Star: Verificações concluídas com veredito e roteiro lidos até o fim, medido localmente sem telemetria de terceiros.

Métrica de guarda: Nenhum veredito libera pagamento sem os sinais conferidos e nenhum dado sai do aparelho.

