import conventionDesktop from '../assets/portfolio/convention.webp';
import conventionMobile from '../assets/portfolio/convention-celular.webp';
import explorerDesktop from '../assets/portfolio/city-explorer.webp';
import explorerMobile from '../assets/portfolio/city-explorer-celular.webp';
import ameDesktop from '../assets/portfolio/ame-campos.webp';
import ameMobile from '../assets/portfolio/ame-campos-celular.webp';
import patinhasDesktop from '../assets/portfolio/patinhas.webp';
import massa from '../assets/clientes/massa.webp';
import bebida from '../assets/clientes/bebida.webp';
import panela from '../assets/clientes/panela.webp';
import mola from '../assets/clientes/mola.webp';

export type PortfolioProject = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  highlights: string[];
  href: string;
  /** Endereço mostrado na barra do navegador ilustrado */
  domain: string;
  desktop: string;
  mobile?: string;
};

export type PortfolioClient = {
  name: string;
  /** Nome curto para a faixa da abertura */
  short: string;
  about: string;
  productId: string;
  product: string;
  background: string;
  image: string;
  /** Posição e tamanho da ilustração no cartão */
  imageClass: string;
};

export const PROJECTS: PortfolioProject[] = [
  {
    id: 'convention',
    name: 'Visite Campos do Jordão',
    kind: 'Campos do Jordão e Região Convention & Visitors Bureau',
    summary:
      'Portal de turismo do Convention, com onde ficar, onde comer, passeios, circuitos, eventos e notícias da cidade.',
    highlights: [
      'Mapa interativo com busca por hotéis, restaurantes e atrações',
      'Versões em português, inglês e espanhol',
      'JordanIA, a assistente virtual que responde ao visitante',
    ],
    href: 'https://www.visitecamposdojordao.org.br/',
    domain: 'visitecamposdojordao.org.br',
    desktop: conventionDesktop,
    mobile: conventionMobile,
  },
  {
    id: 'explorer',
    name: 'City Explorer',
    kind: 'Guia digital da cidade, criado e operado pela 2D Software',
    summary:
      'O guia que leva moradores e turistas aos pontos turísticos e ao comércio local, com mapa, roteiros prontos e cupons dos parceiros.',
    highlights: [
      'Mapa ao vivo com rota até cada lugar',
      'Vouchers de desconto para quem cria a conta',
      'Página, stories e mensagens para cada parceiro',
    ],
    href: 'https://www.cityexplorer.site/',
    domain: 'cityexplorer.site',
    desktop: explorerDesktop,
    mobile: explorerMobile,
  },
  {
    id: 'ame',
    name: 'AME Campos',
    kind: 'Associação dos Amigos de Campos do Jordão, desde 1997',
    summary:
      'Site institucional que conta a história da associação e dá palco ao Coro Jovem, à Camerata de Cordas e ao Mirante.',
    highlights: [
      'Depoimentos em vídeo na abertura',
      'Informativo para folhear na tela ou baixar em PDF',
      'Agenda de apresentações, doações e adesão de associados',
    ],
    href: 'https://www.amecampos.org.br/',
    domain: 'amecampos.org.br',
    desktop: ameDesktop,
    mobile: ameMobile,
  },
  {
    id: 'patinhas',
    name: 'Patinhas que Amam',
    kind: 'Abrigo de resgate e adoção de cães e gatos',
    summary:
      'Um site para contar os mais de 30 anos de trabalho da Adriana de Oliveira e aproximar quem quer adotar, doar ou ajudar no abrigo.',
    highlights: [
      'Adoção e voluntariado com mensagem pronta no WhatsApp',
      'Doação por PIX',
      'Galeria dos animais acolhidos',
    ],
    href: 'https://patinhasqueamam.vercel.app/',
    domain: 'patinhasqueamam.vercel.app',
    desktop: patinhasDesktop,
  },
];

export const CLIENTS: PortfolioClient[] = [
  {
    name: 'Massas Paparazzi',
    short: 'Massas Paparazzi',
    about: 'Casa de massas no Capivari. Vendas e caixa no nosso ponto de venda.',
    productId: 'fidelidade',
    product: 'PDV',
    background: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 55%, #ea580c 100%)',
    image: massa,
    imageClass: '-bottom-6 -right-10 w-[72%] sm:-right-12 sm:w-[78%] lg:-right-8 lg:w-[62%]',
  },
  {
    name: 'Milênio Distribuidora',
    short: 'Milênio Distribuidora',
    about: 'Atacado de cervejas, chope e refrigerantes, com vendas e estoque no PDV.',
    productId: 'fidelidade',
    product: 'PDV',
    background: 'linear-gradient(135deg, #0b1f4d 0%, #1d4ed8 60%, #0ea5e9 100%)',
    image: bebida,
    imageClass: '-bottom-2 right-0 h-[62%] sm:right-2 lg:h-[64%]',
  },
  {
    name: 'Rancho do Tio Lé',
    short: 'Rancho do Tio Lé',
    about: 'Buffet e pratos no fogão a lenha, com reservas pela agenda online.',
    productId: 'agendaguia',
    product: 'AgendaGuia',
    background: 'linear-gradient(135deg, #3b1a0a 0%, #7c2d12 55%, #c2570c 100%)',
    image: panela,
    imageClass: '-bottom-3 -right-8 w-[64%] lg:-right-6 lg:w-[68%]',
  },
  {
    name: 'The Brothers Suspensões',
    short: 'The Brothers',
    about: 'Suspensão e mecânica, com horários marcados pela agenda online.',
    productId: 'agendaguia',
    product: 'AgendaGuia',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #475569 100%)',
    image: mola,
    imageClass: 'bottom-2 right-3 h-[56%] sm:right-6 lg:right-16 lg:h-[92%]',
  },
];
