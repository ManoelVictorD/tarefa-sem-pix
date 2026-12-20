// golden.test.js - textos exatos de sinais, erros, roteiro, passos e
// relatório. Golden de propósito: mudar qualquer frase do veredito
// exige revisar este arquivo, e mutante de string literal morre aqui.
import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada, roteiroSaida, passosSeJaPagou } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';

const limpa = {"site":"empresa.com.br","canal":"eu-procurei","promessa":"compativel","pedido":"nenhum","beneficiario":"nao-houve","escada":"sem-escada","valor":null,"usaNomeReal":false,"pedeDados":false,"prometeSaque":false,"grupoPressao":false,"jaPagou":"nao"};
const cenarios = [
  limpa,
  { ...limpa, site: 'bit.ly', canal: 'grupo', promessa: 'ganho-facil', pedido: 'pix-liberar', beneficiario: 'pessoa-fisica', escada: 'ganho-depois-pix', valor: 300, usaNomeReal: true, pedeDados: true, prometeSaque: true, grupoPressao: true, jaPagou: 'sim' },
  { ...limpa, site: 'tarefas.blogspot.com', canal: 'anuncio', promessa: 'salario-alto', pedido: 'pix-taxa', beneficiario: 'empresa-desconhecida', escada: 'saldo-travado', valor: 150 },
  { ...limpa, site: 'site-qualquer.com', canal: 'mensagem-desconhecido', promessa: 'nao-sei', pedido: 'pix-empresa', beneficiario: 'nao-conferi', escada: 'nao-sei', valor: 80 },
  { ...limpa, site: '', canal: 'nao-sei', pedido: 'ainda-nao', valor: 99 },
  { ...limpa, valor: 50 },
];

const SINAIS_ESPERADOS = [
  [
    "site",
    "ok",
    "Domínio brasileiro próprio: empresa.com.br",
    "Domínio .com.br próprio é um ponto a favor, mas sozinho não prova nada: confira CNPJ, endereço e canais oficiais fora da conversa."
  ],
  [
    "canal",
    "ok",
    "Você procurou no canal oficial",
    "É o caminho seguro: procurar a empresa ou a vaga pelo canal oficial, sem depender de mensagem de desconhecido."
  ],
  [
    "promessa",
    "ok",
    "Promessa compatível com o trabalho",
    "Valor compatível, com seleção normal, é o desenho de uma vaga de verdade. Mesmo assim, nunca pague para trabalhar."
  ],
  [
    "pedido",
    "ok",
    "Nunca pediram pagamento",
    "É assim que trabalho de verdade funciona: quem contrata paga você, nunca o contrário."
  ],
  [
    "beneficiario",
    "ok",
    "Sem beneficiário porque não houve pedido",
    "Sem pedido de Pix, não há beneficiário para conferir. Se aparecer um, leia o nome na tela do banco antes de qualquer coisa."
  ],
  [
    "escada",
    "ok",
    "Sem ganho isca e sem saldo travado",
    "Sem o ganho pequeno de isca e sem saldo que só saca com depósito, a escada do golpe não apareceu."
  ],
  [
    "site",
    "grave",
    "Link encurtado esconde o destino: bit.ly",
    "Encurtador esconde para onde o link leva. Plataforma séria de trabalho não recruta por link que esconde o destino."
  ],
  [
    "canal",
    "grave",
    "Grupo de tarefas no WhatsApp ou Telegram",
    "Grupo de tarefas com prints de ganho e gente comemorando saque é o cenário montado do golpe: os outros participantes podem ser o próprio golpista."
  ],
  [
    "promessa",
    "grave",
    "Ganhar bem curtindo ou avaliando",
    "Ninguém paga bem por curtida, avaliação ou vídeo assistido. A tarefa simples é só a isca para o Pix que vem depois."
  ],
  [
    "pedido",
    "grave",
    "Pix para liberar tarefa ou saque",
    "Pagar para liberar tarefa, nível ou saque é o coração do golpe da tarefa. O próximo pedido vai ser maior, e o saque nunca vem."
  ],
  [
    "beneficiario",
    "grave",
    "Beneficiário pessoa física",
    "Pix de tarefa ou de vaga para uma pessoa física não paga tarefa nem emprego nenhum: paga o golpista."
  ],
  [
    "escada",
    "grave",
    "Ganho pequeno e depois Pix maior",
    "Receber uns reais no começo e depois ter que pagar mais para continuar é a escada descrita pela Febraban: cada degrau pede um Pix maior e o ganho de verdade nunca sai."
  ],
  [
    "valor",
    "grave",
    "Valor pedido para você ganhar",
    "Qualquer valor cobrado para liberar tarefa, vaga ou saque é dinheiro para o golpista, seja pequeno ou grande. O próximo degrau pede mais."
  ],
  [
    "nome-real",
    "atencao",
    "Usa nome de empresa conhecida",
    "Nome, logo e foto de empresa conhecida são copiados em minutos. O que prova é o canal oficial da empresa, procurado por você fora da conversa."
  ],
  [
    "dados",
    "grave",
    "Pede senha, código ou documento",
    "Recrutador de verdade não pede senha, código de confirmação, foto de documento por conversa nem acesso remoto ao aparelho. Quem pede quer seus dados, não seu trabalho."
  ],
  [
    "promessa-saque",
    "grave",
    "Promete saque maior após depositar",
    "Promessa de sacar muito mais depois do depósito é o fecho da escada: depois do Pix, aparece outra taxa, outro nível, outro bloqueio."
  ],
  [
    "pressao-grupo",
    "atencao",
    "Pressão e prints de ganho no grupo",
    "Prints de ganho e gente apressando você no grupo são pressão fabricada. Print se falsifica em minutos e participante pode ser o próprio golpista."
  ],
  [
    "site",
    "atencao",
    "Página em plataforma gratuita: tarefas.blogspot.com",
    "Página descartável em plataforma gratuita qualquer um cria em minutos. Confira a empresa fora dessa página, pelo canal oficial."
  ],
  [
    "canal",
    "atencao",
    "Proposta vinda de anúncio",
    "Anúncio de renda extra fácil é isca conhecida. Confira a empresa fora do anúncio, pelo canal oficial digitado à mão."
  ],
  [
    "promessa",
    "atencao",
    "Salário alto sem experiência nem seleção",
    "Salário muito acima do mercado, sem experiência e sem seleção de verdade, é promessa de falso emprego. Confira a vaga no canal oficial da empresa."
  ],
  [
    "pedido",
    "grave",
    "Taxa de treinamento, uniforme ou exame",
    "Empresa de verdade não cobra do candidato taxa de treinamento, uniforme, exame ou material antes de contratar. Isso é falso emprego."
  ],
  [
    "beneficiario",
    "grave",
    "Beneficiário empresa desconhecida",
    "Se o beneficiário é uma empresa que você não conhece e não é a contratante verificável, o dinheiro não está liberando nada."
  ],
  [
    "escada",
    "grave",
    "Saldo travado que exige depósito",
    "Saldo na tela que só saca depois de novo depósito não é dinheiro seu: é número desenhado pelo golpista para você pagar de novo."
  ],
  [
    "valor",
    "grave",
    "Valor pedido para você ganhar",
    "Qualquer valor cobrado para liberar tarefa, vaga ou saque é dinheiro para o golpista, seja pequeno ou grande. O próximo degrau pede mais."
  ],
  [
    "site",
    "atencao",
    "Site fora do domínio da empresa: site-qualquer.com",
    "O endereço não é um domínio brasileiro próprio da empresa. Confira quem está por trás dele antes de mandar qualquer dado ou Pix."
  ],
  [
    "canal",
    "grave",
    "Proposta chegou de desconhecido",
    "Número ou perfil desconhecido oferecendo renda extra por tarefa é a porta de entrada do golpe da tarefa. Não pague nada para essa pessoa."
  ],
  [
    "promessa",
    "atencao",
    "Promessa não reparada",
    "Repare no valor prometido: ganho fácil por tarefa simples e salário alto sem seleção são sinais fortes do golpe."
  ],
  [
    "pedido",
    "grave",
    "Pix para empresa desconhecida",
    "Pagamento para começar a trabalhar, para empresa que você não conhece, não é investimento: é o golpe cobrando a entrada."
  ],
  [
    "beneficiario",
    "atencao",
    "Beneficiário não conferido",
    "Antes de confirmar, leia o beneficiário na tela do banco: pessoa física ou empresa desconhecida significa pare."
  ],
  [
    "escada",
    "atencao",
    "Escada não reparada",
    "Repare se já caiu um ganho pequeno ou se há saldo travado: os dois são o mecanismo central do golpe da tarefa."
  ],
  [
    "valor",
    "grave",
    "Valor pedido para você ganhar",
    "Qualquer valor cobrado para liberar tarefa, vaga ou saque é dinheiro para o golpista, seja pequeno ou grande. O próximo degrau pede mais."
  ],
  [
    "site",
    "ok",
    "Sem site de plataforma informado",
    "Nenhum endereço para conferir. Se mandarem um link, não entre por ele: procure a empresa pelo canal oficial digitado à mão."
  ],
  [
    "canal",
    "atencao",
    "Canal não lembrado",
    "Se a proposta chegou de desconhecido, anúncio ou grupo de tarefas, trate como golpe. Na dúvida, procure a empresa pelo canal oficial."
  ],
  [
    "promessa",
    "ok",
    "Promessa compatível com o trabalho",
    "Valor compatível, com seleção normal, é o desenho de uma vaga de verdade. Mesmo assim, nunca pague para trabalhar."
  ],
  [
    "pedido",
    "atencao",
    "Pedido ainda não apareceu",
    "A conversa continua e o pedido costuma vir depois do primeiro ganho. Se pedirem qualquer Pix, pare na hora: trabalho não cobra entrada."
  ],
  [
    "beneficiario",
    "ok",
    "Sem beneficiário porque não houve pedido",
    "Sem pedido de Pix, não há beneficiário para conferir. Se aparecer um, leia o nome na tela do banco antes de qualquer coisa."
  ],
  [
    "escada",
    "ok",
    "Sem ganho isca e sem saldo travado",
    "Sem o ganho pequeno de isca e sem saldo que só saca com depósito, a escada do golpe não apareceu."
  ],
  [
    "valor",
    "atencao",
    "Valor já circula na conversa",
    "Valor de entrada, nível ou liberação circulando na conversa é o pedido se formando. Não pague quando ele chegar."
  ],
  [
    "site",
    "ok",
    "Domínio brasileiro próprio: empresa.com.br",
    "Domínio .com.br próprio é um ponto a favor, mas sozinho não prova nada: confira CNPJ, endereço e canais oficiais fora da conversa."
  ],
  [
    "canal",
    "ok",
    "Você procurou no canal oficial",
    "É o caminho seguro: procurar a empresa ou a vaga pelo canal oficial, sem depender de mensagem de desconhecido."
  ],
  [
    "promessa",
    "ok",
    "Promessa compatível com o trabalho",
    "Valor compatível, com seleção normal, é o desenho de uma vaga de verdade. Mesmo assim, nunca pague para trabalhar."
  ],
  [
    "pedido",
    "ok",
    "Nunca pediram pagamento",
    "É assim que trabalho de verdade funciona: quem contrata paga você, nunca o contrário."
  ],
  [
    "beneficiario",
    "ok",
    "Sem beneficiário porque não houve pedido",
    "Sem pedido de Pix, não há beneficiário para conferir. Se aparecer um, leia o nome na tela do banco antes de qualquer coisa."
  ],
  [
    "escada",
    "ok",
    "Sem ganho isca e sem saldo travado",
    "Sem o ganho pequeno de isca e sem saldo que só saca com depósito, a escada do golpe não apareceu."
  ],
  [
    "valor",
    "atencao",
    "Valor apareceu sem pedido declarado",
    "Você informou um valor, mas disse que nunca pediram pagamento. Confira a conversa: se há valor para pagar, há pedido, e pedido para trabalhar é golpe."
  ]
];
const ERROS_ESPERADOS = [
  "Conte como a proposta chegou até você.",
  "Conte o que prometeram de ganho ou salário.",
  "Conte se pediram algum Pix ou pagamento.",
  "Conte quem aparece como beneficiário do Pix.",
  "Conte se houve ganho pequeno, saldo travado ou nada disso.",
  "Conte se você já pagou alguma coisa."
];
const ROTEIRO_ESPERADO = [
  "Pare de pagar agora: nenhum Pix novo libera tarefa, vaga ou saque de verdade.",
  "Não tente recuperar o que já foi pagando mais um valor. É exatamente esse degrau que o golpe espera.",
  "Saia do grupo, bloqueie o número ou perfil e não responda a quem prometer recuperar seu dinheiro por uma taxa.",
  "Se a vaga era de uma empresa conhecida, procure a empresa pelo canal oficial digitado à mão e pergunte se a vaga existe.",
  "Confira a empresa fora da conversa: site oficial, CNPJ, endereço e telefone publicados por ela, nunca os que vieram na mensagem.",
  "Guarde prints da conversa, do grupo, dos comprovantes e do beneficiário de cada Pix.",
  "Denuncie a conversa como fraude no aplicativo onde ela chegou e avise quem você conhece que recebeu a mesma proposta."
];
const PASSOS_ESPERADOS = [
  [
    "Peça o MED no seu banco agora",
    "Se pagou por Pix, abra o aplicativo do seu banco e peça a devolução pelo Mecanismo Especial de Devolução (MED), contando que foi golpe da tarefa ou falso emprego. O pedido pode ser feito em até 80 dias, mas quanto antes, maior a chance de o valor ainda estar na conta de destino."
  ],
  [
    "Registre o boletim de ocorrência",
    "Faça o boletim de ocorrência na delegacia virtual da sua UF (ou presencialmente), guardando comprovantes, prints da conversa e do grupo, e a chave Pix ou os dados do beneficiário."
  ],
  [
    "Avise o banco e guarde tudo",
    "Guarde comprovante, horário, valor e beneficiário de cada Pix da escada. Se o banco pedir, apresente o boletim de ocorrência: ele sustenta o pedido de devolução."
  ],
  [
    "Troque senhas se você informou dados",
    "Se informou senha, código, foto de documento ou deu acesso remoto ao aparelho, troque as senhas afetadas pelos canais oficiais, avise o banco e ative a verificação em duas etapas onde der."
  ],
  [
    "Não pague para recuperar",
    "Depois do golpe costuma aparecer outra pessoa prometendo recuperar o dinheiro mediante taxa. É o mesmo golpe com outra roupa: recuperação de Pix é pelo banco, pelo MED, sem taxa para desconhecido."
  ]
];
const RELATORIO_ESPERADO = "TAREFA SEM PIX - resumo da conferência\nVeredito: SEM SINAIS DO GOLPE DA TAREFA\nSite conferido: empresa.com.br\nComo chegou: Eu procurei a empresa ou a vaga no canal oficial\nPromessa: Valor compatível com o trabalho e com seleção normal\nPedido: Nunca pediram pagamento nenhum\nBeneficiário: Não houve pagamento nem pedido\nEscada do ganho: Nada disso: sem ganho isca e sem saldo travado\n\nSinais conferidos:\n- [OK] Domínio brasileiro próprio: empresa.com.br: Domínio .com.br próprio é um ponto a favor, mas sozinho não prova nada: confira CNPJ, endereço e canais oficiais fora da conversa. [Febraban / Agência Brasil (mai/2026, conferido em 13/12/2026) - confira a empresa fora da conversa: site oficial digitado à mão, CNPJ e canais oficiais; nome e logo de empresa conhecida são copiados pelo golpista; conferido em 2026-12-13]\n- [OK] Você procurou no canal oficial: É o caminho seguro: procurar a empresa ou a vaga pelo canal oficial, sem depender de mensagem de desconhecido. [Febraban / Agência Brasil (mai/2026, conferido em 13/12/2026) - confira a empresa fora da conversa: site oficial digitado à mão, CNPJ e canais oficiais; nome e logo de empresa conhecida são copiados pelo golpista; conferido em 2026-12-13]\n- [OK] Promessa compatível com o trabalho: Valor compatível, com seleção normal, é o desenho de uma vaga de verdade. Mesmo assim, nunca pague para trabalhar. [Febraban / Agência Brasil (alerta de mai/2026 sobre falso emprego, conferido em 13/12/2026) - trabalho de verdade nunca pede pagamento antes: taxa de treinamento, uniforme, exame ou material cobrada do candidato é golpe; conferido em 2026-12-13]\n- [OK] Nunca pediram pagamento: É assim que trabalho de verdade funciona: quem contrata paga você, nunca o contrário. [Febraban (conferido em 13/12/2026) - quem contrata paga o trabalhador; se você precisa pagar para começar a ganhar, a conta está invertida e é golpe; conferido em 2026-12-13]\n- [OK] Sem beneficiário porque não houve pedido: Sem pedido de Pix, não há beneficiário para conferir. Se aparecer um, leia o nome na tela do banco antes de qualquer coisa. [Febraban (conferido em 13/12/2026) - quem contrata paga o trabalhador; se você precisa pagar para começar a ganhar, a conta está invertida e é golpe; conferido em 2026-12-13]\n- [OK] Sem ganho isca e sem saldo travado: Sem o ganho pequeno de isca e sem saldo que só saca com depósito, a escada do golpe não apareceu. [Febraban (conferido em 13/12/2026) - saldo que aparece na tela mas só saca depois de um novo depósito não é ganho: é a isca da escada do golpe da tarefa; conferido em 2026-12-13]\n\nRoteiro de saída:\n1. Pare de pagar agora: nenhum Pix novo libera tarefa, vaga ou saque de verdade.\n2. Não tente recuperar o que já foi pagando mais um valor. É exatamente esse degrau que o golpe espera.\n3. Saia do grupo, bloqueie o número ou perfil e não responda a quem prometer recuperar seu dinheiro por uma taxa.\n4. Se a vaga era de uma empresa conhecida, procure a empresa pelo canal oficial digitado à mão e pergunte se a vaga existe.\n5. Confira a empresa fora da conversa: site oficial, CNPJ, endereço e telefone publicados por ela, nunca os que vieram na mensagem.\n6. Guarde prints da conversa, do grupo, dos comprovantes e do beneficiário de cada Pix.\n7. Denuncie a conversa como fraude no aplicativo onde ela chegou e avise quem você conhece que recebeu a mesma proposta.\n\nAlertas:\n- Trabalho de verdade nunca pede Pix antes: quem contrata paga você.\n- Não tente recuperar o que já pagou pagando mais: cada degrau pede um Pix maior.\n- Esta página nunca pede senha, CPF ou cartão, e nunca acessa o endereço que você digitou.\n\nFerramenta educativa, sem vínculo com empresa ou plataforma de tarefas. Regras conferidas em 2026-12-20; trabalho de verdade nunca pede Pix antes de pagar você.";

describe('golden de textos do veredito', () => {
  it('título e detalhe exatos de cada sinal em todos os ramos', () => {
    const sinais = cenarios.flatMap((c) => avaliar(c).sinais.map((s) => [s.id, s.nivel, s.titulo, s.detalhe]));
    expect(sinais).toEqual(SINAIS_ESPERADOS);
  });
  it('mensagens de erro exatas do preenchimento vazio', () => {
    expect(validarEntrada({})).toEqual(ERROS_ESPERADOS);
  });
  it('roteiro de saída exato, passo a passo', () => {
    expect(roteiroSaida()).toEqual(ROTEIRO_ESPERADO);
  });
  it('passos de quem já pagou exatos', () => {
    expect(passosSeJaPagou().map((p) => [p.titulo, p.detalhe])).toEqual(PASSOS_ESPERADOS);
  });
  it('relatório copiável exato da proposta limpa', () => {
    expect(montarRelatorio(limpa, avaliar(limpa))).toBe(RELATORIO_ESPERADO);
  });
});
