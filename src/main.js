// main.js - fiação da interface do Tarefa Sem Pix.
// Tudo local: nenhuma requisição de rede com dado do usuário, nenhum
// analytics, nenhuma telemetria. O endereço conferido nunca é acessado.
// O service worker só cacheia o shell.

import { avaliar } from './lib/regras.js';
import { lerParametros } from './lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from './lib/store.js';
import { montarRelatorio } from './lib/relatorio.js';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from './ui.js';

const $ = (id) => /** @type {HTMLInputElement} */ (document.getElementById(id));
const params = lerParametros(window.location.search);

function toast(mensagem) {
  const caixa = $('toast');
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  window.setTimeout(() => caixa.classList.remove('visivel'), 3200);
}

function radioValor(nome) {
  const marcado = document.querySelector(`input[name="${nome}"]:checked`);
  return marcado ? /** @type {HTMLInputElement} */ (marcado).value : '';
}

function marcarRadio(nome, valor) {
  for (const opcao of document.querySelectorAll(`input[name="${nome}"]`)) {
    /** @type {HTMLInputElement} */ (opcao).checked = /** @type {HTMLInputElement} */ (opcao).value === valor;
  }
}

function lerFormulario() {
  const bruto = $('valor').value.trim();
  // "12,90" e "1.234,56" (pt-BR) e "12.90" valem; vírgula manda.
  const valorTexto = bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto;
  return {
    site: $('site').value,
    canal: radioValor('canal'),
    promessa: radioValor('promessa'),
    pedido: radioValor('pedido'),
    beneficiario: radioValor('beneficiario'),
    escada: radioValor('escada'),
    valor: valorTexto === '' ? null : Number(valorTexto),
    usaNomeReal: $('usa-nome-real').checked,
    pedeDados: $('pede-dados').checked,
    prometeSaque: $('promete-saque').checked,
    grupoPressao: $('grupo-pressao').checked,
    jaPagou: radioValor('jaPagou'),
  };
}

function preencherFormulario(entrada) {
  $('site').value = entrada.site;
  marcarRadio('canal', entrada.canal);
  marcarRadio('promessa', entrada.promessa);
  marcarRadio('pedido', entrada.pedido);
  marcarRadio('beneficiario', entrada.beneficiario);
  marcarRadio('escada', entrada.escada);
  $('valor').value = entrada.valor === null ? '' : String(entrada.valor).replace('.', ',');
  $('usa-nome-real').checked = entrada.usaNomeReal;
  $('pede-dados').checked = entrada.pedeDados;
  $('promete-saque').checked = entrada.prometeSaque;
  $('grupo-pressao').checked = entrada.grupoPressao;
  marcarRadio('jaPagou', entrada.jaPagou);
}

function consultar(entrada) {
  const destino = $('resultado');
  const resultado = avaliar(entrada);
  destino.replaceChildren();
  if (!resultado.ok) {
    destino.append(montarErro(document, resultado.erros));
    return;
  }
  destino.append(montarResultado(document, entrada, resultado, {
    onSalvar: () => {
      const rotulo = `Conferência: ${entrada.site || 'sem site'} - ${resultado.rotulo}`;
      const r = salvarCaso(window.localStorage, {
        id: `caso-${Date.now()}`,
        rotulo,
        salvoEm: new Date().toISOString(),
        entrada,
      });
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência salva neste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
    onCopiar: async () => {
      try {
        await navigator.clipboard.writeText(montarRelatorio(entrada, resultado));
        toast('Resumo copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Use Imprimir / PDF.');
      }
    },
    onImprimir: () => window.print(),
  }));
}

function mostrarErroSalvos(mensagem) {
  const caixa = $('erro-salvos');
  caixa.textContent = mensagem;
  caixa.hidden = !mensagem;
}

function renderizarSalvos() {
  const destino = $('lista-salvos');
  destino.replaceChildren(montarSalvos(document, lerCasos(window.localStorage), {
    onAbrir: (caso) => {
      preencherFormulario(caso.entrada);
      consultar(caso.entrada);
      document.getElementById('conferir').scrollIntoView({ behavior: 'smooth' });
    },
    onApagar: (caso) => {
      const r = apagarCaso(window.localStorage, caso.id);
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência apagada deste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
  }));
}

function iniciar() {
  $('resultado').replaceChildren(montarVazio(document));
  $('resultado').setAttribute('aria-busy', 'false');
  renderizarSalvos();

  $('form-conferencia').addEventListener('submit', (evento) => {
    evento.preventDefault();
    consultar(lerFormulario());
  });

  $('botao-exemplo').addEventListener('click', () => {
    // Exemplo de golpe típico da escada: ganhou uns reais e agora
    // pedem Pix maior. Nenhum endereço real é acessado.
    const exemplo = {
      site: 'bit.ly',
      canal: 'grupo',
      promessa: 'ganho-facil',
      pedido: 'pix-liberar',
      beneficiario: 'pessoa-fisica',
      escada: 'ganho-depois-pix',
      valor: 300,
      usaNomeReal: true,
      pedeDados: false,
      prometeSaque: true,
      grupoPressao: true,
      jaPagou: 'nao',
    };
    preencherFormulario(exemplo);
    consultar(exemplo);
  });

  $('exportar').addEventListener('click', () => {
    const blob = new Blob([exportarCasos(lerCasos(window.localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tarefa-sem-pix-salvos.json';
    link.click();
    URL.revokeObjectURL(url);
  });

  $('importar').addEventListener('change', async (evento) => {
    const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
    if (!arquivo) return;
    const lista = $('lista-salvos');
    if (arquivo.size > 200000) {
      mostrarErroSalvos('Arquivo grande demais para importar (limite de 200 mil caracteres).');
      /** @type {HTMLInputElement} */ (evento.target).value = '';
      return;
    }
    lista.setAttribute('aria-busy', 'true');
    lista.replaceChildren(montarCarregando(document, 'Carregando conferências importadas…'));
    const texto = await arquivo.text();
    const r = importarCasos(texto);
    lista.setAttribute('aria-busy', 'false');
    if (!r.ok) {
      mostrarErroSalvos(r.erro);
      renderizarSalvos();
      return;
    }
    mostrarErroSalvos('');
    for (const caso of r.casos) salvarCaso(window.localStorage, caso);
    renderizarSalvos();
    toast('Conferências importadas para este aparelho.');
    /** @type {HTMLInputElement} */ (evento.target).value = '';
  });

  if (params.exemplo) $('botao-exemplo').click();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline é melhoria, não requisito: sem SW o app segue íntegro.
    });
  }
}

iniciar();
