# Tarefa Sem Pix: operação de uma verificação que roda no aparelho

A pessoa que chega aqui ganhou uns reais curtindo ou avaliando e
agora ouviu que precisa pagar um Pix maior para liberar a próxima
tarefa. Ela está a um toque de cair na escada do golpe. A verificação
é guiada, local e offline: nada do que ela conta sai do aparelho.
Operar este site é garantir que o veredito continue certo, rápido e
disponível mesmo com rede ruim, porque o momento da dúvida é o
momento do risco.

## Falha mais grave: veredito errado

Se um roteiro com pedido de Pix para liberar saque sair como
"parece legítimo", pare tudo: é defeito em `src/regras.js` ou nos
sinais de `src/dados.js`. Reproduza com `npm test`, que trava os
degraus da escada descritos pela Febraban, incluindo a variante do
falso emprego com taxa de treinamento, uniforme ou exame. Correção de
regra exige caso de teste novo com o roteiro exato que falhou, antes
do conserto, para a regressão ficar provada.

Veredito certo com explicação confusa também reprova: o resultado
precisa nomear sinal por sinal, em linguagem de quem está assustado,
e terminar com o roteiro de saída, não com sermão.

## Página lenta, quebrada ou velha no aparelho

O site é PWA com service worker em `public/sw.js`: versão nova pode
conviver com cache velho no aparelho de quem já visitou. Sintoma
clássico é correção publicada e usuário vendo a tela antiga. Confira
a versão do cache, teste em janela anônima e rode
`npm run console-check`; console com erro em produção é defeito,
mesmo com a tela aparentemente inteira. `npm run build` gera o
pacote e `npm run preview` serve local na porta 4173 para conferir
como o usuário vê, inclusive offline depois da primeira visita.

## Sinais de saúde que importam

Disponibilidade pelo `uptime.yml` horário, orçamento de erro de 1%
ao mês e alerta por taxa de queima em `docs/SLO.md`. Frescor das
regras: alerta novo da Febraban ou variante nova do golpe sem regra
correspondente reprova em `npm run check:frescor` até a fonte ser
incorporada ou o texto retirado. Orçamento de performance cobrado em
`npm run perf-budget`, porque aparelho simples e rede móvel são o
cenário real de quem usa.

## Subida e retorno

Merge na main dispara o `pages.yml`; a confirmação é abrir o site,
percorrer uma conferência completa de exemplo com pedido de Pix e ler
o veredito final, e repetir com um caso legítimo para garantir que o
site não condena todo mundo. Rollback é republicar o commit anterior
pelo Pages, sem tocar dado do usuário, que vive só no aparelho dele.
Regra errada, porém, corrige para frente com teste e registro: quem
recebeu veredito errado precisa encontrar a correção, não um site
silenciosamente revertido.

## Escalação e contatos

Mantenedor: Manoel Victor Duarte. Variante nova do golpe relatada por
usuário entra como issue descrevendo o roteiro sem dado pessoal de
ninguém: nunca peça print com nome, chave ou conversa identificável.
Segurança do site segue o canal privado do `SECURITY.md`. Veredito
errado confirmado escala no mesmo dia, na frente de qualquer fila.
