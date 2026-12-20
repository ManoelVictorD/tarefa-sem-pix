// fuzz.mjs - fuzzing das funções puras (baseline A46), seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; veredito
// 'confere' nunca coexiste com sinal grave/atenção; pedido de Pix para
// liberar, beneficiário pessoa física, proposta de desconhecido ou
// escada do ganho sempre reprovam ('pare'); link encurtado sempre é
// sinal grave de site; importação malformada nunca quebra.

import { avaliar, analisarSite } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261220;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const sites = ['empresa.com.br', 'www.empresa.com.br', 'bit.ly', 'tarefas-gratis.blogspot.com', 'site-qualquer.com', '', null, 42, 'https://empresa.com.br/vagas?a=1', 'empresa.com.br.evil.exemplo'];
const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const entrada = {
    site: escolher(sites),
    canal: escolher(['mensagem-desconhecido', 'anuncio', 'grupo', 'eu-procurei', 'nao-sei', '', null]),
    promessa: escolher(['ganho-facil', 'salario-alto', 'compativel', 'nao-sei', 'x']),
    pedido: escolher(['pix-liberar', 'pix-taxa', 'pix-empresa', 'nenhum', 'ainda-nao', 'x']),
    beneficiario: escolher(['pessoa-fisica', 'empresa-desconhecida', 'nao-houve', 'nao-conferi', '']),
    escada: escolher(['ganho-depois-pix', 'saldo-travado', 'sem-escada', 'nao-sei', '']),
    valor: escolher([30, 300, 0, null, NaN, -5, 'lixo']),
    usaNomeReal: aleatorio() > 0.7,
    pedeDados: aleatorio() > 0.8,
    prometeSaque: aleatorio() > 0.7,
    grupoPressao: aleatorio() > 0.5,
    jaPagou: escolher(['nao', 'sim', '']),
  };
  const r = avaliar(entrada);
  if (r.ok) {
    if (r.veredito === 'confere' && (r.graves > 0 || r.atencoes > 0)) {
      throw new Error(`invariante: confere com sinal pendente (${JSON.stringify(entrada)})`);
    }
    const golpeCerto = entrada.pedido === 'pix-liberar'
      || entrada.pedido === 'pix-taxa'
      || entrada.beneficiario === 'pessoa-fisica'
      || entrada.canal === 'mensagem-desconhecido'
      || entrada.escada === 'ganho-depois-pix'
      || entrada.pedeDados;
    if (golpeCerto && r.veredito !== 'pare') {
      throw new Error('invariante: sinal de golpe certo sem veredito pare');
    }
    if (r.graves > 0 && r.veredito !== 'pare') throw new Error('invariante: grave sem pare');
    const sinalSite = r.sinais.find((s) => s.id === 'site');
    if (analisarSite(entrada.site).classe === 'encurtador' && sinalSite.nivel !== 'grave') {
      throw new Error('invariante: link encurtado não reconhecido como grave');
    }
    if (entrada.jaPagou === 'sim' && !r.seJaPagou) throw new Error('invariante: já pagou sem passos');
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'tarefa-sem-pix', casos: [{ entrada }] }));
  importar(escolher(['', 'lixo', '{}', '[]', null]));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
