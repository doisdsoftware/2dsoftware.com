export type Innovation = {
  /** Também escolhe o logo e a cor em components/Hero.tsx */
  id: 'pdv' | 'agendaguia' | 'delivery' | 'contas' | 'explorer';
  name: string;
  title: string;
  body: string;
  points: string[];
  href: string;
  linkLabel: string;
};

/** A ordem precisa ser a mesma de SHOTS em components/InnovationScene.tsx, que começa com a abertura. */
export const INNOVATIONS: Innovation[] = [
  {
    id: 'explorer',
    name: 'City Explorer',
    title: 'Da Pedra do Baú ao Horto com a rota na mão',
    body: 'O City Explorer mostra o que visitar, traça o caminho e ainda dá desconto no comércio local. Fazemos mapas assim para qualquer cidade ou empresa.',
    points: [
      'Mapa ao vivo, roteiros prontos e avisos da cidade',
      'Voucher de desconto para quem cria a conta',
      'Lugares, rotas e visual definidos para cada cliente',
    ],
    href: 'https://www.cityexplorer.site/',
    linkLabel: 'Abrir o guia',
  },
  {
    id: 'pdv',
    name: 'PDV',
    title: 'Venda, emita nota e atenda online',
    body: 'Um ponto de venda completo para o seu comércio, com um agente de IA no WhatsApp que consulta o sistema e agenda sozinho.',
    points: [
      'NFC-e, NF-e, loja, cardápio por QR e fidelidade',
      'Mensal, sem instalação e sem custo de implementação',
      'Suporte online 24 horas',
    ],
    href: 'https://pdvonline.2dsoftware.com.br/login',
    linkLabel: 'Abrir o PDV',
  },
  {
    id: 'agendaguia',
    name: 'AgendaGuia',
    title: 'O agente de IA atende e agenda por você',
    body: 'Pela integração oficial da Meta, um agente de IA conversa com o cliente no WhatsApp e faz a reserva na agenda, 24 horas por dia.',
    points: [
      'Passa informações, envia catálogos e tira dúvidas',
      'Reserva direto na agenda, a qualquer hora',
      'Relatórios e gráficos para a empresa',
    ],
    href: 'https://agendaguia-production.up.railway.app/',
    linkLabel: 'Abrir o AgendaGuia',
  },
  {
    id: 'delivery',
    name: 'Delivery',
    title: 'Do pedido online à entrega',
    body: 'Sistema completo de pedidos online, gestão de entregas e integração com meios de pagamento.',
    points: [
      'Carrinho e checkout integrados',
      'Roteirização de entregas',
      'Painel de pedidos em tempo real',
    ],
    href: 'https://cardapiodelivery.2dsoftware.com.br/admin',
    linkLabel: 'Abrir o Delivery',
  },
  {
    id: 'contas',
    name: 'Contas',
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
