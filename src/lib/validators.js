// validators.js - validação e saneamento de tudo que entra de fora
// (formulário, URL, arquivo importado, armazenamento local).
// Princípio (baseline A9/A10): dado ruim vira erro legível, nunca
// exceção nem tela quebrada.

import { validarEntrada } from './regras.js';
import { OPCOES } from './dados.js';

const MAX_TEXTO = 120;

export function textoSeguro(valor, max = MAX_TEXTO) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

// Normaliza um objeto qualquer para o formato de entrada conhecido,
// descartando chaves extras e forçando tipos. Retorna null se a forma
// for irrecuperável.
export function normalizarEntrada(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const valorBruto = bruto.valor;
  const entrada = {
    site: textoSeguro(bruto.site, 200),
    canal: OPCOES.canal.includes(bruto.canal) ? bruto.canal : '',
    promessa: OPCOES.promessa.includes(bruto.promessa) ? bruto.promessa : '',
    pedido: OPCOES.pedido.includes(bruto.pedido) ? bruto.pedido : '',
    beneficiario: OPCOES.beneficiario.includes(bruto.beneficiario) ? bruto.beneficiario : '',
    escada: OPCOES.escada.includes(bruto.escada) ? bruto.escada : '',
    valor: valorBruto === null || valorBruto === undefined || valorBruto === ''
      ? null
      : Number(valorBruto),
    usaNomeReal: bruto.usaNomeReal === true,
    pedeDados: bruto.pedeDados === true,
    prometeSaque: bruto.prometeSaque === true,
    grupoPressao: bruto.grupoPressao === true,
    jaPagou: OPCOES.jaPagou.includes(bruto.jaPagou) ? bruto.jaPagou : '',
  };
  return validarEntrada(entrada).length === 0 ? entrada : null;
}

// Parâmetros de URL aceitos: SÓ exemplo=1 (demonstração determinística
// dos gates visuais). Nenhum parâmetro muda regra, valor ou veredito:
// link montado por terceiro não forja "sem sinais".
export function lerParametros(busca) {
  const params = new URLSearchParams(typeof busca === 'string' ? busca : '');
  return { exemplo: params.get('exemplo') === '1' };
}
