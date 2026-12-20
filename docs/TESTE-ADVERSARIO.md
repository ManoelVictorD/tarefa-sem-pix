# Teste adversário - Tarefa Sem Pix (baseline A21/A54)

Tentativas de quebrar o veredito e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Link encurtado e página descartável** (`bit.ly`, `tarefas.blogspot.com`, sufixo disfarçado `empresa.com.br.evil.exemplo`): encurtador é sinal grave de site, página gratuita pede conferir, veredito nunca confere, `tests/regras.test.js`.
2. **Proposta limpa completa** (domínio próprio + eu procurei no canal oficial + promessa compatível + nenhum pedido + sem escada): degrau SEM SINAIS, zero grave/atenção, testado.
3. **Cada pedido de Pix sozinho** (liberar tarefa/saque, taxa de treinamento/uniforme/exame, empresa desconhecida): PARE mesmo com todo o resto limpo, testado + invariante no fuzz.
4. **Canal, promessa e escada de golpe sozinhos** (desconhecido, grupo de tarefas, ganho fácil, ganho pequeno depois Pix maior, saldo travado): PARE, testado + invariante no fuzz.
5. **Valor pedido**: com pedido é grave; valor circulando sem pedido declarado pede conferir; ausente não gera sinal, testado.
6. **XSS em rótulo salvo/importado** (`<img onerror>`): vira texto, nenhum elemento criado, `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
7. **Importação maliciosa**: JSON estranho, gigante (mais de 200 mil caracteres, recusado antes de ler) ou com chaves extras: erro legível ou descarte, nunca exceção, `tests/store-validators.test.js`.
8. **Entrada absurda** (opções fora da lista, valor NaN/negativo/texto/enorme, site lixo): erro legível ou sinal de atenção, nunca exceção, testado + fuzz de 4000 iterações.
9. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra, testado.
10. **Texto extremo e lista longa de salvos**: 20 casos com rótulo de 80 caracteres sem quebrar layout, testado (jsdom) + overflow reprova no gate visual.
11. **Parâmetro de URL forjado** (`?valor=1`, `?veredito=confere`): ignorado, só `exemplo=1` é aceito e nenhum parâmetro muda regra ou veredito, testado.
12. **O app acessando o site conferido**: proibido por construção (sem `fetch`/XHR no código) e travado em teste estático.
