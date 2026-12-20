# Modelo de ameaças - Tarefa Sem Pix

PWA estático 100% local (Vite + JS puro), sem backend, sem login, sem pagamento e sem coleta de dados. A superfície é: o código servido pelo GitHub Pages, a entrada da pessoa (formulário, arquivo importado, armazenamento local) e a **confiança**: o veredito orienta uma decisão de pagamento real, muitas vezes sob pressão do grupo e da promessa de saque do golpe.

## 1. Ativos

- A correção do veredito (não tranquilizar vítima de golpe nem assustar quem recebeu proposta limpa).
- A integridade do código e das regras/fonte servidos no Pages.
- Os dados locais da pessoa (conferências salvas): nunca saem do aparelho.
- Os dados pessoais da pessoa: o app nunca pede senha, CPF ou cartão e ensina que recrutador de verdade também não pede senha, código ou documento por conversa.

## 2. Ameaças e mitigações

### 2.1 Veredito errado tranquilizando vítima (a ameaça central)
Sinal grave nunca resulta em "confere": qualquer grave marca PARE, qualquer atenção marca CONFIRA (invariantes provadas em teste e fuzz de 4000 iterações). Proposta de desconhecido, grupo de tarefas, ganho fácil, Pix para liberar tarefa/saque ou taxa de treinamento/uniforme/exame, beneficiário pessoa física ou empresa desconhecida, link encurtado, escada do ganho pequeno, saldo travado, pedido de senha/código/documento e promessa de saque maior após depositar são graves por construção.

### 2.2 Regra vencida exibida como atual
Fonte + data em cada regra (`src/lib/dados.js`), validade declarada (20/03/2027) e frescor com teste + workflow diário (`frescor-dados.yml`) que falham quando vence. Nova roupa do golpe é reconferida antes de qualquer republicação.

### 2.3 O próprio app virar isca de golpe
Aviso educativo visível (sem vínculo com empresa ou plataforma de tarefas), nenhum campo de senha/CPF/cartão, nenhum pagamento, nenhum link de "vaga": o roteiro manda procurar a empresa pelo canal oficial digitado à mão, sem entrar pelo link recebido. Identidade de escada em degraus ameixa/coral é genérica, sem logo nem marca de empresa imitados; os degraus são decorativos e não codificam dado nenhum.

### 2.4 XSS por entrada do usuário
DOM só com `createElement` + `textContent`; zero `innerHTML` com trava de lint (`scripts/sem-innerhtml.mjs`) e teste estático. Payload em rótulo salvo vira texto (teste jsdom). CSP restritiva via meta, sem `unsafe-inline`.

### 2.5 Importação maliciosa
Import JSON com teto de 200 mil caracteres antes de ler, validação de forma (`app` + lista), normalização estrita de cada caso (opções fechadas, booleanos estritos, texto saneado) e descarte silencioso do irrecuperável. Nada do arquivo é executado nem vira marcação.

### 2.6 Framing / clickjacking
Frame-buster em JS no `<head>` (Pages não permite header; `frame-ancestors` na meta geraria mensagem de console, baseline A39). CSP sem diretiva de framing, registrada aqui.

### 2.7 Service worker envenenado ou cache de dado do usuário
SW cacheia só shell público e assets versionados com hash; shell network-first (regra corrigida aparece na mesma visita); conferência salva vive só no `localStorage`, nunca no Cache Storage. Sem rota autenticada.

### 2.8 Cadeia de suprimentos
Actions fixadas por SHA + `actions.lock` (workflows + dependencies), Dependabot com cooldown de 7 dias, `npm audit` bloqueante, Trivy, CodeQL security-extended, Semgrep com SARIF, dependency-review em PR, SBOM CycloneDX, Socket Firewall no `npm ci`, overrides de transitivas vulneráveis (qs/minimatch) com lock regenerado.

### 2.9 Segredo vazado
Gitleaks no histórico completo com trava A51 (`[extend] useDefault = true`), TruffleHog `--results=verified,unknown`, secret scanning + push protection no GitHub, pre-commit com gitleaks. Nenhum segredo no repo, nem falso.

### 2.10 Site no ar diferente do código
Deploy Pages via workflow a partir do `main`; uptime horário confere 200 + bundle + CSP e abre issue se cair; ZAP DAST semanal contra o site ao vivo com portão de alerta HIGH.

### 2.11 Canário (A49)

- **Canary token (A49) plantado em 20/12/2026:** https://he5v7jh280jod8gywfgpv9skw.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no README sem acessar a URL.

## 3. Cobertura por catálogo (A57-A64)

- **A57 catálogo de ameaças:** superfície = PWA estático local sem backend, login ou pagamento. Linhas aplicáveis nas seções 2.1-2.11; linhas de servidor/API/banco = N/A por superfície inexistente. Cobertura absoluta não é declarada; gap nomeado vira correção na mesma passada.
- **A58 ASVS:** L1 aplicável a site estático sem autenticação nem dado sensível em trânsito; L2/L3 = N/A por superfície inexistente.
- **A59 LLM/agente/MCP:** N/A, sem IA, agente ou MCP; o veredito é regra determinística auditável, não modelo.
- **A60 KEV x inventário:** SBOM CycloneDX no CI + Dependabot, Trivy e `npm audit` cobrem o inventário; cruzamento diário com o feed KEV é rotina da conta.
- **A61 SLSA/proveniência:** sem release binária pública (site estático via Pages a partir do commit); SBOM como artefato do CI. Proveniência de release = N/A enquanto não houver release.
- **A62 cloud/K8s/IoT/mobile/desktop:** N/A, só web estática; PWA instalável não cria superfície nativa.
- **A63 humano:** pessoa sob pressão do grupo, dos prints de ganho e do saldo travado: linguagem simples, nenhum pedido de senha/documento pelo app, contato em SECURITY.md e `security.txt`. Engenharia social contra o mantenedor no plano de incidentes.
- **A64 detecção/resposta exercitada:** `docs/INCIDENT-RESPONSE.md`; uptime horário abre issue; canário A49 plantado em 20/12/2026, com trava; correção de veredito/regra errada é o cenário exercitado número 1.

## 4. Verificação

Testes automatizados com coverage e threshold, mutação agendada com break, fuzz de 4000 iterações, gate visual completo (console zero + axe + regressão visual 3 viewports + performance) e CI completo a cada push. Matriz por camada em `docs/MATRIZ-TESTES.md`; auditoria de nascimento (AUD-01-09) em `docs/AUDITORIA-NASCIMENTO.md`.
