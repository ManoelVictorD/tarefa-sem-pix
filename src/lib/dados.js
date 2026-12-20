// dados.js - sinais, fontes e validade do Tarefa Sem Pix.
//
// Cada regra carrega fonte e data. O campo `validoAte` é a marca de
// frescor: o teste de frescor FALHA quando a data passa, obrigando
// reconferir as fontes antes de qualquer nova publicação. Dado vencido
// nunca é exibido como atual.

export const FRESCOR = {
  atualizadoEm: '2026-12-20',
  // Janela curta de propósito: o golpe muda de roupa rápido (canal,
  // valor e desculpa variam); em 90 dias as fontes são reconferidas.
  validoAte: '2027-03-20',
};

export const REGRAS = {
  golpeTarefa: {
    fonte: 'Febraban (alerta do golpe da tarefa, conferido em 13/12/2026) - a vítima recebe uns reais no começo por tarefas simples e depois é convencida a fazer Pix cada vez maiores para liberar novas tarefas ou o saque',
    dataFonte: '2026-12-13',
  },
  falsoEmprego: {
    fonte: 'Febraban / Agência Brasil (alerta de mai/2026 sobre falso emprego, conferido em 13/12/2026) - trabalho de verdade nunca pede pagamento antes: taxa de treinamento, uniforme, exame ou material cobrada do candidato é golpe',
    dataFonte: '2026-12-13',
  },
  pagouAntes: {
    fonte: 'Febraban (conferido em 13/12/2026) - quem contrata paga o trabalhador; se você precisa pagar para começar a ganhar, a conta está invertida e é golpe',
    dataFonte: '2026-12-13',
  },
  saldoTravado: {
    fonte: 'Febraban (conferido em 13/12/2026) - saldo que aparece na tela mas só saca depois de um novo depósito não é ganho: é a isca da escada do golpe da tarefa',
    dataFonte: '2026-12-13',
  },
  empresaVerificavel: {
    fonte: 'Febraban / Agência Brasil (mai/2026, conferido em 13/12/2026) - confira a empresa fora da conversa: site oficial digitado à mão, CNPJ e canais oficiais; nome e logo de empresa conhecida são copiados pelo golpista',
    dataFonte: '2026-12-13',
  },
  dadosPessoais: {
    fonte: 'Febraban (conferido em 13/12/2026) - recrutador de verdade não pede senha, código de confirmação, foto de documento por conversa nem acesso remoto ao aparelho para liberar tarefa ou vaga',
    dataFonte: '2026-12-13',
  },
  med: {
    fonte: 'Banco Central - Mecanismo Especial de Devolução (MED): quem pagou Pix em golpe pode pedir a devolução pelo próprio banco, em até 80 dias, o quanto antes',
    dataFonte: '2026-12-13',
  },
  boletim: {
    fonte: 'Polícia Civil - boletim de ocorrência (inclusive na delegacia virtual da UF) registra o golpe e sustenta os pedidos ao banco e aos canais oficiais',
    dataFonte: '2026-12-13',
  },
};

// Opções fechadas do formulário (valores estáveis; o rótulo que a
// pessoa lê vive no index.html e no relatório).
export const OPCOES = {
  canal: ['mensagem-desconhecido', 'anuncio', 'grupo', 'eu-procurei', 'nao-sei'],
  promessa: ['ganho-facil', 'salario-alto', 'compativel', 'nao-sei'],
  pedido: ['pix-liberar', 'pix-taxa', 'pix-empresa', 'nenhum', 'ainda-nao'],
  beneficiario: ['pessoa-fisica', 'empresa-desconhecida', 'nao-houve', 'nao-conferi'],
  escada: ['ganho-depois-pix', 'saldo-travado', 'sem-escada', 'nao-sei'],
  jaPagou: ['nao', 'sim'],
};

export const ROTULOS_OPCAO = {
  canal: {
    'mensagem-desconhecido': 'Mensagem de número ou perfil desconhecido',
    anuncio: 'Anúncio em rede social ou busca',
    grupo: 'Grupo de WhatsApp ou Telegram de tarefas',
    'eu-procurei': 'Eu procurei a empresa ou a vaga no canal oficial',
    'nao-sei': 'Não sei / não lembro',
  },
  promessa: {
    'ganho-facil': 'Ganhar bem curtindo, avaliando ou assistindo',
    'salario-alto': 'Salário muito alto sem experiência nem seleção',
    compativel: 'Valor compatível com o trabalho e com seleção normal',
    'nao-sei': 'Não sei / não reparei',
  },
  pedido: {
    'pix-liberar': 'Pix para liberar tarefa, nível ou saque',
    'pix-taxa': 'Pix de taxa de treinamento, uniforme, exame ou material',
    'pix-empresa': 'Pix para empresa que não conheço',
    nenhum: 'Nunca pediram pagamento nenhum',
    'ainda-nao': 'Ainda não pediram, mas a conversa continua',
  },
  beneficiario: {
    'pessoa-fisica': 'Pessoa física',
    'empresa-desconhecida': 'Empresa que não conheço',
    'nao-houve': 'Não houve pagamento nem pedido',
    'nao-conferi': 'Não conferi o beneficiário',
  },
  escada: {
    'ganho-depois-pix': 'Recebi uns reais e depois pediram Pix maior',
    'saldo-travado': 'Saldo aparece, mas o saque exige novo depósito',
    'sem-escada': 'Nada disso: sem ganho isca e sem saldo travado',
    'nao-sei': 'Não sei / não reparei',
  },
  jaPagou: {
    nao: 'Ainda não paguei',
    sim: 'Já paguei',
  },
};
