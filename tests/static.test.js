import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');
const arquivosApp = () => ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    for (const arquivo of arquivosApp()) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: escada ameixa/coral, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--papel: #efe9fb');
    expect(css).toContain('--tinta: #241433');
    expect(css).toContain('--ameixa: #5b2a86');
    expect(css).toContain('--coral: #d94f1e');
    expect(css).toContain('--confere: #1e6b4a');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
    expect(css).toContain('.escada-degraus');
  });

  it('arquivos de UI dentro do limite de linhas (A88: até 800, ideal até 500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['encomenda-sem-taxa', 'Encomenda Sem Taxa', 'correios.com.br', 'etiqueta-veredito', 'codigo-barras', 'passaporte-certo', 'cnh-no-prazo'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js', 'src/styles.css', ...arquivosApp()]) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });

  it('sem travessão em nenhum material do app', () => {
    for (const arquivo of ['index.html', 'README.md', 'THREAT-MODEL.md', ...arquivosApp()]) {
      expect(ler(arquivo), arquivo).not.toContain('\u2014');
    }
  });

  it('a página nunca pede senha ou CPF e declara que não é site oficial', () => {
    const html = ler('index.html');
    expect(html).toContain('nunca pede senha, CPF ou cartão');
    expect(html).toContain('sem vínculo com empresa ou plataforma de tarefas');
    expect(html).not.toMatch(/type="password"/);
  });

  it('canário A49 presente no README e no THREAT-MODEL (sem acessar)', () => {
    const padrao = /(?:^|\s)https:\/\/[a-z0-9]+\.canarytokens\.com\/(?:\s|$)/m;
    expect(ler('README.md')).toMatch(padrao);
    expect(ler('THREAT-MODEL.md')).toMatch(padrao);
  });
});

describe('regressão: nascimento 19/12/2026', () => {
  it('service worker: isShell exato (sem endsWith vazio), shell network-first, cache v2 com observabilidade', () => {
    const sw = ler('public/sw.js');
    expect(sw).not.toContain("endsWith(p.replace('./', ''))");
    expect(sw).toContain("rel === p.replace('./', '')");
    expect(sw).toContain('tarefa-sem-pix-v2');
    expect(sw).toContain('./observabilidade-ui.js');
    expect(sw).toContain('network-first');
  });

  it('frescor com workflow agendado real (não só no push)', () => {
    const wf = ler('.github/workflows/frescor-dados.yml');
    expect(wf).toContain('schedule:');
    expect(wf).toContain('cron:');
    expect(wf).toContain('npm run check:frescor');
    expect(ler('package.json')).toContain('"check:frescor"');
    expect(ler('.github/workflows/actions.lock')).toContain('frescor-dados.yml');
  });

  it('nenhum parâmetro de URL muda regra, valor ou veredito', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/get\('hoje'\)|get\('valor'\)|get\('veredito'\)/);
    }
  });

  it('o site conferido nunca é acessado (sem fetch/XHR no app)', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
  });

  it('actions.lock tem workflows e dependencies, gitleaks com extend', () => {
    const lock = ler('.github/workflows/actions.lock');
    expect(lock).toContain('workflows:');
    expect(lock).toContain('dependencies:');
    const gitleaks = ler('.gitleaks.toml');
    expect(gitleaks).toContain('[extend]');
    expect(gitleaks).toContain('useDefault = true');
  });
});

describe('regressão AUD-01 20/12/2026: composição em escada, sem esqueleto de formulário em cartão', () => {
  it('topo desenha a escada do golpe em degraus e a navegação é um trilho de degraus', () => {
    const html = ler('index.html');
    expect(html).toContain('class="topo-escada"');
    expect(html.match(/class="degrau-golpe/g)).toHaveLength(4);
    expect(html.match(/class="trilho-degrau"/g)).toHaveLength(3);
    expect(html).not.toContain('cabecalho-interno');
  });

  it('cada pergunta é um degrau que sobe até o pico e desce para a saída', () => {
    const html = ler('index.html');
    const posicoes = [...html.matchAll(/degrau-form pos-(\d)/g)].map((m) => Number(m[1]));
    expect(posicoes).toEqual([0, 1, 2, 3, 4, 5, 4, 3, 2]);
    expect(html).toContain('degrau-pico');
    expect(html).toContain('class="patamar-salvos"');
    expect(html).toContain('class="patamar-fontes"');
    const css = ler('src/styles.css');
    expect(css).toContain('.trilho-degrau:nth-child(3)');
    expect(css).toContain('.degrau-form.pos-5');
    expect(css).not.toContain('.cabecalho-interno');
  });
});
