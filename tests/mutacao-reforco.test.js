// Reforço de mutação: asserções exatas de bordas, mensagens, ordem e
// estrutura para matar mutantes sobreviventes do núcleo puro.
import { describe, it, expect } from 'vitest';
import { avaliar, analisarSite, extrairHost, validarEntrada } from '../src/lib/regras.js';
import { textoSeguro, normalizarEntrada, lerParametros } from '../src/lib/validators.js';
import { CHAVE, lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from '../src/lib/store.js';
import { moeda, montarRelatorio } from '../src/lib/relatorio.js';

const limpa = {
  site: 'empresa.com.br', canal: 'eu-procurei', promessa: 'compativel',
  pedido: 'nenhum', beneficiario: 'nao-houve', escada: 'sem-escada',
  valor: null, usaNomeReal: false, pedeDados: false, prometeSaque: false,
  grupoPressao: false, jaPagou: 'nao',
};

function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return { getItem: (k) => (mapa.has(k) ? mapa.get(k) : null), setItem: (k, v) => mapa.set(k, String(v)), mapa };
}

describe('bordas de host e site', () => {
  it('extrairHost cobre esquema, usuário, porta, caminho, query e hash', () => {
    expect(extrairHost('http://empresa.com.br:8080/vagas?x=1#topo')).toBe('empresa.com.br');
    expect(extrairHost('ftp://usuario@empresa.com.br/x')).toBe('empresa.com.br');
    expect(extrairHost('empresa.com.br/vagas')).toBe('empresa.com.br');
    expect(extrairHost('empresa.com.br?x=1')).toBe('empresa.com.br');
    expect(extrairHost('empresa.com.br#topo')).toBe('empresa.com.br');
    expect(extrairHost('a.b')).toBe('a.b');
    expect(extrairHost('-empresa.com.br')).toBe('-empresa.com.br');
    expect(extrairHost('empresa..com.br')).toBe('');
    expect(extrairHost('empresa_com.br')).toBe('');
  });
  it('todos os encurtadores e plataformas gratuitas classificam certo', () => {
    for (const d of ['bit.ly', 'tinyurl.com', 't.co', 'encurtador.dev', 'rebrand.ly', 'cutt.ly', 'is.gd', 's.id']) {
      expect(analisarSite(d).classe, d).toBe('encurtador');
      expect(analisarSite(`www.${d}`).classe, d).toBe('encurtador');
    }
    for (const d of ['blogspot.com', 'wixsite.com', 'sites.google.com', 'wordpress.com', 'github.io', 'vercel.app', 'netlify.app']) {
      expect(analisarSite(`x.${d}`).classe, d).toBe('gratuito');
    }
    expect(analisarSite('bit.ly.evil.com').classe).toBe('outro');
    expect(analisarSite('naobit.ly').classe).toBe('outro');
    expect(analisarSite('empresa.com.br').host).toBe('empresa.com.br');
    expect(analisarSite('').host).toBe('');
  });
  it('valor na borda do teto', () => {
    expect(validarEntrada({ ...limpa, valor: 1000000 })).toEqual([]);
    expect(validarEntrada({ ...limpa, valor: 1000000.01 })).toHaveLength(1);
    expect(validarEntrada({ ...limpa, valor: 0 })).toEqual([]);
    expect(validarEntrada({ ...limpa, valor: -0.01 })).toHaveLength(1);
  });
});

describe('nível exato de cada opção', () => {
  const nivel = (patch, id) => avaliar({ ...limpa, ...patch }).sinais.find((s) => s.id === id).nivel;
  it('canal', () => {
    expect(nivel({ canal: 'mensagem-desconhecido' }, 'canal')).toBe('grave');
    expect(nivel({ canal: 'grupo' }, 'canal')).toBe('grave');
    expect(nivel({ canal: 'anuncio' }, 'canal')).toBe('atencao');
    expect(nivel({ canal: 'eu-procurei' }, 'canal')).toBe('ok');
    expect(nivel({ canal: 'nao-sei' }, 'canal')).toBe('atencao');
  });
  it('promessa, pedido, beneficiário e escada', () => {
    expect(nivel({ promessa: 'ganho-facil' }, 'promessa')).toBe('grave');
    expect(nivel({ promessa: 'salario-alto' }, 'promessa')).toBe('atencao');
    expect(nivel({ promessa: 'compativel' }, 'promessa')).toBe('ok');
    expect(nivel({ promessa: 'nao-sei' }, 'promessa')).toBe('atencao');
    for (const p of ['pix-liberar', 'pix-taxa', 'pix-empresa']) expect(nivel({ pedido: p }, 'pedido')).toBe('grave');
    expect(nivel({ pedido: 'nenhum' }, 'pedido')).toBe('ok');
    expect(nivel({ pedido: 'ainda-nao' }, 'pedido')).toBe('atencao');
    expect(nivel({ beneficiario: 'pessoa-fisica' }, 'beneficiario')).toBe('grave');
    expect(nivel({ beneficiario: 'empresa-desconhecida' }, 'beneficiario')).toBe('grave');
    expect(nivel({ beneficiario: 'nao-houve' }, 'beneficiario')).toBe('ok');
    expect(nivel({ beneficiario: 'nao-conferi' }, 'beneficiario')).toBe('atencao');
    expect(nivel({ escada: 'ganho-depois-pix' }, 'escada')).toBe('grave');
    expect(nivel({ escada: 'saldo-travado' }, 'escada')).toBe('grave');
    expect(nivel({ escada: 'sem-escada' }, 'escada')).toBe('ok');
    expect(nivel({ escada: 'nao-sei' }, 'escada')).toBe('atencao');
  });
  it('site e checkboxes', () => {
    expect(nivel({ site: '' }, 'site')).toBe('ok');
    expect(nivel({ site: 'bit.ly' }, 'site')).toBe('grave');
    expect(nivel({ site: 'x.blogspot.com' }, 'site')).toBe('atencao');
    expect(nivel({ site: 'empresa.com.br' }, 'site')).toBe('ok');
    expect(nivel({ site: 'site.com' }, 'site')).toBe('atencao');
    expect(nivel({ usaNomeReal: true }, 'nome-real')).toBe('atencao');
    expect(nivel({ pedeDados: true }, 'dados')).toBe('grave');
    expect(nivel({ prometeSaque: true }, 'promessa-saque')).toBe('grave');
    expect(nivel({ grupoPressao: true }, 'pressao-grupo')).toBe('atencao');
  });
  it('ordem dos sinais, contagens e alertas exatos', () => {
    const r = avaliar(limpa);
    expect(r.sinais.map((s) => s.id)).toEqual(['site', 'canal', 'promessa', 'pedido', 'beneficiario', 'escada']);
    expect(r.alertas).toEqual([
      'Trabalho de verdade nunca pede Pix antes: quem contrata paga você.',
      'Não tente recuperar o que já pagou pagando mais: cada degrau pede um Pix maior.',
      'Esta página nunca pede senha, CPF ou cartão, e nunca acessa o endereço que você digitou.',
    ]);
    const g = avaliar({ ...limpa, canal: 'grupo', pedido: 'pix-liberar', valor: 300, usaNomeReal: true, pedeDados: true, prometeSaque: true, grupoPressao: true });
    expect(g.sinais.map((s) => s.id)).toEqual(['site', 'canal', 'promessa', 'pedido', 'beneficiario', 'escada', 'valor', 'nome-real', 'dados', 'promessa-saque', 'pressao-grupo']);
    expect(g.graves).toBe(5);
    expect(g.atencoes).toBe(2);
  });
});

describe('validadores exatos', () => {
  it('textoSeguro nas bordas', () => {
    expect(textoSeguro('a'.repeat(121))).toHaveLength(120);
    expect(textoSeguro('  x  ', 1)).toBe('x');
    expect(textoSeguro('\u0000\u001f\u007f')).toBe('');
    expect(textoSeguro('a b')).toBe('a b');
  });
  it('normalizarEntrada trunca site em 200 e rejeita cada campo', () => {
    expect(normalizarEntrada({ ...limpa, site: 'a'.repeat(250) }).site).toHaveLength(200);
    for (const campo of ['canal', 'promessa', 'pedido', 'beneficiario', 'escada', 'jaPagou']) {
      expect(normalizarEntrada({ ...limpa, [campo]: 'x' }), campo).toBeNull();
      expect(normalizarEntrada({ ...limpa, [campo]: 42 }), campo).toBeNull();
    }
    expect(normalizarEntrada({ ...limpa, valor: '0' }).valor).toBe(0);
    expect(normalizarEntrada({ ...limpa, usaNomeReal: 1, pedeDados: 'true', prometeSaque: null, grupoPressao: undefined }))
      .toMatchObject({ usaNomeReal: false, pedeDados: false, prometeSaque: false, grupoPressao: false });
  });
  it('lerParametros exato', () => {
    expect(lerParametros('?exemplo=1&outro=2')).toEqual({ exemplo: true });
    expect(lerParametros('exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=01')).toEqual({ exemplo: false });
    expect(lerParametros('?EXEMPLO=1')).toEqual({ exemplo: false });
    expect(lerParametros(42)).toEqual({ exemplo: false });
    expect(lerParametros(undefined)).toEqual({ exemplo: false });
  });
});

describe('store exato', () => {
  it('exportação exata e erros exatos de importação', () => {
    expect(exportarCasos([])).toBe(JSON.stringify({ app: 'tarefa-sem-pix', versao: 1, casos: [] }, null, 2));
    expect(importarCasos('x'.repeat(200001))).toEqual({ ok: false, erro: 'Arquivo grande demais ou inválido.' });
    expect(importarCasos(42)).toEqual({ ok: false, erro: 'Arquivo grande demais ou inválido.' });
    expect(importarCasos('lixo')).toEqual({ ok: false, erro: 'Arquivo não é um JSON válido.' });
    expect(importarCasos('{"app":"outro","casos":[]}')).toEqual({ ok: false, erro: 'Arquivo não parece uma exportação do Tarefa Sem Pix.' });
    expect(importarCasos('{"app":"tarefa-sem-pix","casos":{}}')).toEqual({ ok: false, erro: 'Arquivo não parece uma exportação do Tarefa Sem Pix.' });
    expect(importarCasos('null')).toEqual({ ok: false, erro: 'Arquivo não parece uma exportação do Tarefa Sem Pix.' });
  });
  it('truncamentos e padrões do caso salvo', () => {
    const st = storageFalso();
    const r = salvarCaso(st, { id: 'i'.repeat(50), rotulo: 'r'.repeat(100), salvoEm: 's'.repeat(40), entrada: limpa });
    expect(r.casos[0].id).toHaveLength(40);
    expect(r.casos[0].rotulo).toHaveLength(80);
    expect(r.casos[0].salvoEm).toHaveLength(30);
    const r2 = importarCasos(JSON.stringify({ app: 'tarefa-sem-pix', casos: [{ id: '', rotulo: '', salvoEm: 42, entrada: limpa }] }));
    expect(r2.casos[0]).toMatchObject({ id: 'caso', rotulo: 'Conferência salva', salvoEm: '' });
  });
  it('ordem, substituição, teto e apagar inexistente', () => {
    const st = storageFalso();
    salvarCaso(st, { id: 'a', rotulo: 'A', entrada: limpa });
    salvarCaso(st, { id: 'b', rotulo: 'B', entrada: limpa });
    expect(lerCasos(st).map((c) => c.id)).toEqual(['b', 'a']);
    salvarCaso(st, { id: 'a', rotulo: 'A2', entrada: limpa });
    expect(lerCasos(st).map((c) => c.id)).toEqual(['a', 'b']);
    expect(lerCasos(st)[0].rotulo).toBe('A2');
    expect(apagarCaso(st, 'zzz').casos.map((c) => c.id)).toEqual(['a', 'b']);
    expect(apagarCaso(st, 'a').casos.map((c) => c.id)).toEqual(['b']);
    const muitos = Array.from({ length: 25 }, (_, i) => ({ id: `c${i}`, rotulo: 'x', entrada: limpa }));
    const imp = importarCasos(JSON.stringify({ app: 'tarefa-sem-pix', casos: muitos }));
    expect(imp.casos).toHaveLength(20);
    expect(imp.casos[0].id).toBe('c0');
    expect(imp.casos[19].id).toBe('c19');
  });
  it('erros exatos de salvar e apagar', () => {
    expect(salvarCaso(storageFalso(), { entrada: null })).toEqual({ ok: false, erro: 'Conferência inválida para salvar.' });
    const cheio = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(cheio, { id: 'c1', entrada: limpa })).toEqual({ ok: false, erro: 'Armazenamento local indisponível neste navegador.' });
    expect(apagarCaso(cheio, 'c1')).toEqual({ ok: false, erro: 'Armazenamento local indisponível neste navegador.' });
    expect(CHAVE).toBe('tarefa-sem-pix:casos:v1');
  });
});

describe('relatório exato nos ramos', () => {
  it('moeda nas bordas', () => {
    expect(moeda(0)).toContain('0,00');
    expect(moeda(1000)).toContain('1.000,00');
    expect(moeda(300)).toContain('300,00');
  });
  it('relatório do golpe com valor e já-pagou, linha a linha', () => {
    const golpe = { ...limpa, site: 'bit.ly', canal: 'grupo', promessa: 'ganho-facil', pedido: 'pix-liberar', beneficiario: 'pessoa-fisica', escada: 'ganho-depois-pix', valor: 300, jaPagou: 'sim' };
    const linhas = montarRelatorio(golpe, avaliar(golpe)).split('\n');
    expect(linhas[0]).toBe('TAREFA SEM PIX - resumo da conferência');
    expect(linhas[1]).toBe('Veredito: PARE - isso é golpe de tarefa');
    expect(linhas[2]).toBe('Site conferido: bit.ly');
    expect(linhas[3]).toBe('Como chegou: Grupo de WhatsApp ou Telegram de tarefas');
    expect(linhas[4]).toBe('Promessa: Ganhar bem curtindo, avaliando ou assistindo');
    expect(linhas[5]).toBe('Pedido: Pix para liberar tarefa, nível ou saque');
    expect(linhas[6]).toBe('Beneficiário: Pessoa física');
    expect(linhas[7]).toBe('Escada do ganho: Recebi uns reais e depois pediram Pix maior');
    expect(linhas[8]).toContain('Valor pedido:');
    expect(linhas[8]).toContain('300,00');
    const texto = linhas.join('\n');
    expect(texto).toContain('[SINAL DE GOLPE]');
    expect(texto).toContain('Roteiro de saída:');
    expect(texto).toContain('1. Pare de pagar agora');
    expect(texto).toContain('Se já pagou:');
    expect(texto).toContain('- Peça o MED no seu banco agora:');
    expect(texto).toContain('Alertas:');
    expect(texto).toContain('Regras conferidas em 2026-12-20');
  });
  it('relatório confira traz selo CONFERIR e sem já-pagou', () => {
    const e = { ...limpa, canal: 'anuncio' };
    const texto = montarRelatorio(e, avaliar(e));
    expect(texto).toContain('[CONFERIR]');
    expect(texto).not.toContain('Se já pagou:');
    expect(texto).not.toContain('Valor pedido:');
  });
});
