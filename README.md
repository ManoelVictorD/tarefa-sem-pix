# Tarefa Sem Pix

![Tela inicial em desktop, baseline visual versionada](tests/visual/resultado-desktop.png)

**Ganhou uns reais curtindo ou avaliando e agora pedem um Pix maior para liberar a próxima tarefa?** A Febraban descreve esse roteiro: é a escada do golpe da tarefa, com a variante do falso emprego que cobra taxa de treinamento, uniforme ou exame do candidato (alerta de mai/2026). O Tarefa Sem Pix é a verificação guiada dessa proposta: você conta o que viu e recebe o veredito no degrau, sinal por sinal, sem pagar nada e sem entrar de novo no grupo.

Site: https://manoelvictord.github.io/tarefa-sem-pix/

## O que ele faz

- **Conferência guiada 100% local e offline:** site da plataforma (link encurtado, página gratuita descartável ou domínio próprio), canal da proposta (desconhecido, anúncio, grupo de tarefas ou canal oficial procurado por você), promessa (ganho fácil, salário alto sem seleção ou valor compatível), pedido de Pix (liberar tarefa/saque, taxa de treinamento/uniforme/exame, empresa desconhecida ou nenhum), beneficiário, escada do ganho (ganho pequeno de isca, saldo travado ou nada disso), valor pedido e pressões típicas do golpe (nome de empresa conhecida, pedido de senha/código/documento, promessa de saque maior, prints e pressão no grupo).
- **Veredito no degrau:** "PARE - isso é golpe de tarefa", "CONFIRA ANTES DE PAGAR QUALQUER PIX" ou "SEM SINAIS DO GOLPE DA TAREFA", com cada sinal explicado e a fonte + data da regra.
- **Roteiro de saída passo a passo:** parar de pagar, não tentar recuperar pagando mais, sair do grupo e bloquear, conferir a empresa pelo canal oficial digitado à mão, guardar prints e denunciar.
- **Se já pagou:** MED no banco em até 80 dias, boletim de ocorrência, guarda de comprovantes, troca de senhas se informou dados e o alerta de não pagar para recuperar.
- **Conferências salvas só no aparelho**, com export/import JSON, resumo copiável e impressão/PDF.
- **Nunca pede senha, CPF ou cartão, nunca coleta dados, nunca acessa o endereço conferido:** o site digitado é só texto analisado localmente. Não é site oficial e não tem vínculo com empresa ou plataforma de tarefas.

Diferente de um portal de vagas, aqui nada é consultado na rede: a conferência é dos sinais da proposta, para você decidir antes de pagar.

## Regras e fontes (conferidas em 20/12/2026)

- **Golpe da tarefa:** Febraban, alerta conferido em 13/12/2026 (ganho pequeno de isca e Pix cada vez maiores para liberar tarefas ou o saque).
- **Falso emprego:** Febraban / Agência Brasil, alerta de mai/2026 conferido em 13/12/2026 (trabalho de verdade nunca pede pagamento antes).
- **Saldo travado:** Febraban, conferido em 13/12/2026 (saldo que só saca com novo depósito é isca, não ganho).
- **Dados pessoais:** recrutador de verdade não pede senha, código de confirmação, foto de documento por conversa nem acesso remoto ao aparelho.
- **Já pagou Pix em golpe:** Banco Central, MED pelo próprio banco em até 80 dias, o quanto antes; boletim de ocorrência na Polícia Civil.

Cada regra vive em `src/lib/dados.js` com fonte, data e validade (frescor até 20/03/2027): vencida a validade, o teste de frescor e o workflow diário falham até as fontes serem reconferidas.

## Rodar localmente

Requer Node ≥ 24.24.0.

```bash
npm ci
npm run dev        # desenvolvimento (Vite)
npm test           # testes (Vitest)
npm run build      # build de produção em dist/
npm run gate-visual # console zero + axe + regressão visual + performance (precisa do build servido)
```

## Segurança

CSP restritiva via meta, zero `innerHTML` (DOM só com `createElement` + `textContent`), nenhum `fetch` no app (o site conferido nunca é acessado), service worker que só cacheia o shell público, CI com Gitleaks, TruffleHog, CodeQL, Semgrep, Trivy, ZAP, Scorecard e actions fixadas por SHA. Vulnerabilidades: ver [SECURITY.md](SECURITY.md). Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md); matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

### Canário (baseline A49)

- **Canary token (A49) plantado em 20/12/2026:** https://he5v7jh280jod8gywfgpv9skw.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT - ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
