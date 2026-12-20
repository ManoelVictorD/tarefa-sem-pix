// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const NIVEL = { grave: 'SINAL DE GOLPE', atencao: 'CONFERIR', ok: 'OK' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'TAREFA SEM PIX - resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Site conferido: ${entrada.site || '(site não informado)'}`,
    `Como chegou: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `Promessa: ${ROTULOS_OPCAO.promessa[entrada.promessa]}`,
    `Pedido: ${ROTULOS_OPCAO.pedido[entrada.pedido]}`,
    `Beneficiário: ${ROTULOS_OPCAO.beneficiario[entrada.beneficiario]}`,
    `Escada do ganho: ${ROTULOS_OPCAO.escada[entrada.escada]}`,
  ];
  if (entrada.valor !== null && entrada.valor !== undefined) {
    linhas.push(`Valor pedido: ${moeda(entrada.valor)}`);
  }
  linhas.push('', 'Sinais conferidos:');
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${s.dataFonte}]`);
  }
  linhas.push('', 'Roteiro de saída:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.seJaPagou) {
    linhas.push('', 'Se já pagou:');
    for (const p of resultado.seJaPagou) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com empresa ou plataforma de tarefas. Regras conferidas em ${FRESCOR.atualizadoEm}; trabalho de verdade nunca pede Pix antes de pagar você.`,
  );
  return linhas.join('\n');
}
