import pdvArt from '../assets/sistemas/pdv.webp';
import agendaArt from '../assets/sistemas/agendaguia.webp';

export type SystemCase = {
  /** Mesmo id de INNOVATIONS: o botão leva ao destaque na abertura. */
  id: string;
  name: string;
  title: string;
  body: string;
  points: string[];
  agentTitle: string;
  agentBody: string;
  /** Conversa de exemplo, não é de um cliente real. */
  chat: { from: 'cliente' | 'agente'; text: string }[];
  usedBy: string[];
  image: string;
  background: string;
};

export const SYSTEMS: SystemCase[] = [
  {
    id: 'pdv',
    name: 'PDV',
    title: 'Venda, emita nota e atenda online',
    body: 'Um ponto de venda completo para o seu comércio, tudo em um só sistema.',
    points: [
      'NFC-e e NF-e',
      'Loja online',
      'Cardápio por QR',
      'Fidelidade',
      'Mensal, sem instalação',
      'Sem custo de implementação',
      'Suporte online 24 horas',
    ],
    agentTitle: 'Com agente de IA no WhatsApp',
    agentBody:
      'Integrado à Meta e moldado para cada estabelecimento. Ele conversa, verifica o sistema e agenda sozinho, 24 horas por dia.',
    chat: [
      { from: 'cliente', text: 'Vocês têm chope para sábado?' },
      { from: 'agente', text: 'Temos barril de 30 L em estoque. Agendo a retirada?' },
      { from: 'cliente', text: 'Sim, às 10h.' },
      { from: 'agente', text: 'Agendado para sábado, às 10h.' },
    ],
    usedBy: ['Massas Paparazzi', 'Milênio Distribuidora'],
    image: pdvArt,
    background: 'linear-gradient(140deg, #0a1a45 0%, #1743b0 62%, #2f7fe0 100%)',
  },
  {
    id: 'agendaguia',
    name: 'AgendaGuia',
    title: 'O agente de IA atende e agenda por você',
    body: 'Integração oficial da Meta para conversar com o cliente pelo WhatsApp e reservar tudo na agenda.',
    points: [
      'Passa informações',
      'Envia catálogos',
      'Tira dúvidas',
      'Reserva na agenda',
      'Relatórios e gráficos',
      'Funciona 24 horas por dia',
    ],
    agentTitle: 'Da primeira mensagem à reserva',
    agentBody: 'O cliente escreve quando quiser. A reserva aparece na agenda sem ninguém da equipe parar o serviço.',
    chat: [
      { from: 'cliente', text: 'Tem mesa para 8 no domingo?' },
      { from: 'agente', text: 'Tem sim, às 12h30. Quer ver o cardápio?' },
      { from: 'cliente', text: 'Quero! Pode reservar.' },
      { from: 'agente', text: 'Reserva feita para domingo, 12h30.' },
    ],
    usedBy: ['Rancho do Tio Lé', 'The Brothers Suspensões'],
    image: agendaArt,
    background: 'linear-gradient(140deg, #03281f 0%, #05684d 62%, #10936c 100%)',
  },
];
