export type Innovation = {
  id: string;
  /** Rótulo curto da navegação lateral */
  short: string;
  kicker: string;
  title: string;
  body: string;
  points: string[];
  href: string;
  linkLabel: string;
};

/** A ordem precisa ser a mesma de SHOTS em components/InnovationScene.tsx. */
export const INNOVATIONS: Innovation[] = [
  {
    id: 'convention',
    short: 'Mapa do Convention',
    kicker: 'Visite Campos do Jordão',
    title: 'Toda a cidade em um só mapa',
    body: 'O mapa do Convention reúne hotéis, restaurantes e atrações. O visitante busca, filtra por região e planeja a viagem antes de subir a serra.',
    points: [
      'Associados com página, contato e localização',
      'Português, inglês e espanhol',
      'JordanIA, assistente virtual do destino',
    ],
    href: 'https://www.visitecamposdojordao.org.br/',
    linkLabel: 'Visitar o portal',
  },
  {
    id: 'clube',
    short: 'Clube de Vantagens',
    kicker: 'Convention & Visitors Bureau',
    title: 'O desconto começa no check-in',
    body: 'O hotel apresenta o Clube ao hóspede, que escolhe um benefício e usa o QR Code no restaurante, no parque ou na loja associada.',
    points: [
      'Funciona pela web, sem baixar aplicativo',
      'Vouchers guardados no celular do visitante',
      'Mostra ao Convention por onde o turista circula',
    ],
    href: 'https://www.visitecamposdojordao.org.br/club/beneficios',
    linkLabel: 'Ver os benefícios',
  },
  {
    id: 'explorer',
    short: 'City Explorer',
    kicker: 'O guia da cidade',
    title: 'Do Baú ao Horto com a rota na mão',
    body: 'O City Explorer mostra o que visitar, traça o caminho e ainda dá desconto no comércio local. Serve ao turista e a quem mora aqui.',
    points: [
      'Mapa ao vivo, roteiros prontos e avisos da cidade',
      'Voucher de desconto para quem cria a conta',
      'Parceiros com página, stories e mensagens',
    ],
    href: 'https://www.cityexplorer.site/',
    linkLabel: 'Abrir o guia',
  },
  {
    id: 'agendaguia',
    short: 'AgendaGuia',
    kicker: 'Agenda online',
    title: 'A reserva chega pronta para a equipe',
    body: 'O cliente ou o guia de turismo escolhe o dia e o serviço. A equipe vê grupos, horários e pagamentos no mesmo calendário.',
    points: [
      'PIX e comprovante pelo WhatsApp',
      'Limites e horários para cada serviço',
      'No Rancho do Tio Lé e na The Brothers Suspensões',
    ],
    href: 'https://agendaguia-production.up.railway.app/',
    linkLabel: 'Abrir o AgendaGuia',
  },
  {
    id: 'pdv',
    short: 'PDV online',
    kicker: 'Ponto de venda',
    title: 'Venda, estoque e nota na mesma tela',
    body: 'O PDV registra vendas, controla o caixa e emite notas fiscais pelo navegador, no computador do balcão ou no celular.',
    points: [
      'Fechamento de caixa e relatórios',
      'Controle de produtos e estoque',
      'Na Massas Paparazzi e na Milênio Distribuidora',
    ],
    href: 'https://pdvonline.2dsoftware.com.br/login',
    linkLabel: 'Abrir o PDV',
  },
  {
    id: 'contas',
    short: 'Finanças e ponto',
    kicker: 'Contas',
    title: 'Seu dinheiro e suas horas, dia por dia',
    body: 'O Contas marca no calendário o que entra e o que sai, prevê quanto sobra no fim do mês e registra o ponto do trabalho.',
    points: [
      'Hora extra e saldo de horas calculados',
      'Faturas, parcelas e contas recorrentes',
      'Guarda a foto do papel de ponto',
    ],
    href: 'https://contas-ivory.vercel.app/',
    linkLabel: 'Conhecer o Contas',
  },
];
