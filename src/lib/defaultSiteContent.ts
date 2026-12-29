import { SiteContent, EditableRegionCard } from '../types';
import { LUCAS_ASSETS, LUCAS_BIO_LINK, normalizeLucasAssetUrl } from './seedData';

const clampStr = (val: unknown, fallback: string, max: number): string => {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, max);
};

const clampOptionalStr = (val: unknown, fallback: string, max: number): string => {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, max);
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  id: 'siteContent',
  navbar: {
    ctaLabel: 'Falar no WhatsApp',
    whatsappGreeting: 'Olá, Lucas! Acessei o seu site e gostaria de atendimento.',
    links: {
      home: 'Início',
      properties: 'Imóveis',
      developments: 'Lançamentos',
      about: 'Sobre',
      contact: 'Contato',
    },
  },
  searchBox: {
    title: 'Qual imóvel você procura em Imperatriz?',
    subtitle:
      'Descreva o que deseja — condomínio fechado no EcoPark 3, apartamento mobiliado no Três Poderes, casa ampla no Parque das Mansões ou bairro preferido.',
    placeholder: 'Ex: Casa no EcoPark 3...',
    suggestions: [
      'Casa no Condomínio EcoPark 3',
      'Apartamento mobiliado Três Poderes',
      'Casa ampla Parque das Mansões',
      'Jardim Tropical para família',
    ],
  },
  marqueeItems: [
    'Imperatriz - MA',
    'Condomínio EcoPark 3',
    'Três Poderes',
    'Aluguel • Venda • Compra • Administração',
    'Parque das Mansões',
    'CRECI-MA 8.354',
    'Ed. Exclusive',
    'Jardim Tropical',
    'Ed. River Side',
  ],
  stats: [
    { value: '8.354', label: 'CRECI-MA Oficial' },
    { value: '475', label: 'Publicações @lucassarmento_corretor' },
    { value: '1.710', label: 'Seguidores no Instagram' },
    { value: '3', label: 'Imóveis em Destaque', useLivePropertyCount: true },
  ],
  portfolioSection: {
    eyebrow: 'Portfólio Selecionado · Imperatriz - MA',
    titleOverride: '',
    catalogButtonLabel: 'Ver catálogo',
    emptyTitle: 'Nenhuma opção corresponde aos filtros atuais',
    emptyDescription:
      'Restaure os filtros ou fale diretamente com Lucas Sarmento para uma seleção sob medida.',
    emptyButtonLabel: 'Ver todo o portfólio',
  },
  regionsSection: {
    eyebrow: 'Mapa de Atuação · Imperatriz - MA',
    title: 'Os endereços mais procurados da cidade',
    description:
      'Clique em qualquer região para filtrar imediatamente as oportunidades selecionadas por Lucas Sarmento.',
    cards: [
      {
        id: 'reg-ecopark',
        city: 'EcoPark 3',
        kicker: 'Condomínio Fechado',
        detail: 'Casas espaçosas com 4 quartos, suítes e segurança 24 horas para sua família.',
        image: LUCAS_ASSETS.ecopark3Ext,
        span: 'lg:col-span-7',
        height: 'min-h-[260px] sm:min-h-[300px]',
      },
      {
        id: 'reg-tres-poderes',
        city: 'Três Poderes',
        kicker: 'Ed. Exclusive',
        detail: 'Apartamentos mobiliados porteira fechada, prontos para morar ou investir.',
        image: LUCAS_ASSETS.aptTresPoderes,
        span: 'lg:col-span-5',
        height: 'min-h-[260px] sm:min-h-[300px]',
      },
      {
        id: 'reg-parque-mansoes',
        city: 'Parque das Mansões',
        kicker: 'Amplo Espaço',
        detail: 'Residências espaçosas — opções com facilidade de aceitar carro e lote.',
        image: LUCAS_ASSETS.parqueMansoes,
        span: 'lg:col-span-5',
        height: 'min-h-[230px] sm:min-h-[260px]',
      },
      {
        id: 'reg-jardim-tropical',
        city: 'Jardim Tropical',
        kicker: 'Residencial',
        detail: 'Casas soltas dos 2 lados em bairro tranquilo e valorizado em Imperatriz.',
        image: LUCAS_ASSETS.houseWoodGarage,
        span: 'lg:col-span-4',
        height: 'min-h-[230px] sm:min-h-[260px]',
      },
      {
        id: 'reg-river-side',
        city: 'Ed. River Side',
        kicker: 'Locação Prática',
        detail: 'Unidades ideais para solteiros, casais e estudantes com ótima localização.',
        image: LUCAS_ASSETS.aptSofa,
        span: 'lg:col-span-3',
        height: 'min-h-[230px] sm:min-h-[260px]',
      },
    ],
  },
  developmentsSection: {
    eyebrow: 'Seleção em Imperatriz - MA',
    title: 'Empreendimentos em Destaque',
    viewAllLabel: 'Ver todos',
    ctaLabel: 'Solicitar apresentação',
  },
  brokerSection: {
    eyebrow: 'Lucas Sarmento · CRECI-MA 8.354',
    title: 'Atendimento completo em Imperatriz - MA',
    portraitCaption: 'Fala com o seu "Corretor" · @lucassarmento_corretor',
    description: '',
    pillars: [
      {
        title: 'Aluguel e Administração',
        desc: 'Gestão transparente para proprietários e inquilinos em Imperatriz.',
      },
      {
        title: 'Compra e Venda',
        desc: 'Casas em condomínio fechado, apartamentos mobiliados e permutas.',
      },
      {
        title: 'Atendimento Direto',
        desc: 'Fale diretamente com @lucassarmento_corretor sem burocracia.',
      },
      {
        title: 'Bairros Estratégicos',
        desc: 'EcoPark 3, Três Poderes, Parque das Mansões e Jardim Tropical.',
      },
    ],
    whatsappButtonLabel: 'WhatsApp (99) 98200-0708',
    instagramButtonLabel: '@lucassarmento_corretor',
    moreLinkLabel: 'Conhecer mais →',
  },
  financingSection: {
    eyebrow: 'Planejamento Financeiro',
    title: 'Simulador de Financiamento Imobiliário',
    disclaimer:
      'Valores referenciais. Taxas, seguros e condições variam conforme enquadramento bancário.',
    ctaLabel: 'Aprovar com Lucas Sarmento',
    banksEyebrow: 'Bancos Parceiros',
    banksTitle: 'Simuladores Oficiais',
  },
  finalCta: {
    eyebrow: 'Imperatriz - MA · CRECI-MA 8.354',
    titlePrefix: 'Fala com o seu',
    titleHighlight: '"Corretor"',
    subtitle:
      'Aluguel • Venda • Compra • Administração em Imperatriz - MA. Atendimento ágil diretamente com Lucas Sarmento.',
    phoneDisplay: '(99) 98200-0708',
    linkLabel: 'bit.ly/Lucassarmentocorretor',
    linkUrl: LUCAS_BIO_LINK,
    locationLabel: 'Imperatriz - MA',
    primaryButtonLabel: 'Chamar no WhatsApp',
    secondaryButtonLabel: 'Ver contatos',
  },
  footer: {
    bioText: '',
    navTitle: 'Navegação',
    servicesTitle: 'Serviços',
    services: [
      { label: 'Casas em Condomínio', route: '/imoveis?tipo=casa' },
      { label: 'Apartamentos Mobiliados', route: '/imoveis?tipo=apartamento' },
      { label: 'Aluguel em Imperatriz', route: '/imoveis?finalidade=aluguel' },
      { label: 'Compra e Venda', route: '/imoveis?finalidade=venda' },
      { label: 'Administração de Imóveis', route: '/contato' },
    ],
    channelsTitle: 'Canais Oficiais',
    bioLinkLabel: 'bit.ly/Lucassarmentocorretor',
    copyrightText: 'Todos os direitos reservados.',
    tagline: '@lucassarmento_corretor · Imperatriz - MA · Aluguel • Venda • Compra • Administração',
  },
  pages: {
    about: {
      eyebrow: 'Corretor de Imóveis · CRECI-MA 8.354',
      title: 'Sobre Lucas Sarmento',
      subtitle: 'Aluguel • Venda • Compra • Administração em Imperatriz - MA. Fala com o seu "Corretor".',
      socialMetrics: '475 posts · 1.710 seguidores · 167 seguindo',
      cityLabel: 'Imperatriz - MA',
      cardTitle: 'Fala com o seu "Corretor" em Imperatriz - MA',
      pillars: [
        {
          title: 'Compra e Venda',
          desc: 'Curadoria de casas em condomínio fechado, apartamentos mobiliados e oportunidades reais em Imperatriz - MA.',
        },
        {
          title: 'Aluguel e Administração',
          desc: 'Acompanhamento completo na locação e administração de imóveis com segurança e transparência.',
        },
        {
          title: 'Atendimento Direto',
          desc: 'Fale diretamente com Lucas Sarmento (CRECI-MA 8.354) pelo WhatsApp ou Instagram.',
        },
      ],
    },
    contact: {
      eyebrow: 'Lucas Sarmento · CRECI-MA 8.354',
      title: 'Entre em Contato',
      subtitle: 'Aluguel • Venda • Compra • Administração em Imperatriz - MA. Fala com o seu "Corretor".',
      channelsTitle: 'Canais Oficiais',
      regionText: 'Imperatriz - MA (EcoPark 3, Três Poderes, Parque das Mansões e Jardim Tropical)',
      formTitle: 'Envie sua Mensagem',
      formSubtitle:
        'Conte o imóvel desejado, bairro em Imperatriz ou se busca aluguel, venda, compra ou administração.',
      successTitle: 'Mensagem Enviada',
      successMessage:
        'Obrigado pelo contato. Lucas Sarmento retornará rapidamente pelo WhatsApp informado.',
    },
    properties: {
      eyebrow: 'Lucas Sarmento · Catálogo Completo',
      title: 'Imóveis em Imperatriz - MA',
      searchPlaceholder:
        'Ex: Casa no EcoPark 3, apartamento mobiliado no Três Poderes, Parque das Mansões...',
    },
    developments: {
      eyebrow: 'Lucas Sarmento · Imperatriz - MA',
      title: 'Empreendimentos & Condomínios',
      subtitle:
        'Condomínios fechados e edifícios selecionados em Imperatriz - MA com atendimento direto de Lucas Sarmento (CRECI-MA 8.354).',
    },
  },
  updatedAt: new Date().toISOString(),
};

const VALID_SPANS = new Set([
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-6',
  'lg:col-span-12',
]);

export function normalizeSiteContent(raw?: Partial<SiteContent> | null): SiteContent {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }

  const d = DEFAULT_SITE_CONTENT;

  const cards: EditableRegionCard[] =
    Array.isArray(raw.regionsSection?.cards) && raw.regionsSection.cards.length > 0
      ? raw.regionsSection.cards.slice(0, 12).map((c, idx) => {
          const fallbackCard = d.regionsSection.cards[idx % d.regionsSection.cards.length];
          return {
            id: clampStr(c?.id, `reg-${idx}`, 80),
            city: clampStr(c?.city, fallbackCard.city, 80),
            kicker: clampStr(c?.kicker, fallbackCard.kicker, 80),
            detail: clampStr(c?.detail, fallbackCard.detail, 260),
            image: normalizeLucasAssetUrl(c?.image, fallbackCard.image).slice(0, 2000),
            span:
              c?.span && VALID_SPANS.has(c.span)
                ? c.span
                : fallbackCard.span,
            height: clampStr(c?.height, fallbackCard.height || 'min-h-[240px] sm:min-h-[260px]', 80),
          };
        })
      : d.regionsSection.cards;

  return {
    id: 'siteContent',
    navbar: {
      ctaLabel: clampStr(raw.navbar?.ctaLabel, d.navbar.ctaLabel, 60),
      whatsappGreeting: clampStr(raw.navbar?.whatsappGreeting, d.navbar.whatsappGreeting, 300),
      links: {
        home: clampStr(raw.navbar?.links?.home, d.navbar.links.home, 30),
        properties: clampStr(raw.navbar?.links?.properties, d.navbar.links.properties, 30),
        developments: clampStr(raw.navbar?.links?.developments, d.navbar.links.developments, 30),
        about: clampStr(raw.navbar?.links?.about, d.navbar.links.about, 30),
        contact: clampStr(raw.navbar?.links?.contact, d.navbar.links.contact, 30),
      },
    },
    searchBox: {
      title: clampStr(raw.searchBox?.title, d.searchBox.title, 200),
      subtitle: clampStr(raw.searchBox?.subtitle, d.searchBox.subtitle, 400),
      placeholder: clampStr(raw.searchBox?.placeholder, d.searchBox.placeholder, 140),
      suggestions:
        Array.isArray(raw.searchBox?.suggestions) && raw.searchBox.suggestions.length > 0
          ? raw.searchBox.suggestions.slice(0, 8).map((s) => clampStr(s, '', 80)).filter(Boolean)
          : d.searchBox.suggestions,
    },
    marqueeItems:
      Array.isArray(raw.marqueeItems) && raw.marqueeItems.length > 0
        ? raw.marqueeItems.slice(0, 16).map((s) => clampStr(s, '', 80)).filter(Boolean)
        : d.marqueeItems,
    stats:
      Array.isArray(raw.stats) && raw.stats.length > 0
        ? raw.stats.slice(0, 6).map((s, idx) => ({
            value: clampStr(s?.value, d.stats[idx]?.value || '', 40),
            label: clampStr(s?.label, d.stats[idx]?.label || '', 80),
            useLivePropertyCount: Boolean(s?.useLivePropertyCount),
          }))
        : d.stats,
    portfolioSection: {
      eyebrow: clampOptionalStr(raw.portfolioSection?.eyebrow, d.portfolioSection.eyebrow, 140),
      titleOverride: clampOptionalStr(raw.portfolioSection?.titleOverride, '', 200),
      catalogButtonLabel: clampStr(raw.portfolioSection?.catalogButtonLabel, d.portfolioSection.catalogButtonLabel, 60),
      emptyTitle: clampStr(raw.portfolioSection?.emptyTitle, d.portfolioSection.emptyTitle, 140),
      emptyDescription: clampStr(raw.portfolioSection?.emptyDescription, d.portfolioSection.emptyDescription, 300),
      emptyButtonLabel: clampStr(raw.portfolioSection?.emptyButtonLabel, d.portfolioSection.emptyButtonLabel, 60),
    },
    regionsSection: {
      eyebrow: clampOptionalStr(raw.regionsSection?.eyebrow, d.regionsSection.eyebrow, 140),
      title: clampStr(raw.regionsSection?.title, d.regionsSection.title, 200),
      description: clampOptionalStr(raw.regionsSection?.description, d.regionsSection.description, 320),
      cards,
    },
    developmentsSection: {
      eyebrow: clampOptionalStr(raw.developmentsSection?.eyebrow, d.developmentsSection.eyebrow, 140),
      title: clampStr(raw.developmentsSection?.title, d.developmentsSection.title, 200),
      viewAllLabel: clampStr(raw.developmentsSection?.viewAllLabel, d.developmentsSection.viewAllLabel, 60),
      ctaLabel: clampStr(raw.developmentsSection?.ctaLabel, d.developmentsSection.ctaLabel, 60),
    },
    brokerSection: {
      eyebrow: clampOptionalStr(raw.brokerSection?.eyebrow, d.brokerSection.eyebrow, 140),
      title: clampStr(raw.brokerSection?.title, d.brokerSection.title, 200),
      portraitCaption: clampOptionalStr(raw.brokerSection?.portraitCaption, d.brokerSection.portraitCaption, 160),
      description: clampOptionalStr(raw.brokerSection?.description, '', 1800),
      pillars:
        Array.isArray(raw.brokerSection?.pillars) && raw.brokerSection.pillars.length > 0
          ? raw.brokerSection.pillars.slice(0, 6).map((p, idx) => ({
              title: clampStr(p?.title, d.brokerSection.pillars[idx]?.title || '', 80),
              desc: clampStr(p?.desc, d.brokerSection.pillars[idx]?.desc || '', 240),
            }))
          : d.brokerSection.pillars,
      whatsappButtonLabel: clampStr(raw.brokerSection?.whatsappButtonLabel, d.brokerSection.whatsappButtonLabel, 60),
      instagramButtonLabel: clampStr(raw.brokerSection?.instagramButtonLabel, d.brokerSection.instagramButtonLabel, 60),
      moreLinkLabel: clampStr(raw.brokerSection?.moreLinkLabel, d.brokerSection.moreLinkLabel, 60),
    },
    financingSection: {
      eyebrow: clampOptionalStr(raw.financingSection?.eyebrow, d.financingSection.eyebrow, 120),
      title: clampStr(raw.financingSection?.title, d.financingSection.title, 180),
      disclaimer: clampStr(raw.financingSection?.disclaimer, d.financingSection.disclaimer, 320),
      ctaLabel: clampStr(raw.financingSection?.ctaLabel, d.financingSection.ctaLabel, 80),
      banksEyebrow: clampOptionalStr(raw.financingSection?.banksEyebrow, d.financingSection.banksEyebrow, 100),
      banksTitle: clampStr(raw.financingSection?.banksTitle, d.financingSection.banksTitle, 140),
    },
    finalCta: {
      eyebrow: clampOptionalStr(raw.finalCta?.eyebrow, d.finalCta.eyebrow, 140),
      titlePrefix: clampStr(raw.finalCta?.titlePrefix, d.finalCta.titlePrefix, 120),
      titleHighlight: clampOptionalStr(raw.finalCta?.titleHighlight, d.finalCta.titleHighlight, 80),
      subtitle: clampOptionalStr(raw.finalCta?.subtitle, d.finalCta.subtitle, 400),
      phoneDisplay: clampStr(raw.finalCta?.phoneDisplay, d.finalCta.phoneDisplay, 60),
      linkLabel: clampStr(raw.finalCta?.linkLabel, d.finalCta.linkLabel, 120),
      linkUrl: clampStr(raw.finalCta?.linkUrl, d.finalCta.linkUrl, 500),
      locationLabel: clampStr(raw.finalCta?.locationLabel, d.finalCta.locationLabel, 120),
      primaryButtonLabel: clampStr(raw.finalCta?.primaryButtonLabel, d.finalCta.primaryButtonLabel, 60),
      secondaryButtonLabel: clampStr(raw.finalCta?.secondaryButtonLabel, d.finalCta.secondaryButtonLabel, 60),
    },
    footer: {
      bioText: clampOptionalStr(raw.footer?.bioText, '', 600),
      navTitle: clampStr(raw.footer?.navTitle, d.footer.navTitle, 50),
      servicesTitle: clampStr(raw.footer?.servicesTitle, d.footer.servicesTitle, 50),
      services:
        Array.isArray(raw.footer?.services) && raw.footer.services.length > 0
          ? raw.footer.services.slice(0, 8).map((s, idx) => ({
              label: clampStr(s?.label, d.footer.services[idx]?.label || '', 80),
              route: clampStr(s?.route, d.footer.services[idx]?.route || '/imoveis', 200),
            }))
          : d.footer.services,
      channelsTitle: clampStr(raw.footer?.channelsTitle, d.footer.channelsTitle, 50),
      bioLinkLabel: clampStr(raw.footer?.bioLinkLabel, d.footer.bioLinkLabel, 120),
      copyrightText: clampStr(raw.footer?.copyrightText, d.footer.copyrightText, 120),
      tagline: clampOptionalStr(raw.footer?.tagline, d.footer.tagline, 200),
    },
    pages: {
      about: {
        eyebrow: clampOptionalStr(raw.pages?.about?.eyebrow, d.pages.about.eyebrow, 140),
        title: clampStr(raw.pages?.about?.title, d.pages.about.title, 180),
        subtitle: clampOptionalStr(raw.pages?.about?.subtitle, d.pages.about.subtitle, 320),
        socialMetrics: clampOptionalStr(raw.pages?.about?.socialMetrics, d.pages.about.socialMetrics, 140),
        cityLabel: clampOptionalStr(raw.pages?.about?.cityLabel, d.pages.about.cityLabel, 80),
        cardTitle: clampStr(raw.pages?.about?.cardTitle, d.pages.about.cardTitle, 180),
        pillars:
          Array.isArray(raw.pages?.about?.pillars) && raw.pages.about.pillars.length > 0
            ? raw.pages.about.pillars.slice(0, 6).map((p, idx) => ({
                title: clampStr(p?.title, d.pages.about.pillars[idx]?.title || '', 80),
                desc: clampStr(p?.desc, d.pages.about.pillars[idx]?.desc || '', 260),
              }))
            : d.pages.about.pillars,
      },
      contact: {
        eyebrow: clampOptionalStr(raw.pages?.contact?.eyebrow, d.pages.contact.eyebrow, 140),
        title: clampStr(raw.pages?.contact?.title, d.pages.contact.title, 180),
        subtitle: clampOptionalStr(raw.pages?.contact?.subtitle, d.pages.contact.subtitle, 320),
        channelsTitle: clampStr(raw.pages?.contact?.channelsTitle, d.pages.contact.channelsTitle, 80),
        regionText: clampStr(raw.pages?.contact?.regionText, d.pages.contact.regionText, 240),
        formTitle: clampStr(raw.pages?.contact?.formTitle, d.pages.contact.formTitle, 120),
        formSubtitle: clampStr(raw.pages?.contact?.formSubtitle, d.pages.contact.formSubtitle, 280),
        successTitle: clampStr(raw.pages?.contact?.successTitle, d.pages.contact.successTitle, 100),
        successMessage: clampStr(raw.pages?.contact?.successMessage, d.pages.contact.successMessage, 300),
      },
      properties: {
        eyebrow: clampOptionalStr(raw.pages?.properties?.eyebrow, d.pages.properties.eyebrow, 140),
        title: clampStr(raw.pages?.properties?.title, d.pages.properties.title, 180),
        searchPlaceholder: clampStr(raw.pages?.properties?.searchPlaceholder, d.pages.properties.searchPlaceholder, 200),
      },
      developments: {
        eyebrow: clampOptionalStr(raw.pages?.developments?.eyebrow, d.pages.developments.eyebrow, 140),
        title: clampStr(raw.pages?.developments?.title, d.pages.developments.title, 180),
        subtitle: clampOptionalStr(raw.pages?.developments?.subtitle, d.pages.developments.subtitle, 320),
      },
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}
