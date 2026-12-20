# ADR 0001 - Registro de decisões de arquitetura

Status: aceito (2026-12-20, nascimento).

## Contexto
Verificação guiada e 100% local do golpe da tarefa e do falso
emprego: site da plataforma, canal, promessa de ganho, pedido de Pix,
beneficiário e escada do ganho viram veredito no degrau, roteiro de
saída e o que fazer se já pagou. PWA offline, tudo local, ferramenta
educativa. Evolui com auditorias recorrentes de especialistas
(ESP-01 a 21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).
O site conferido nunca é acessado: zero fetch no app, travado em teste.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
