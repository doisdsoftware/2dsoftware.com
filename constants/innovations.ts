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

/** A ordem precisa ser a mesma de SHOTS em components/InnovationScene.tsx, que começa com a abertura. */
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
    kicker: 'AgendaGuia',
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
    id: 'pdv',
    short: 'PDV online',
    kicker: 'Ponto de venda',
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
