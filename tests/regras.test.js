import { describe, it, expect } from 'vitest';
import { avaliar, analisarSite, extrairHost, validarEntrada, roteiroSaida, passosSeJaPagou, ROTULOS_VEREDITO } from '../src/lib/regras.js';

const limpa = {
  site: 'empresa.com.br', canal: 'eu-procurei', promessa: 'compativel',
  pedido: 'nenhum', beneficiario: 'nao-houve', escada: 'sem-escada',
  valor: null, usaNomeReal: false, pedeDados: false, prometeSaque: false,
  grupoPressao: false, jaPagou: 'nao',
};
const golpe = {
  site: 'bit.ly', canal: 'grupo', promessa: 'ganho-facil',
  pedido: 'pix-liberar', beneficiario: 'pessoa-fisica',
  escada: 'ganho-depois-pix', valor: 300, usaNomeReal: true,
  pedeDados: false, prometeSaque: true, grupoPressao: true, jaPagou: 'nao',
};

describe('extrairHost', () => {
  it('extrai host de URL completa, domínio solto e maiúsculas', () => {
    expect(extrairHost('https://empresa.com.br/vagas?x=1')).toBe('empresa.com.br');
    expect(extrairHost('  EMPRESA.COM.BR ')).toBe('empresa.com.br');
    expect(extrairHost('www.empresa.com.br')).toBe('www.empresa.com.br');
  });
  it('descarta usuário, porta e caminho', () => {
    expect(extrairHost('https://empresa.com.br@evil.exemplo:8080/x')).toBe('evil.exemplo');
  });
  it('lixo vira vazio, nunca lança', () => {
    for (const v of ['', '   ', null, undefined, 42, {}, 'sem-ponto', 'http://']) {
      expect(extrairHost(v)).toBe('');
    }
  });
  it('trunca entrada gigante', () => {
    expect(extrairHost('a'.repeat(5000))).toBe('');
  });
});

describe('analisarSite', () => {
  it('domínio brasileiro próprio é dominio-br', () => {
    expect(analisarSite('empresa.com.br').classe).toBe('dominio-br');
    expect(analisarSite('vagas.empresa.com.br').classe).toBe('dominio-br');
  });
  it('encurtador esconde o destino, inclusive subdomínio', () => {
    expect(analisarSite('bit.ly').classe).toBe('encurtador');
    expect(analisarSite('https://bit.ly/abc').classe).toBe('encurtador');
    expect(analisarSite('go.tinyurl.com').classe).toBe('encurtador');
  });
  it('plataforma gratuita é página descartável', () => {
    expect(analisarSite('tarefas-gratis.blogspot.com').classe).toBe('gratuito');
    expect(analisarSite('empresa.wixsite.com').classe).toBe('gratuito');
  });
  it('outro e vazio', () => {
    expect(analisarSite('site-qualquer.com').classe).toBe('outro');
    expect(analisarSite('').classe).toBe('vazio');
    expect(analisarSite(null).classe).toBe('vazio');
  });
  it('sufixo disfarçado não vira dominio-br', () => {
    expect(analisarSite('empresa.com.br.evil.exemplo').classe).toBe('outro');
  });
});

describe('validarEntrada', () => {
  it('entrada limpa completa não tem erro', () => {
    expect(validarEntrada(limpa)).toEqual([]);
  });
  it('cada campo fechado inválido gera um erro legível', () => {
    for (const campo of ['canal', 'promessa', 'pedido', 'beneficiario', 'escada', 'jaPagou']) {
      expect(validarEntrada({ ...limpa, [campo]: 'x' })).toHaveLength(1);
      expect(validarEntrada({ ...limpa, [campo]: '' })).toHaveLength(1);
    }
  });
  it('valor inválido gera erro; valor vazio é aceito', () => {
    for (const valor of ['300', NaN, Infinity, -1, 1000001]) {
      expect(validarEntrada({ ...limpa, valor })).toHaveLength(1);
    }
    for (const valor of [null, undefined, '', 0, 300]) {
      expect(validarEntrada({ ...limpa, valor })).toEqual([]);
    }
  });
  it('entrada que não é objeto gera erro único', () => {
    expect(validarEntrada(null)).toHaveLength(1);
    expect(validarEntrada('x')).toHaveLength(1);
    expect(validarEntrada(undefined)).toHaveLength(1);
  });
});

describe('avaliar', () => {
  it('proposta limpa completa confere, zero grave e zero atenção', () => {
    const r = avaliar(limpa);
    expect(r.ok).toBe(true);
    expect(r.veredito).toBe('confere');
    expect(r.rotulo).toBe(ROTULOS_VEREDITO.confere);
    expect(r.graves).toBe(0);
    expect(r.atencoes).toBe(0);
    expect(r.seJaPagou).toBeNull();
  });
  it('golpe da escada completo para, com vários graves', () => {
    const r = avaliar(golpe);
    expect(r.veredito).toBe('pare');
    expect(r.graves).toBeGreaterThanOrEqual(6);
    expect(r.rotulo).toContain('PARE');
  });
  it('entrada inválida devolve erros, sem veredito', () => {
    const r = avaliar({ ...limpa, canal: '' });
    expect(r.ok).toBe(false);
    expect(r.erros.length).toBeGreaterThan(0);
  });
  it('cada pedido de Pix sozinho para, mesmo com resto limpo', () => {
    for (const pedido of ['pix-liberar', 'pix-taxa', 'pix-empresa']) {
      expect(avaliar({ ...limpa, pedido }).veredito).toBe('pare');
    }
  });
  it('canal de desconhecido e grupo sozinhos param; anúncio pede conferir', () => {
    expect(avaliar({ ...limpa, canal: 'mensagem-desconhecido' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, canal: 'grupo' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, canal: 'anuncio' }).veredito).toBe('confira');
  });
  it('ganho fácil para; salário alto pede conferir', () => {
    expect(avaliar({ ...limpa, promessa: 'ganho-facil' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, promessa: 'salario-alto' }).veredito).toBe('confira');
  });
  it('beneficiário pessoa física e escada param', () => {
    expect(avaliar({ ...limpa, beneficiario: 'pessoa-fisica' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, beneficiario: 'empresa-desconhecida' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, escada: 'ganho-depois-pix' }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, escada: 'saldo-travado' }).veredito).toBe('pare');
  });
  it('pedidos graves param; nome real e pressão só pedem conferir', () => {
    expect(avaliar({ ...limpa, pedeDados: true }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, prometeSaque: true }).veredito).toBe('pare');
    expect(avaliar({ ...limpa, usaNomeReal: true }).veredito).toBe('confira');
    expect(avaliar({ ...limpa, grupoPressao: true }).veredito).toBe('confira');
  });
  it('só atenção vira confira, nunca confere', () => {
    const r = avaliar({ ...limpa, site: 'site-qualquer.com', beneficiario: 'nao-conferi', canal: 'nao-sei' });
    expect(r.veredito).toBe('confira');
    expect(r.graves).toBe(0);
    expect(r.atencoes).toBeGreaterThanOrEqual(3);
  });
  it('link encurtado sozinho é grave', () => {
    const r = avaliar({ ...limpa, site: 'bit.ly' });
    expect(r.veredito).toBe('pare');
    expect(r.sinais.find((s) => s.id === 'site').titulo).toContain('Link encurtado');
  });
  it('valor: com pedido grave, sem pedido atenção, ausente sem sinal', () => {
    const sinalValor = (entrada) => avaliar(entrada).sinais.find((s) => s.id === 'valor');
    expect(sinalValor({ ...limpa, pedido: 'pix-liberar', valor: 300 }).nivel).toBe('grave');
    expect(sinalValor({ ...limpa, pedido: 'ainda-nao', valor: 300 }).nivel).toBe('atencao');
    expect(sinalValor({ ...limpa, valor: 300 }).nivel).toBe('atencao');
    expect(sinalValor(limpa)).toBeUndefined();
    expect(sinalValor({ ...limpa, valor: '' })).toBeUndefined();
  });
  it('todo sinal carrega fonte e data', () => {
    for (const s of avaliar(golpe).sinais) {
      expect(s.fonte.length).toBeGreaterThan(10);
      expect(s.dataFonte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.titulo.length).toBeGreaterThan(3);
      expect(s.detalhe.length).toBeGreaterThan(10);
    }
  });
  it('já pagou traz passos com MED e boletim', () => {
    const r = avaliar({ ...golpe, jaPagou: 'sim' });
    expect(r.seJaPagou.length).toBeGreaterThanOrEqual(4);
    const titulos = r.seJaPagou.map((p) => p.titulo).join(' ');
    expect(titulos).toContain('MED');
    expect(titulos).toContain('boletim');
  });
  it('não sei em canal, promessa e escada pede conferir', () => {
    const r = avaliar({ ...limpa, canal: 'nao-sei', promessa: 'nao-sei', escada: 'nao-sei', pedido: 'ainda-nao' });
    expect(r.veredito).toBe('confira');
    expect(r.sinais.filter((s) => s.nivel === 'atencao').length).toBeGreaterThanOrEqual(4);
  });
  it('alertas sempre presentes e sem pedir senha', () => {
    const r = avaliar(limpa);
    expect(r.alertas.length).toBeGreaterThanOrEqual(3);
    expect(r.alertas.join(' ')).toContain('nunca pede senha');
  });
});

describe('roteiro e passos', () => {
  it('roteiro de saída manda parar de pagar e sair do grupo', () => {
    const roteiro = roteiroSaida();
    expect(roteiro.length).toBeGreaterThanOrEqual(6);
    expect(roteiro.join(' ')).toContain('Pare de pagar');
    expect(roteiro.join(' ')).toContain('Saia do grupo');
    expect(roteiro.join(' ')).toContain('canal oficial digitado à mão');
  });
  it('passos de quem já pagou têm fonte e data', () => {
    for (const p of passosSeJaPagou()) {
      expect(p.fonte.length).toBeGreaterThan(10);
      expect(p.dataFonte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
