export interface Modelo {
  id: string
  canal: 'E-mail' | 'LinkedIn' | 'Ligação' | 'WhatsApp'
  titulo: string
  assunto?: string
  corpo: string
}

// Variáveis: {nome} {empresa} {unidade} {local} {projeto} {meuNome} {minhaEmpresa} {meuTelefone} {meuEmail} {meuCargo}
export const MODELOS: Modelo[] = [
  {
    id: 'email-inicial',
    canal: 'E-mail',
    titulo: 'E-mail inicial',
    assunto: 'Soluções em transformadores e subestações para {empresa} – {unidade}',
    corpo: `Prezado(a) {nome},

Atendemos empresas industriais com fornecimento, montagem, instalação, testes e comissionamento de transformadores, subestações abrigadas ou blindadas e reguladores de tensão, com equipamentos Romagnole.

Gostaria de entender se a unidade de {local} possui projetos de ampliação, modernização, aumento de carga ou substituição de equipamentos elétricos previstos. Trabalhamos tanto com fornecimento de equipamentos quanto com soluções completas de instalação.

Posso encaminhar uma apresentação técnica e agendar uma conversa breve para conhecer as necessidades da unidade?

Atenciosamente,
{meuNome}
{meuCargo}
{minhaEmpresa}
{meuTelefone}
{meuEmail}`,
  },
  {
    id: 'email-projeto',
    canal: 'E-mail',
    titulo: 'E-mail com projeto identificado',
    assunto: 'Ampliação ou modernização elétrica da unidade de {local}',
    corpo: `Prezado(a) {nome},

Atuamos no fornecimento, montagem, instalação, testes e comissionamento de transformadores, subestações abrigadas ou blindadas e reguladores de tensão.

Identificamos {projeto} relacionado à operação da {empresa}. Gostaríamos de verificar se haverá necessidade de ampliação de carga, implantação de subestação ou substituição de equipamentos elétricos.

Podemos realizar uma conversa técnica breve para entender o projeto e apresentar nossa capacidade de atendimento?

Atenciosamente,
{meuNome} – {minhaEmpresa}
{meuTelefone}`,
  },
  {
    id: 'linkedin',
    canal: 'LinkedIn',
    titulo: 'Mensagem no LinkedIn',
    corpo: `Olá, {nome}. Trabalhamos com fornecimento e implantação de transformadores, subestações abrigadas e blindadas e reguladores de tensão. Identifiquei que a unidade de {local} está passando por {projeto}. Você participa da área de engenharia ou manutenção elétrica dessa unidade?`,
  },
  {
    id: 'ligacao-portaria',
    canal: 'Ligação',
    titulo: 'Ligação – encontrar o responsável',
    corpo: `Bom dia. Gostaria de falar com o responsável por engenharia elétrica, projetos ou manutenção da unidade de {local}. Nossa empresa atua com fornecimento e instalação de transformadores e subestações. Estamos identificando projetos de ampliação, modernização e aumento de carga na região.`,
  },
  {
    id: 'ligacao-responsavel',
    canal: 'Ligação',
    titulo: 'Ligação – com o responsável',
    corpo: `Bom dia, {nome}. Aqui é {meuNome}, da {minhaEmpresa}. Atendemos projetos de transformação e distribuição de energia, desde o fornecimento dos equipamentos Romagnole até instalação, testes e comissionamento. Gostaria de entender se há projetos de aumento de carga, substituição de equipamentos ou modernização de subestações previstos para a unidade de {local}.`,
  },
  {
    id: 'whatsapp',
    canal: 'WhatsApp',
    titulo: 'WhatsApp – primeiro contato',
    corpo: `Bom dia, {nome}. Trabalho com fornecimento e implantação de transformadores, subestações abrigadas e blindadas e reguladores de tensão. Estou entrando em contato para identificar projetos de ampliação, modernização ou aumento de carga na unidade de {local}. Você é a pessoa responsável ou poderia indicar quem cuida de engenharia elétrica, manutenção ou projetos?`,
  },
  {
    id: 'followup',
    canal: 'WhatsApp',
    titulo: 'Acompanhamento',
    corpo: `Olá, {nome}. Retomo o contato sobre soluções de transformação e distribuição de energia para a unidade de {local}. Conseguimos atuar desde o fornecimento até montagem, testes e comissionamento. Existe algum projeto atual ou previsto para o qual possamos apresentar uma solução técnica?`,
  },
  {
    id: 'followup-caso',
    canal: 'E-mail',
    titulo: 'Acompanhamento com caso técnico',
    assunto: 'Caso de ampliação de carga – referência para {empresa}',
    corpo: `Olá, {nome}.

Retomo o contato porque atendemos recentemente uma necessidade semelhante de ampliação de carga e substituição de transformador. Gostaria de verificar se existe projeto equivalente previsto para a unidade de {local}.

Entregamos a solução elétrica completa: levantamento técnico, especificação, fornecimento, montagem, instalação, testes, energização e assistência pós-venda.

Atenciosamente,
{meuNome} – {minhaEmpresa}
{meuTelefone}`,
  },
  {
    id: 'epc',
    canal: 'E-mail',
    titulo: 'Abordagem a EPCista',
    assunto: 'Parceria em montagem e fornecimento de subestações – {empresa}',
    corpo: `Prezado(a) {nome},

Somos fornecedores de transformadores Romagnole e executamos montagem eletromecânica, instalação, testes e comissionamento de subestações abrigadas e blindadas e reguladores de tensão no {local}.

Gostaríamos de entrar na lista de fornecedores e subcontratados da {empresa} para os pacotes elétricos de média e alta tensão das obras em andamento e futuras.

Podemos enviar nossa documentação técnica e agendar uma apresentação?

Atenciosamente,
{meuNome} – {minhaEmpresa}
{meuTelefone} | {meuEmail}`,
  },
]
