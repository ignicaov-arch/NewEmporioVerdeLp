export interface BioLinkItem {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly href: string;
  readonly kind: 'whatsapp' | 'site' | 'maps' | 'instagram' | 'reviews';
  readonly external: boolean;
}

export const BUSINESS = {
  brandName: 'Empório Verde',
  legalName: 'Empório Verde LP Ltda',
  cnpj: '36.983.686/0001-25',
  foundedYear: 2020,
  agronomist: 'Guilherme Couto',
  tagline: 'Garden Center · Vasos · Paisagismo',
  siteUrl: 'https://newemporioverdelp.pages.dev',
  whatsappDigits: '5537991285523',
  phoneDisplay: '(37) 99128-5523',
  email: 'emporioverdelp@gmail.com',
  instagramHandle: '@emporioverdelp',
  instagramUrl: 'https://www.instagram.com/emporioverdelp/',
  googleMapsUrl:
    'https://www.google.com/maps/place/Emp%C3%B3rio+Verde/@-20.0166042,-45.53781,17z/data=!3m1!4b1!4m6!3m5!1s0x94b37990ea64290b:0x6d96d8673c85f658!8m2!3d-20.0166042!4d-45.5352297!16s%2Fg%2F11rjqmnc1w',
  googleSearchUrl: 'https://www.google.com/search?kgmid=/g/11rjqmnc1w',
  address: {
    street: 'Rua Bahia, 694',
    neighborhood: 'Santa Eugênia II',
    city: 'Lagoa da Prata',
    state: 'MG',
    postalCode: '35593-156',
    plusCode: 'XFM7+9W Lagoa da Prata, Minas Gerais',
    full: 'Rua Bahia, 694, Santa Eugênia II, Lagoa da Prata, MG, 35593-156',
    lat: -20.0166042,
    lng: -45.5352297
  },
  rating: {
    score: '4,5',
    numeric: 4.5,
    count: 19
  },
  hoursLabel: 'Seg a Sex 08:00 às 18:00 · Sáb 08:00 às 12:00'
} as const;

export const BIO_LINKS: readonly BioLinkItem[] = [
  {
    id: 'whatsapp-atendimento',
    label: 'Falar no WhatsApp agora',
    sublabel: 'Tire dúvidas sobre mudas, vasos disponíveis e entregas',
    href: 'https://wa.me/5537991285523?text=Ol%C3%A1!%20Vim%20pelo%20Link%20da%20Bio%20do%20Emp%C3%B3rio%20Verde%20e%20gostaria%20de%20atendimento.',
    kind: 'whatsapp',
    external: true
  },
  {
    id: 'orcamento-paisagismo',
    label: 'Solicitar projeto de paisagismo',
    sublabel: 'Consultoria técnica com o Eng. Agrônomo Guilherme Couto',
    href: 'https://wa.me/5537991285523?text=Ol%C3%A1%2C%20Guilherme!%20Gostaria%20de%20solicitar%20um%20or%C3%A7amento%20de%20paisagismo.',
    kind: 'whatsapp',
    external: true
  },
  {
    id: 'site-oficial',
    label: 'Visitar site oficial e portfólio',
    sublabel: 'Conheça nossos projetos, espécies, vasos e etapas de trabalho',
    href: '/',
    kind: 'site',
    external: false
  },
  {
    id: 'rotas-maps',
    label: 'Como chegar no viveiro (Google Maps)',
    sublabel: 'Rua Bahia, 694, Santa Eugênia II, Lagoa da Prata, MG',
    href: BUSINESS.googleMapsUrl,
    kind: 'maps',
    external: true
  },
  {
    id: 'avaliacoes-google',
    label: 'Ver avaliações de clientes (4,5 estrelas)',
    sublabel: '19 avaliações verificadas no Google em Lagoa da Prata',
    href: BUSINESS.googleSearchUrl,
    kind: 'reviews',
    external: true
  },
  {
    id: 'instagram-oficial',
    label: 'Acompanhar novidades no Instagram',
    sublabel: '@emporioverdelp · projetos e reposições da semana',
    href: BUSINESS.instagramUrl,
    kind: 'instagram',
    external: true
  }
] as const;
