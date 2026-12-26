import conventionDesktop from '../assets/portfolio/convention.webp';
import conventionMobile from '../assets/portfolio/convention-celular.webp';
import explorerDesktop from '../assets/portfolio/city-explorer.webp';
import explorerMobile from '../assets/portfolio/city-explorer-celular.webp';
import ameDesktop from '../assets/portfolio/ame-campos.webp';
import ameMobile from '../assets/portfolio/ame-campos-celular.webp';
import patinhasDesktop from '../assets/portfolio/patinhas.webp';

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
