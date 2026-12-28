import { Property, Development, LandingPage, SiteSettings } from '../types';

export const LUCAS_INSTAGRAM_URL =
  'https://www.instagram.com/lucassarmento_corretor?knvt=MWZ6bTFjdW55Y24xeA==';

export const LUCAS_BIO_LINK = 'https://bit.ly/Lucassarmentocorretor';

export const LUCAS_LOGO_URL = '/lucas-logo-oficial.png';

/**
 * Stable, unhashed public asset paths copied verbatim to dist/ on every Vite/Vercel build.
 * Guarantees 100% consistent image URLs across AI Studio, Vercel deploys, Firestore, and localStorage.
 */
const lucasAvatarCircle = '/images/lucas/lucas_avatar_circle.png';
const lucasPortraitClean = '/images/lucas/lucas_portrait_clean.jpg';
const lucasHousePergola = '/images/lucas/lucas_house_pergola.jpg';
const lucasHouseWoodGarage = '/images/lucas/lucas_house_wood_garage.jpg';
const lucasLivingModern = '/images/lucas/lucas_living_modern.jpg';
const lucasHouseWideInterior = '/images/lucas/lucas_house_wide_interior.jpg';
const lucasEcopark3Ext = '/images/lucas/lucas_ecopark3_ext.jpg';
const lucasEcopark3Patio = '/images/lucas/lucas_ecopark3_patio.jpg';
const lucasAptTresPoderes = '/images/lucas/lucas_apt_tres_poderes.jpg';
const lucasAptSofa = '/images/lucas/lucas_apt_sofa.jpg';
const lucasTresPoderesView = '/images/lucas/lucas_tres_poderes_view.jpg';
const lucasParqueMansoes = '/images/lucas/lucas_parque_mansoes.jpg';

export const LUCAS_ASSETS = {
  logo: LUCAS_LOGO_URL,
  avatarCircle: lucasAvatarCircle,
  portraitClean: lucasPortraitClean,
  housePergola: lucasHousePergola,
  houseWoodGarage: lucasHouseWoodGarage,
  livingModern: lucasLivingModern,
  houseWideInterior: lucasHouseWideInterior,
  ecopark3Ext: lucasEcopark3Ext,
  ecopark3Patio: lucasEcopark3Patio,
  aptTresPoderes: lucasAptTresPoderes,
  aptSofa: lucasAptSofa,
  tresPoderesView: lucasTresPoderesView,
  parqueMansoes: lucasParqueMansoes,
};

const KNOWN_LUCAS_FILES: Record<string, string> = {
  lucas_avatar_circle: lucasAvatarCircle,
  lucas_portrait_clean: lucasPortraitClean,
  lucas_house_pergola: lucasHousePergola,
  lucas_house_wood_garage: lucasHouseWoodGarage,
  lucas_living_modern: lucasLivingModern,
  lucas_house_wide_interior: lucasHouseWideInterior,
  lucas_ecopark3_ext: lucasEcopark3Ext,
  lucas_ecopark3_patio: lucasEcopark3Patio,
  lucas_apt_tres_poderes: lucasAptTresPoderes,
  lucas_apt_sofa: lucasAptSofa,
  lucas_tres_poderes_view: lucasTresPoderesView,
  lucas_parque_mansoes: lucasParqueMansoes,
};

/**
 * Normalizes stale Vite-hashed local URLs or legacy broker local paths to permanent /images/lucas/* URLs.
 * Never alters external HTTPS URLs (such as Vercel Blob uploads) or data URIs.
 */
export function normalizeLucasAssetUrl(
  url: string | undefined | null,
  fallback: string = lucasHousePergola
): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/images/lucas/') || trimmed === LUCAS_LOGO_URL) {
    return trimmed;
  }
  if (trimmed.includes('dan-logo') || trimmed.includes('goldville_logo') || trimmed.includes('lucas-logo.svg')) {
    return LUCAS_LOGO_URL;
  }
  for (const [key, permanentPath] of Object.entries(KNOWN_LUCAS_FILES)) {
    if (trimmed.includes(key)) {
      return permanentPath;
    }
  }
  if (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/images/dan/') ||
    trimmed.includes('/src/assets/') ||
    trimmed.includes('dan_') ||
    trimmed.includes('broker_edson') ||
    trimmed.includes('hero_industrial') ||
    trimmed.includes('hero_logistics') ||
    trimmed.includes('property_corporate') ||
    trimmed.includes('property_industrial')
  ) {
    return fallback;
  }
  return trimmed;
}

/** Prefix used strictly for initial showcase properties that vanish automatically when the user adds their first real property. */
export const DEMO_PROPERTY_PREFIX = 'demo-lucas-';

export function isDemoShowcaseProperty(p: Pick<Property, 'id'>): boolean {
  if (!p?.id) return false;
  return (
    p.id.startsWith(DEMO_PROPERTY_PREFIX) ||
    p.id.startsWith('demo-dan-') ||
    p.id.startsWith('prop-dan-') ||
    p.id.startsWith('prop-goldville-') ||
    p.id.startsWith('prop-savio-')
  );
}

export const initialSiteSettings: SiteSettings = {
  id: 'global',
  brokerName: 'Lucas Sarmento',
  commercialName: 'Lucas Sarmento',
  creci: 'CRECI-MA 8.354',
  phone: '(99) 98200-0708',
  whatsapp: '5599982000708',
  email: '',
  address: 'Imperatriz - MA · EcoPark 3, Três Poderes, Parque das Mansões e Jardim Tropical',
  instagramUrl: LUCAS_INSTAGRAM_URL,
  facebookUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  bio: 'Lucas Sarmento (CRECI-MA 8.354) é Corretor de Imóveis em Imperatriz - MA com atuação completa em Aluguel, Venda, Compra e Administração. Fala com o seu "Corretor".',
  aboutExperience:
    'Atendimento próximo, transparente e consultivo em Imperatriz - MA. Seleção de casas em condomínio fechado, apartamentos mobiliados porteira fechada, opções para famílias grandes e locações bem localizadas no EcoPark 3, Três Poderes, Parque das Mansões e Jardim Tropical.',
  heroTitle: 'Fala com o seu "Corretor" em Imperatriz',
  heroSubtitle:
    'Aluguel • Venda • Compra • Administração — casas em condomínio fechado, apartamentos mobiliados e oportunidades reais nos melhores bairros de Imperatriz - MA.',
  heroBadge: 'CRECI-MA 8.354 · Imperatriz - MA',
  primaryColor: '#C9A227',
  avatarUrl: lucasPortraitClean,
  logoUrl: LUCAS_LOGO_URL,
  confirmationNotice: 'Lucas Sarmento · @lucassarmento_corretor · Imperatriz - MA',
  updatedAt: new Date().toISOString(),
};

/**
 * 3 Complete Showcase Properties (based on real Imperatriz - MA listings visible on @lucassarmento_corretor).
 * Automatically disappear from the catalog and admin panel the moment the user registers their first real property.
 */
export const initialProperties: Property[] = [
  {
    id: 'demo-lucas-ecopark3',
    title: 'Casa Espaçosa no Condomínio EcoPark 3 — 4 Quartos (2 Suítes)',
    slug: 'casa-espacosa-condominio-ecopark-3-imperatriz',
    code: 'LS-101',
    price: 680000,
    condoFee: 0,
    iptu: 0,
    negotiationType: 'venda',
    propertyType: 'casa',
    neighborhood: 'EcoPark 3',
    city: 'Imperatriz',
    state: 'MA',
    address: 'Condomínio Fechado EcoPark 3, Imperatriz - MA',
    area: 250,
    builtArea: 195,
    bedrooms: 4,
    suites: 2,
    bathrooms: 3,
    parkingSpots: 2,
    description:
      'Casa espaçosa localizada no Condomínio Fechado EcoPark 3 em Imperatriz - MA, ideal para quem busca espaço, privacidade e segurança 24 horas para toda a família.\n\nSão 04 quartos sendo 02 suítes, ambientes amplos e arejados, quintal com ótimo espaço para lazer e convivência, além de toda a tranquilidade de um condomínio fechado.\n\nAtendimento direto com Lucas Sarmento (CRECI-MA 8.354). Fala com o seu "Corretor" pelo WhatsApp (99) 98200-0708.',
    features: [
      'Condomínio fechado com segurança 24 horas',
      '04 quartos sendo 02 suítes',
      'Amplo espaço interno e quintal',
      'Ideal para famílias que buscam tranquilidade',
      'Consultoria completa de compra e financiamento',
      'Atendimento direto: (99) 98200-0708',
    ],
    featured: true,
    published: true,
    mainImage: lucasHousePergola,
    gallery: [lucasHousePergola, lucasHouseWoodGarage, lucasEcopark3Ext, lucasEcopark3Patio],
    videoUrl: '',
    attachments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'demo-lucas-tres-poderes',
    title: 'Apartamento Mobiliado Porteira Fechada — Ed. Exclusive, Três Poderes',
    slug: 'apartamento-mobiliado-ed-exclusive-tres-poderes-imperatriz',
    code: 'LS-102',
    price: 420000,
    condoFee: 0,
    iptu: 0,
    negotiationType: 'venda',
    propertyType: 'apartamento',
    neighborhood: 'Três Poderes',
    city: 'Imperatriz',
    state: 'MA',
    address: 'Ed. Exclusive — Bairro Três Poderes, Imperatriz - MA',
    area: 72,
    builtArea: 72,
    bedrooms: 2,
    suites: 1,
    bathrooms: 2,
    parkingSpots: 1,
    description:
      'Apartamento mobiliado no modelo porteira fechada no Ed. Exclusive, bairro Três Poderes em Imperatriz - MA — pronto para morar ou investir.\n\nConta com 02 quartos, sala decorada com varanda e vista aberta da cidade, acabamento moderno e localização privilegiada em um dos bairros mais procurados de Imperatriz.\n\nAgende sua visita diretamente com Lucas Sarmento (@lucassarmento_corretor · CRECI-MA 8.354).',
    features: [
      'Porteira fechada — totalmente mobiliado',
      'Ed. Exclusive no bairro Três Poderes',
      '02 quartos confortáveis',
      'Varanda com vista panorâmica da cidade',
      'Pronto para morar ou gerar renda com locação',
      'Assessoria completa com Lucas Sarmento',
    ],
    featured: true,
    published: true,
    mainImage: lucasAptTresPoderes,
    gallery: [lucasAptTresPoderes, lucasAptSofa, lucasTresPoderesView, lucasLivingModern],
    videoUrl: '',
    attachments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: 'demo-lucas-parque-mansoes',
    title: 'Casa Ampla no Parque das Mansões — Aceita Carro e Lote',
    slug: 'casa-ampla-parque-das-mansoes-imperatriz',
    code: 'LS-103',
    price: 900000,
    condoFee: 0,
    iptu: 0,
    negotiationType: 'venda',
    propertyType: 'casa',
    neighborhood: 'Parque das Mansões',
    city: 'Imperatriz',
    state: 'MA',
    address: 'Bairro Parque das Mansões, Imperatriz - MA',
    area: 360,
    builtArea: 240,
    bedrooms: 4,
    suites: 2,
    bathrooms: 4,
    parkingSpots: 4,
    description:
      'Excelente casa ampla para famílias grandes no Parque das Mansões em Imperatriz - MA — valor de R$ 900.000 com facilidade de negociação: aceita carro e lote como parte do pagamento.\n\nTerreno generoso, living amplo com excelente iluminação natural, integração com área externa e espaço de sobra para receber amigos e família com conforto.\n\nFale diretamente com Lucas Sarmento (CRECI-MA 8.354) pelo WhatsApp (99) 98200-0708.',
    features: [
      'Aceita carro e lote na negociação',
      'Ideal para famílias grandes',
      'Terreno amplo no Parque das Mansões',
      'Ambientes internos amplos e iluminados',
      'Garagem espaçosa para vários veículos',
      'Negociação direta com Lucas Sarmento',
    ],
    featured: true,
    published: true,
    mainImage: lucasParqueMansoes,
    gallery: [lucasParqueMansoes, lucasLivingModern, lucasHouseWideInterior, lucasHouseWoodGarage],
    videoUrl: '',
    attachments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
];

export const initialDevelopments: Development[] = [
  {
    id: 'demo-dev-lucas-ecopark3',
    name: 'Condomínio Fechado EcoPark 3',
    slug: 'condominio-fechado-ecopark-3-imperatriz',
    developer: 'Seleção Lucas Sarmento',
    status: 'pronto',
    minPrice: 680000,
    maxPrice: 0,
    typologies: 'Casas espaçosas com até 4 quartos sendo 2 suítes',
    city: 'Imperatriz',
    state: 'MA',
    neighborhood: 'EcoPark 3',
    description:
      'Condomínio fechado em Imperatriz - MA com segurança 24 horas, excelente padrão de moradia e casas amplas pensadas para famílias.',
    deliveryDate: 'Pronto para morar',
    images: [lucasHousePergola, lucasEcopark3Ext, lucasEcopark3Patio],
    features: [
      'Segurança 24 horas',
      'Condomínio fechado familiar',
      'Casas amplas com suítes',
      'Atendimento com Lucas Sarmento',
    ],
    featured: true,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'demo-dev-lucas-exclusive',
    name: 'Ed. Exclusive — Bairro Três Poderes',
    slug: 'ed-exclusive-tres-poderes-imperatriz',
    developer: 'Curadoria Lucas Sarmento',
    status: 'pronto',
    minPrice: 420000,
    maxPrice: 0,
    typologies: 'Apartamentos de 2 quartos — opções mobiliadas porteira fechada',
    city: 'Imperatriz',
    state: 'MA',
    neighborhood: 'Três Poderes',
    description:
      'Localização estratégica no Três Poderes em Imperatriz - MA, ideal para quem busca praticidade, vista urbana e alto potencial de locação.',
    deliveryDate: 'Pronto para morar',
    images: [lucasAptTresPoderes, lucasAptSofa, lucasTresPoderesView],
    features: [
      'Bairro Três Poderes',
      'Opções mobiliadas porteira fechada',
      'Excelente para morar ou investir',
      'Consultoria direta CRECI-MA 8.354',
    ],
    featured: true,
    published: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
];

export const initialLandingPages: LandingPage[] = [
  {
    id: 'demo-lp-lucas-ecopark3',
    title: 'Condomínio EcoPark 3 — Casa Espaçosa 4 Quartos',
    slug: 'condominio-ecopark-3-imperatriz',
    headline: 'Espaço e Segurança 24h no EcoPark 3',
    subheadline:
      'Casa com 04 quartos sendo 02 suítes em condomínio fechado em Imperatriz - MA. Fale diretamente com Lucas Sarmento (CRECI-MA 8.354).',
    targetType: 'property',
    targetId: 'demo-lucas-ecopark3',
    bannerImage: lucasHousePergola,
    gallery: [lucasHousePergola, lucasHouseWoodGarage, lucasEcopark3Ext, lucasEcopark3Patio],
    highlights: [
      'Condomínio fechado com segurança 24h',
      '04 quartos sendo 02 suítes',
      'Localização privilegiada em Imperatriz - MA',
      'WhatsApp direto: (99) 98200-0708',
    ],
    published: true,
    viewsCount: 0,
    leadsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
