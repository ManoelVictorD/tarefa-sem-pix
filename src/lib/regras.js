// regras.js - o motor de conferência do Tarefa Sem Pix.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa viu
// (site da plataforma, canal, promessa, pedido de Pix, beneficiário,
// escada do ganho, valor, pressões) e a saída é o veredito no degrau,
// com cada sinal explicado e a fonte de cada regra. O endereço
// digitado NUNCA é acessado: ele é só texto analisado localmente.

import { REGRAS, OPCOES } from './dados.js';

export const ROTULOS_VEREDITO = {
  pare: 'PARE - isso é golpe de tarefa',
  confira: 'CONFIRA ANTES DE PAGAR QUALQUER PIX',
  confere: 'SEM SINAIS DO GOLPE DA TAREFA',
};

// Extrai o host de um texto qualquer (URL colada, domínio solto, texto
// com caminho). Retorna '' quando não há host reconhecível. Nunca lança.
export function extrairHost(texto) {
  if (typeof texto !== 'string') return '';
  const limpo = texto.trim().toLowerCase().slice(0, 300);
  if (!limpo) return '';
  const semEsquema = limpo.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  const host = semEsquema.split(/[/?#\s]/)[0].split('@').pop().split(':')[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}

const ENCURTADORES = ['bit.ly', 'tinyurl.com', 't.co', 'encurtador.dev', 'rebrand.ly', 'cutt.ly', 'is.gd', 's.id'];
const PLATAFORMAS_GRATUITAS = ['blogspot.com', 'wixsite.com', 'sites.google.com', 'wordpress.com', 'github.io', 'vercel.app', 'netlify.app'];

// Classifica o site da plataforma ou da vaga: 'vazio', 'encurtador'
// (esconde o destino), 'gratuito' (página descartável), 'dominio-br'
// (domínio próprio brasileiro, que sozinho não prova nada) ou 'outro'.
export function analisarSite(texto) {
  const host = extrairHost(texto);
  if (!host) return { host: '', classe: 'vazio' };
  if (ENCURTADORES.some((d) => host === d || host.endsWith(`.${d}`))) {
    return { host, classe: 'encurtador' };
  }
  if (PLATAFORMAS_GRATUITAS.some((d) => host === d || host.endsWith(`.${d}`))) {
    return { host, classe: 'gratuito' };
  }
  if (host.endsWith('.com.br')) return { host, classe: 'dominio-br' };
  return { host, classe: 'outro' };
}

export function validarEntrada(entrada) {
  const erros = [];
  if (!entrada || typeof entrada !== 'object') return ['Preencha a conferência para ver o veredito.'];
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte como a proposta chegou até você.');
  if (!OPCOES.promessa.includes(entrada.promessa)) erros.push('Conte o que prometeram de ganho ou salário.');
  if (!OPCOES.pedido.includes(entrada.pedido)) erros.push('Conte se pediram algum Pix ou pagamento.');
  if (!OPCOES.beneficiario.includes(entrada.beneficiario)) erros.push('Conte quem aparece como beneficiário do Pix.');
  if (!OPCOES.escada.includes(entrada.escada)) erros.push('Conte se houve ganho pequeno, saldo travado ou nada disso.');
  if (!OPCOES.jaPagou.includes(entrada.jaPagou)) erros.push('Conte se você já pagou alguma coisa.');
  const valor = entrada.valor;
  if (valor !== null && valor !== undefined && valor !== '') {
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 1000000) {
      erros.push('O valor pedido precisa ser um número válido (ou deixe em branco).');
    }
  }
  return erros;
}

function sinal(id, nivel, titulo, detalhe, regra) {
  return { id, nivel, titulo, detalhe, fonte: regra.fonte, dataFonte: regra.dataFonte };
}

// Avalia a proposta conferida. Níveis: 'grave' (golpe), 'atencao'
// (conferir), 'ok' (sem sinal do golpe). Veredito: qualquer grave
// vira 'pare'; senão qualquer atenção vira 'confira'; senão 'confere'.
export function avaliar(entrada) {
  const erros = validarEntrada(entrada);
  if (erros.length) return { ok: false, erros };

  const sinais = [];
  const site = analisarSite(entrada.site);

  if (site.classe === 'vazio') {
    sinais.push(sinal('site', 'ok', 'Sem site de plataforma informado',
      'Nenhum endereço para conferir. Se mandarem um link, não entre por ele: procure a empresa pelo canal oficial digitado à mão.', REGRAS.empresaVerificavel));
  } else if (site.classe === 'encurtador') {
    sinais.push(sinal('site', 'grave', `Link encurtado esconde o destino: ${site.host}`,
      'Encurtador esconde para onde o link leva. Plataforma séria de trabalho não recruta por link que esconde o destino.', REGRAS.empresaVerificavel));
  } else if (site.classe === 'gratuito') {
    sinais.push(sinal('site', 'atencao', `Página em plataforma gratuita: ${site.host}`,
      'Página descartável em plataforma gratuita qualquer um cria em minutos. Confira a empresa fora dessa página, pelo canal oficial.', REGRAS.empresaVerificavel));
  } else if (site.classe === 'dominio-br') {
    sinais.push(sinal('site', 'ok', `Domínio brasileiro próprio: ${site.host}`,
      'Domínio .com.br próprio é um ponto a favor, mas sozinho não prova nada: confira CNPJ, endereço e canais oficiais fora da conversa.', REGRAS.empresaVerificavel));
  } else {
    sinais.push(sinal('site', 'atencao', `Site fora do domínio da empresa: ${site.host}`,
      'O endereço não é um domínio brasileiro próprio da empresa. Confira quem está por trás dele antes de mandar qualquer dado ou Pix.', REGRAS.empresaVerificavel));
  }

  if (entrada.canal === 'eu-procurei') {
    sinais.push(sinal('canal', 'ok', 'Você procurou no canal oficial',
      'É o caminho seguro: procurar a empresa ou a vaga pelo canal oficial, sem depender de mensagem de desconhecido.', REGRAS.empresaVerificavel));
  } else if (entrada.canal === 'mensagem-desconhecido') {
    sinais.push(sinal('canal', 'grave', 'Proposta chegou de desconhecido',
      'Número ou perfil desconhecido oferecendo renda extra por tarefa é a porta de entrada do golpe da tarefa. Não pague nada para essa pessoa.', REGRAS.golpeTarefa));
  } else if (entrada.canal === 'grupo') {
    sinais.push(sinal('canal', 'grave', 'Grupo de tarefas no WhatsApp ou Telegram',
      'Grupo de tarefas com prints de ganho e gente comemorando saque é o cenário montado do golpe: os outros participantes podem ser o próprio golpista.', REGRAS.golpeTarefa));
  } else if (entrada.canal === 'anuncio') {
    sinais.push(sinal('canal', 'atencao', 'Proposta vinda de anúncio',
      'Anúncio de renda extra fácil é isca conhecida. Confira a empresa fora do anúncio, pelo canal oficial digitado à mão.', REGRAS.golpeTarefa));
  } else {
    sinais.push(sinal('canal', 'atencao', 'Canal não lembrado',
      'Se a proposta chegou de desconhecido, anúncio ou grupo de tarefas, trate como golpe. Na dúvida, procure a empresa pelo canal oficial.', REGRAS.empresaVerificavel));
  }

  if (entrada.promessa === 'compativel') {
    sinais.push(sinal('promessa', 'ok', 'Promessa compatível com o trabalho',
      'Valor compatível, com seleção normal, é o desenho de uma vaga de verdade. Mesmo assim, nunca pague para trabalhar.', REGRAS.falsoEmprego));
  } else if (entrada.promessa === 'ganho-facil') {
    sinais.push(sinal('promessa', 'grave', 'Ganhar bem curtindo ou avaliando',
      'Ninguém paga bem por curtida, avaliação ou vídeo assistido. A tarefa simples é só a isca para o Pix que vem depois.', REGRAS.golpeTarefa));
  } else if (entrada.promessa === 'salario-alto') {
    sinais.push(sinal('promessa', 'atencao', 'Salário alto sem experiência nem seleção',
      'Salário muito acima do mercado, sem experiência e sem seleção de verdade, é promessa de falso emprego. Confira a vaga no canal oficial da empresa.', REGRAS.falsoEmprego));
  } else {
    sinais.push(sinal('promessa', 'atencao', 'Promessa não reparada',
      'Repare no valor prometido: ganho fácil por tarefa simples e salário alto sem seleção são sinais fortes do golpe.', REGRAS.golpeTarefa));
  }

  if (entrada.pedido === 'nenhum') {
    sinais.push(sinal('pedido', 'ok', 'Nunca pediram pagamento',
      'É assim que trabalho de verdade funciona: quem contrata paga você, nunca o contrário.', REGRAS.pagouAntes));
  } else if (entrada.pedido === 'pix-liberar') {
    sinais.push(sinal('pedido', 'grave', 'Pix para liberar tarefa ou saque',
      'Pagar para liberar tarefa, nível ou saque é o coração do golpe da tarefa. O próximo pedido vai ser maior, e o saque nunca vem.', REGRAS.golpeTarefa));
  } else if (entrada.pedido === 'pix-taxa') {
    sinais.push(sinal('pedido', 'grave', 'Taxa de treinamento, uniforme ou exame',
      'Empresa de verdade não cobra do candidato taxa de treinamento, uniforme, exame ou material antes de contratar. Isso é falso emprego.', REGRAS.falsoEmprego));
  } else if (entrada.pedido === 'pix-empresa') {
    sinais.push(sinal('pedido', 'grave', 'Pix para empresa desconhecida',
      'Pagamento para começar a trabalhar, para empresa que você não conhece, não é investimento: é o golpe cobrando a entrada.', REGRAS.pagouAntes));
  } else {
    sinais.push(sinal('pedido', 'atencao', 'Pedido ainda não apareceu',
      'A conversa continua e o pedido costuma vir depois do primeiro ganho. Se pedirem qualquer Pix, pare na hora: trabalho não cobra entrada.', REGRAS.golpeTarefa));
  }

  if (entrada.beneficiario === 'nao-houve') {
    sinais.push(sinal('beneficiario', 'ok', 'Sem beneficiário porque não houve pedido',
      'Sem pedido de Pix, não há beneficiário para conferir. Se aparecer um, leia o nome na tela do banco antes de qualquer coisa.', REGRAS.pagouAntes));
  } else if (entrada.beneficiario === 'pessoa-fisica') {
    sinais.push(sinal('beneficiario', 'grave', 'Beneficiário pessoa física',
      'Pix de tarefa ou de vaga para uma pessoa física não paga tarefa nem emprego nenhum: paga o golpista.', REGRAS.golpeTarefa));
  } else if (entrada.beneficiario === 'empresa-desconhecida') {
    sinais.push(sinal('beneficiario', 'grave', 'Beneficiário empresa desconhecida',
      'Se o beneficiário é uma empresa que você não conhece e não é a contratante verificável, o dinheiro não está liberando nada.', REGRAS.pagouAntes));
  } else {
    sinais.push(sinal('beneficiario', 'atencao', 'Beneficiário não conferido',
      'Antes de confirmar, leia o beneficiário na tela do banco: pessoa física ou empresa desconhecida significa pare.', REGRAS.pagouAntes));
  }

  if (entrada.escada === 'sem-escada') {
    sinais.push(sinal('escada', 'ok', 'Sem ganho isca e sem saldo travado',
      'Sem o ganho pequeno de isca e sem saldo que só saca com depósito, a escada do golpe não apareceu.', REGRAS.saldoTravado));
  } else if (entrada.escada === 'ganho-depois-pix') {
    sinais.push(sinal('escada', 'grave', 'Ganho pequeno e depois Pix maior',
      'Receber uns reais no começo e depois ter que pagar mais para continuar é a escada descrita pela Febraban: cada degrau pede um Pix maior e o ganho de verdade nunca sai.', REGRAS.golpeTarefa));
  } else if (entrada.escada === 'saldo-travado') {
    sinais.push(sinal('escada', 'grave', 'Saldo travado que exige depósito',
      'Saldo na tela que só saca depois de novo depósito não é dinheiro seu: é número desenhado pelo golpista para você pagar de novo.', REGRAS.saldoTravado));
  } else {
    sinais.push(sinal('escada', 'atencao', 'Escada não reparada',
      'Repare se já caiu um ganho pequeno ou se há saldo travado: os dois são o mecanismo central do golpe da tarefa.', REGRAS.saldoTravado));
  }

  const valor = entrada.valor === '' || entrada.valor === undefined ? null : entrada.valor;
  if (valor !== null) {
    if (entrada.pedido === 'nenhum') {
      sinais.push(sinal('valor', 'atencao', 'Valor apareceu sem pedido declarado',
        'Você informou um valor, mas disse que nunca pediram pagamento. Confira a conversa: se há valor para pagar, há pedido, e pedido para trabalhar é golpe.', REGRAS.pagouAntes));
    } else if (entrada.pedido === 'ainda-nao') {
      sinais.push(sinal('valor', 'atencao', 'Valor já circula na conversa',
        'Valor de entrada, nível ou liberação circulando na conversa é o pedido se formando. Não pague quando ele chegar.', REGRAS.golpeTarefa));
    } else {
      sinais.push(sinal('valor', 'grave', 'Valor pedido para você ganhar',
        'Qualquer valor cobrado para liberar tarefa, vaga ou saque é dinheiro para o golpista, seja pequeno ou grande. O próximo degrau pede mais.', REGRAS.golpeTarefa));
    }
  }

  if (entrada.usaNomeReal) {
    sinais.push(sinal('nome-real', 'atencao', 'Usa nome de empresa conhecida',
      'Nome, logo e foto de empresa conhecida são copiados em minutos. O que prova é o canal oficial da empresa, procurado por você fora da conversa.', REGRAS.empresaVerificavel));
  }
  if (entrada.pedeDados) {
    sinais.push(sinal('dados', 'grave', 'Pede senha, código ou documento',
      'Recrutador de verdade não pede senha, código de confirmação, foto de documento por conversa nem acesso remoto ao aparelho. Quem pede quer seus dados, não seu trabalho.', REGRAS.dadosPessoais));
  }
  if (entrada.prometeSaque) {
    sinais.push(sinal('promessa-saque', 'grave', 'Promete saque maior após depositar',
      'Promessa de sacar muito mais depois do depósito é o fecho da escada: depois do Pix, aparece outra taxa, outro nível, outro bloqueio.', REGRAS.saldoTravado));
  }
  if (entrada.grupoPressao) {
    sinais.push(sinal('pressao-grupo', 'atencao', 'Pressão e prints de ganho no grupo',
      'Prints de ganho e gente apressando você no grupo são pressão fabricada. Print se falsifica em minutos e participante pode ser o próprio golpista.', REGRAS.golpeTarefa));
  }

  const graves = sinais.filter((s) => s.nivel === 'grave').length;
  const atencoes = sinais.filter((s) => s.nivel === 'atencao').length;
  const veredito = graves > 0 ? 'pare' : atencoes > 0 ? 'confira' : 'confere';

  return {
    ok: true,
    veredito,
    rotulo: ROTULOS_VEREDITO[veredito],
    graves,
    atencoes,
    sinais,
    roteiro: roteiroSaida(),
    seJaPagou: entrada.jaPagou === 'sim' ? passosSeJaPagou() : null,
    alertas: [
      'Trabalho de verdade nunca pede Pix antes: quem contrata paga você.',
      'Não tente recuperar o que já pagou pagando mais: cada degrau pede um Pix maior.',
      'Esta página nunca pede senha, CPF ou cartão, e nunca acessa o endereço que você digitou.',
    ],
  };
}

export function roteiroSaida() {
  return [
    'Pare de pagar agora: nenhum Pix novo libera tarefa, vaga ou saque de verdade.',
    'Não tente recuperar o que já foi pagando mais um valor. É exatamente esse degrau que o golpe espera.',
    'Saia do grupo, bloqueie o número ou perfil e não responda a quem prometer recuperar seu dinheiro por uma taxa.',
    'Se a vaga era de uma empresa conhecida, procure a empresa pelo canal oficial digitado à mão e pergunte se a vaga existe.',
    'Confira a empresa fora da conversa: site oficial, CNPJ, endereço e telefone publicados por ela, nunca os que vieram na mensagem.',
    'Guarde prints da conversa, do grupo, dos comprovantes e do beneficiário de cada Pix.',
    'Denuncie a conversa como fraude no aplicativo onde ela chegou e avise quem você conhece que recebeu a mesma proposta.',
  ];
}

export function passosSeJaPagou() {
  return [
    { titulo: 'Peça o MED no seu banco agora', detalhe: 'Se pagou por Pix, abra o aplicativo do seu banco e peça a devolução pelo Mecanismo Especial de Devolução (MED), contando que foi golpe da tarefa ou falso emprego. O pedido pode ser feito em até 80 dias, mas quanto antes, maior a chance de o valor ainda estar na conta de destino.', fonte: REGRAS.med.fonte, dataFonte: REGRAS.med.dataFonte },
    { titulo: 'Registre o boletim de ocorrência', detalhe: 'Faça o boletim de ocorrência na delegacia virtual da sua UF (ou presencialmente), guardando comprovantes, prints da conversa e do grupo, e a chave Pix ou os dados do beneficiário.', fonte: REGRAS.boletim.fonte, dataFonte: REGRAS.boletim.dataFonte },
    { titulo: 'Avise o banco e guarde tudo', detalhe: 'Guarde comprovante, horário, valor e beneficiário de cada Pix da escada. Se o banco pedir, apresente o boletim de ocorrência: ele sustenta o pedido de devolução.', fonte: REGRAS.med.fonte, dataFonte: REGRAS.med.dataFonte },
    { titulo: 'Troque senhas se você informou dados', detalhe: 'Se informou senha, código, foto de documento ou deu acesso remoto ao aparelho, troque as senhas afetadas pelos canais oficiais, avise o banco e ative a verificação em duas etapas onde der.', fonte: REGRAS.dadosPessoais.fonte, dataFonte: REGRAS.dadosPessoais.dataFonte },
    { titulo: 'Não pague para recuperar', detalhe: 'Depois do golpe costuma aparecer outra pessoa prometendo recuperar o dinheiro mediante taxa. É o mesmo golpe com outra roupa: recuperação de Pix é pelo banco, pelo MED, sem taxa para desconhecido.', fonte: REGRAS.golpeTarefa.fonte, dataFonte: REGRAS.golpeTarefa.dataFonte },
  ];
}
