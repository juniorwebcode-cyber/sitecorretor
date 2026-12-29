import React, { useEffect, useState } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import { DEFAULT_SITE_CONTENT } from '../../lib/defaultSiteContent';
import { initialSiteSettings } from '../../lib/seedData';
import { SiteContent, SiteSettings, EditableRegionCard } from '../../types';
import { uploadImage } from '../../lib/storage';
import {
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle,
  Loader2,
  Plus,
  Trash2,
  Upload,
  Sparkles,
  Layout,
  Search,
  ScrollText,
  BarChart3,
  Home,
  MapPin,
  Building2,
  UserCheck,
  Calculator,
  Megaphone,
  PanelBottom,
  FileText,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

type EditorSectionId =
  | 'navbar'
  | 'hero'
  | 'searchBox'
  | 'marquee'
  | 'stats'
  | 'portfolio'
  | 'regions'
  | 'developments'
  | 'broker'
  | 'financing'
  | 'finalCta'
  | 'footer'
  | 'pages';

interface FullSiteEditorProps {
  navigate: (route: string) => void;
  onNotice: (type: 'success' | 'error', text: string) => void;
}

const SECTION_ITEMS: { id: EditorSectionId; label: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'navbar', label: 'Menu Superior', subtitle: 'Links e botão WhatsApp', icon: Layout },
  { id: 'hero', label: 'Banner Principal (Hero)', subtitle: 'Selo, título e subtítulo', icon: Sparkles },
  { id: 'searchBox', label: 'Busca Inteligente', subtitle: 'Texto, placeholder e chips', icon: Search },
  { id: 'marquee', label: 'Faixa Letreiro', subtitle: 'Frases contínuas', icon: ScrollText },
  { id: 'stats', label: 'Números & Credibilidade', subtitle: '4 indicadores do topo', icon: BarChart3 },
  { id: 'portfolio', label: 'Portfólio de Imóveis', subtitle: 'Cabeçalho e estado vazio', icon: Home },
  { id: 'regions', label: 'Mapa de Bairros', subtitle: 'Cards e fotos (Vercel Blob)', icon: MapPin },
  { id: 'developments', label: 'Empreendimentos', subtitle: 'Título e botões', icon: Building2 },
  { id: 'broker', label: 'Perfil do Corretor', subtitle: 'Sobre, 4 pilares e CTAs', icon: UserCheck },
  { id: 'financing', label: 'Simulador Financeiro', subtitle: 'Textos e bancos parceiros', icon: Calculator },
  { id: 'finalCta', label: 'Banner Final', subtitle: 'Chamada de conversão', icon: Megaphone },
  { id: 'footer', label: 'Rodapé (Footer)', subtitle: 'Serviços, links e direitos', icon: PanelBottom },
  { id: 'pages', label: 'Páginas Internas', subtitle: 'Sobre, Contato, Imóveis', icon: FileText },
];

const SPAN_OPTIONS: { value: NonNullable<EditableRegionCard['span']>; label: string }[] = [
  { value: 'lg:col-span-7', label: 'Grande (7/12)' },
  { value: 'lg:col-span-6', label: 'Médio (6/12)' },
  { value: 'lg:col-span-5', label: 'Destaque (5/12)' },
  { value: 'lg:col-span-4', label: 'Padrão (4/12)' },
  { value: 'lg:col-span-3', label: 'Compacto (3/12)' },
  { value: 'lg:col-span-12', label: 'Largura total (12/12)' },
];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-base sm:text-sm text-slate-100 outline-none focus:border-amber-500 transition-colors';
const labelCls = 'block text-[11px] uppercase tracking-wider text-slate-300 font-semibold mb-1';

export const FullSiteEditor: React.FC<FullSiteEditorProps> = ({ navigate, onNotice }) => {
  const { settings, siteContent, updateSettings, updateSiteContent, resetSiteContent } = useSettings();

  const [activeSection, setActiveSection] = useState<EditorSectionId>('hero');
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteContent);
  const [heroDraft, setHeroDraft] = useState<Pick<SiteSettings, 'heroBadge' | 'heroTitle' | 'heroSubtitle'>>({
    heroBadge: settings.heroBadge,
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
  });
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [uploadingRegionIdx, setUploadingRegionIdx] = useState<number | null>(null);
  const [internalPageTab, setInternalPageTab] = useState<'about' | 'contact' | 'properties' | 'developments'>('about');

  useEffect(() => {
    if (!isDirty) {
      setContentDraft(siteContent);
    }
  }, [siteContent, isDirty]);

  useEffect(() => {
    if (!isDirty) {
      setHeroDraft({
        heroBadge: settings.heroBadge,
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
      });
    }
  }, [settings.heroBadge, settings.heroTitle, settings.heroSubtitle, isDirty]);

  const mutateContent = (updater: (prev: SiteContent) => SiteContent) => {
    setIsDirty(true);
    setContentDraft((prev) => updater(prev));
  };

  const mutateHero = (patch: Partial<typeof heroDraft>) => {
    setIsDirty(true);
    setHeroDraft((prev) => ({ ...prev, ...patch }));
  };

  const handlePublishAll = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        updateSettings({
          heroBadge: heroDraft.heroBadge ?? '',
          heroTitle: (heroDraft.heroTitle ?? '').trim() || initialSiteSettings.heroTitle,
          heroSubtitle: heroDraft.heroSubtitle ?? '',
        }),
        updateSiteContent(contentDraft),
      ]);
      setIsDirty(false);
      setJustSaved(true);
      onNotice('success', 'Todo o site foi salvo e publicado em tempo real no Firebase Firestore!');
      setTimeout(() => setJustSaved(false), 4000);
    } catch (err: any) {
      onNotice('error', err?.message || 'Erro ao publicar alterações do site.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setContentDraft(siteContent);
    setHeroDraft({
      heroBadge: settings.heroBadge,
      heroTitle: settings.heroTitle,
      heroSubtitle: settings.heroSubtitle,
    });
    setIsDirty(false);
  };

  const handleResetSection = (section: EditorSectionId) => {
    if (section === 'hero') {
      mutateHero({
        heroBadge: initialSiteSettings.heroBadge,
        heroTitle: initialSiteSettings.heroTitle,
        heroSubtitle: initialSiteSettings.heroSubtitle,
      });
      return;
    }
    const d = DEFAULT_SITE_CONTENT;
    mutateContent((prev) => {
      switch (section) {
        case 'navbar':
          return { ...prev, navbar: structuredClone(d.navbar) };
        case 'searchBox':
          return { ...prev, searchBox: structuredClone(d.searchBox) };
        case 'marquee':
          return { ...prev, marqueeItems: [...d.marqueeItems] };
        case 'stats':
          return { ...prev, stats: structuredClone(d.stats) };
        case 'portfolio':
          return { ...prev, portfolioSection: structuredClone(d.portfolioSection) };
        case 'regions':
          return { ...prev, regionsSection: structuredClone(d.regionsSection) };
        case 'developments':
          return { ...prev, developmentsSection: structuredClone(d.developmentsSection) };
        case 'broker':
          return { ...prev, brokerSection: structuredClone(d.brokerSection) };
        case 'financing':
          return { ...prev, financingSection: structuredClone(d.financingSection) };
        case 'finalCta':
          return { ...prev, finalCta: structuredClone(d.finalCta) };
        case 'footer':
          return { ...prev, footer: structuredClone(d.footer) };
        case 'pages':
          return { ...prev, pages: structuredClone(d.pages) };
        default:
          return prev;
      }
    });
  };

  const handleResetEverything = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        updateSettings({
          heroBadge: initialSiteSettings.heroBadge,
          heroTitle: initialSiteSettings.heroTitle,
          heroSubtitle: initialSiteSettings.heroSubtitle,
        }),
        resetSiteContent(),
      ]);
      setIsDirty(false);
      onNotice('success', 'Todo o conteúdo da página foi restaurado ao padrão oficial.');
    } catch (err: any) {
      onNotice('error', err?.message || 'Erro ao restaurar conteúdo padrão.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadRegionImage = async (idx: number, file?: File) => {
    if (!file) return;
    setUploadingRegionIdx(idx);
    try {
      const url = await uploadImage(file, 'regions');
      mutateContent((prev) => {
        const cards = [...prev.regionsSection.cards];
        cards[idx] = { ...cards[idx], image: url };
        return { ...prev, regionsSection: { ...prev.regionsSection, cards } };
      });
      onNotice('success', 'Imagem enviada para o Vercel Blob! Clique em Publicar Todo o Site para ativar.');
    } catch (err: any) {
      onNotice('error', err?.message || 'Falha ao enviar imagem do bairro.');
    } finally {
      setUploadingRegionIdx(null);
    }
  };

  const activeMeta = SECTION_ITEMS.find((s) => s.id === activeSection) || SECTION_ITEMS[0];

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header & Global Live Publish Bar */}
      <div className="bg-[#0d121f] rounded-2xl border border-amber-500/35 p-5 sm:p-6 shadow-xl shadow-black/40 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-400">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
                CMS Completo · Tempo Real
              </span>
            </div>
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
              Editor da Página Completa (De Cima a Baixo)
            </h2>
            <p className="text-xs text-slate-400">
              Altere qualquer texto, botão, número, bairro, foto ou rodapé. Tudo é sincronizado automaticamente com o Firebase Firestore aqui e na Vercel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500/50 text-slate-200 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Ver Site Online</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleResetEverything}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Tudo</span>
            </button>
            {isDirty && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleDiscard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <span>Descartar</span>
              </button>
            )}
            <button
              type="button"
              disabled={isSaving}
              onClick={handlePublishAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Publicando...' : 'Publicar Todo o Site'}</span>
            </button>
          </div>
        </div>

        {isDirty && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Você possui alterações em rascunho. Clique em <strong>Publicar Todo o Site</strong> para atualizar em tempo real.</span>
          </div>
        )}

        {justSaved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Site completo publicado com sucesso! Visitantes online já veem a nova versão.</span>
          </div>
        )}
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section Navigator */}
        <nav className="lg:col-span-4 xl:col-span-3 bg-[#0d121f] rounded-2xl border border-slate-800 p-2.5 space-y-1 lg:sticky lg:top-20">
          <p className="px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold hidden lg:block">
            Seções (Topo → Rodapé)
          </p>
          <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {SECTION_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`shrink-0 lg:w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all border ${
                    isActive
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'border-transparent text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold block truncate">
                        {idx + 1}. {item.label}
                      </span>
                      <span className="text-[10px] text-slate-400 hidden lg:block truncate">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60 hidden lg:block shrink-0" />
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Section Form Panel */}
        <div className="lg:col-span-8 xl:col-span-9 bg-[#0d121f] rounded-2xl border border-slate-800 p-5 sm:p-7 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="font-cinzel text-lg font-bold text-white">{activeMeta.label}</h3>
              <p className="text-xs text-slate-400">{activeMeta.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => handleResetSection(activeSection)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 text-xs font-medium self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar seção</span>
            </button>
          </div>

          {/* 1. NAVBAR */}
          {activeSection === 'navbar' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Texto do Botão WhatsApp</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.navbar.ctaLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, navbar: { ...p.navbar, ctaLabel: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Mensagem Inicial do WhatsApp</label>
                  <input
                    className={inputCls}
                    maxLength={300}
                    value={contentDraft.navbar.whatsappGreeting}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, navbar: { ...p.navbar, whatsappGreeting: e.target.value } }))
                    }
                  />
                </div>
              </div>
              <div className="pt-2">
                <p className={labelCls}>Nomes dos Links do Menu</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {([
                    ['home', 'Início'],
                    ['properties', 'Imóveis'],
                    ['developments', 'Lançamentos'],
                    ['about', 'Sobre'],
                    ['contact', 'Contato'],
                  ] as const).map(([key, fallback]) => (
                    <input
                      key={key}
                      className={inputCls}
                      maxLength={30}
                      placeholder={fallback}
                      value={contentDraft.navbar.links[key]}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          navbar: {
                            ...p.navbar,
                            links: { ...p.navbar.links, [key]: e.target.value },
                          },
                        }))
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. HERO WITH LIVE PREVIEW */}
          {activeSection === 'hero' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-700/80 bg-[#060B15] bg-architectural-grid p-6 sm:p-10 text-center space-y-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,162,39,0.16),transparent_62%)] pointer-events-none" />
                <div className="relative z-10 max-w-2xl mx-auto space-y-3">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-slate-400 block">
                    Pré-visualização ao vivo
                  </span>
                  {(heroDraft.heroBadge ?? '').trim() && (
                    <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#EBD27B] font-semibold">
                      {heroDraft.heroBadge}
                    </p>
                  )}
                  <h4 className="font-editorial text-2xl sm:text-4xl font-bold text-white leading-[1.1] whitespace-pre-line">
                    {(heroDraft.heroTitle ?? '').trim() || initialSiteSettings.heroTitle}
                  </h4>
                  {(heroDraft.heroSubtitle ?? '').trim() && (
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {heroDraft.heroSubtitle}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <label className={labelCls}>Texto Superior (Selo Dourado)</label>
                  <span className="text-[10px] text-slate-500 font-mono tabular-nums">{(heroDraft.heroBadge ?? '').length}/150</span>
                </div>
                <input
                  className={inputCls}
                  maxLength={150}
                  value={heroDraft.heroBadge ?? ''}
                  onChange={(e) => mutateHero({ heroBadge: e.target.value })}
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <label className={labelCls}>Título Principal do Banner Hero (Enter quebra linha)</label>
                  <span className="text-[10px] text-slate-500 font-mono tabular-nums">{(heroDraft.heroTitle ?? '').length}/300</span>
                </div>
                <textarea
                  rows={2}
                  maxLength={300}
                  className={`${inputCls} resize-y`}
                  value={heroDraft.heroTitle ?? ''}
                  onChange={(e) => mutateHero({ heroTitle: e.target.value })}
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <label className={labelCls}>Subtítulo / Descrição do Hero</label>
                  <span className="text-[10px] text-slate-500 font-mono tabular-nums">{(heroDraft.heroSubtitle ?? '').length}/600</span>
                </div>
                <textarea
                  rows={3}
                  maxLength={600}
                  className={`${inputCls} resize-y`}
                  value={heroDraft.heroSubtitle ?? ''}
                  onChange={(e) => mutateHero({ heroSubtitle: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* 3. SEARCH BOX */}
          {activeSection === 'searchBox' && (
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Título da Busca</label>
                <input
                  className={inputCls}
                  maxLength={200}
                  value={contentDraft.searchBox.title}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, searchBox: { ...p.searchBox, title: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Subtítulo da Busca</label>
                <textarea
                  rows={2}
                  maxLength={400}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.searchBox.subtitle}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, searchBox: { ...p.searchBox, subtitle: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Texto de Exemplo (Placeholder)</label>
                <input
                  className={inputCls}
                  maxLength={140}
                  value={contentDraft.searchBox.placeholder}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, searchBox: { ...p.searchBox, placeholder: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Sugestões Rápidas (uma por linha)</label>
                <textarea
                  rows={4}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.searchBox.suggestions.join('\n')}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      searchBox: {
                        ...p.searchBox,
                        suggestions: e.target.value.split('\n').slice(0, 8),
                      },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 4. MARQUEE */}
          {activeSection === 'marquee' && (
            <div className="space-y-3">
              <label className={labelCls}>Frases da Faixa Letreiro (uma por linha, até 16 itens)</label>
              <textarea
                rows={8}
                className={`${inputCls} resize-y font-mono text-xs sm:text-sm`}
                value={contentDraft.marqueeItems.join('\n')}
                onChange={(e) =>
                  mutateContent((p) => ({
                    ...p,
                    marqueeItems: e.target.value.split('\n').slice(0, 16),
                  }))
                }
              />
            </div>
          )}

          {/* 5. STATS */}
          {activeSection === 'stats' && (
            <div className="space-y-4">
              {contentDraft.stats.map((stat, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-3">
                    <label className={labelCls}>Número #{idx + 1}</label>
                    <input
                      className={inputCls}
                      maxLength={40}
                      disabled={Boolean(stat.useLivePropertyCount)}
                      value={stat.value}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const stats = [...p.stats];
                          stats[idx] = { ...stats[idx], value: e.target.value };
                          return { ...p, stats };
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className={labelCls}>Legenda</label>
                    <input
                      className={inputCls}
                      maxLength={80}
                      value={stat.label}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const stats = [...p.stats];
                          stats[idx] = { ...stats[idx], label: e.target.value };
                          return { ...p, stats };
                        })
                      }
                    />
                  </div>
                  <label className="sm:col-span-3 flex items-center gap-2 text-xs text-slate-300 pt-4 sm:pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(stat.useLivePropertyCount)}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const stats = [...p.stats];
                          stats[idx] = { ...stats[idx], useLivePropertyCount: e.target.checked };
                          return { ...p, stats };
                        })
                      }
                      className="rounded border-slate-600 text-amber-500 focus:ring-amber-500"
                    />
                    <span>Contar imóveis</span>
                  </label>
                </div>
              ))}
            </div>
          )}

          {/* 6. PORTFOLIO HEADER */}
          {activeSection === 'portfolio' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Texto Superior (Eyebrow)</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.portfolioSection.eyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        portfolioSection: { ...p.portfolioSection, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Texto do Botão Catálogo</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.portfolioSection.catalogButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        portfolioSection: { ...p.portfolioSection, catalogButtonLabel: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Título Fixo Opcional (deixe vazio para usar resumo inteligente)</label>
                <input
                  className={inputCls}
                  maxLength={200}
                  placeholder="Ex: Imóveis selecionados em Imperatriz - MA"
                  value={contentDraft.portfolioSection.titleOverride}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      portfolioSection: { ...p.portfolioSection, titleOverride: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Título Quando Sem Resultados</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.portfolioSection.emptyTitle}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        portfolioSection: { ...p.portfolioSection, emptyTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Quando Sem Resultados</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.portfolioSection.emptyButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        portfolioSection: { ...p.portfolioSection, emptyButtonLabel: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Descrição Quando Sem Resultados</label>
                <textarea
                  rows={2}
                  maxLength={300}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.portfolioSection.emptyDescription}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      portfolioSection: { ...p.portfolioSection, emptyDescription: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 7. REGIONS BENTO GRID (WITH VERCEL BLOB UPLOAD!) */}
          {activeSection === 'regions' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Texto Superior</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.regionsSection.eyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        regionsSection: { ...p.regionsSection, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título Principal</label>
                  <input
                    className={inputCls}
                    maxLength={200}
                    value={contentDraft.regionsSection.title}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        regionsSection: { ...p.regionsSection, title: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Descrição ao Lado</label>
                <textarea
                  rows={2}
                  maxLength={320}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.regionsSection.description}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      regionsSection: { ...p.regionsSection, description: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="space-y-4">
                {contentDraft.regionsSection.cards.map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-400">
                        Bairro / Card #{idx + 1} — {card.city}
                      </span>
                      {contentDraft.regionsSection.cards.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            mutateContent((p) => ({
                              ...p,
                              regionsSection: {
                                ...p.regionsSection,
                                cards: p.regionsSection.cards.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition-colors"
                          title="Remover card"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Nome do Bairro</label>
                        <input
                          className={inputCls}
                          maxLength={80}
                          value={card.city}
                          onChange={(e) =>
                            mutateContent((p) => {
                              const cards = [...p.regionsSection.cards];
                              cards[idx] = { ...cards[idx], city: e.target.value };
                              return { ...p, regionsSection: { ...p.regionsSection, cards } };
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Selo Curto</label>
                        <input
                          className={inputCls}
                          maxLength={80}
                          value={card.kicker}
                          onChange={(e) =>
                            mutateContent((p) => {
                              const cards = [...p.regionsSection.cards];
                              cards[idx] = { ...cards[idx], kicker: e.target.value };
                              return { ...p, regionsSection: { ...p.regionsSection, cards } };
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Tamanho na Grade</label>
                        <select
                          className={inputCls}
                          value={card.span || 'lg:col-span-4'}
                          onChange={(e) =>
                            mutateContent((p) => {
                              const cards = [...p.regionsSection.cards];
                              cards[idx] = {
                                ...cards[idx],
                                span: e.target.value as EditableRegionCard['span'],
                              };
                              return { ...p, regionsSection: { ...p.regionsSection, cards } };
                            })
                          }
                        >
                          {SPAN_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Descrição Curta</label>
                      <input
                        className={inputCls}
                        maxLength={260}
                        value={card.detail}
                        onChange={(e) =>
                          mutateContent((p) => {
                            const cards = [...p.regionsSection.cards];
                            cards[idx] = { ...cards[idx], detail: e.target.value };
                            return { ...p, regionsSection: { ...p.regionsSection, cards } };
                          })
                        }
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                      {card.image && (
                        <img
                          src={card.image}
                          alt={card.city}
                          className="w-20 h-14 object-cover rounded-lg border border-slate-700 shrink-0"
                        />
                      )}
                      <input
                        type="url"
                        className={`${inputCls} font-mono text-xs flex-1`}
                        value={card.image}
                        onChange={(e) =>
                          mutateContent((p) => {
                            const cards = [...p.regionsSection.cards];
                            cards[idx] = { ...cards[idx], image: e.target.value };
                            return { ...p, regionsSection: { ...p.regionsSection, cards } };
                          })
                        }
                        placeholder="https://... (Vercel Blob)"
                      />
                      <label className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                        {uploadingRegionIdx === idx ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>{uploadingRegionIdx === idx ? 'Enviando...' : 'Enviar Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            handleUploadRegionImage(idx, e.target.files?.[0]);
                            e.currentTarget.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              {contentDraft.regionsSection.cards.length < 12 && (
                <button
                  type="button"
                  onClick={() =>
                    mutateContent((p) => ({
                      ...p,
                      regionsSection: {
                        ...p.regionsSection,
                        cards: [
                          ...p.regionsSection.cards,
                          {
                            id: `reg-${Date.now().toString(36)}`,
                            city: 'Novo Bairro',
                            kicker: 'Imperatriz - MA',
                            detail: 'Descrição das oportunidades neste bairro.',
                            image: DEFAULT_SITE_CONTENT.regionsSection.cards[0].image,
                            span: 'lg:col-span-4',
                            height: 'min-h-[230px] sm:min-h-[260px]',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-dashed border-amber-500/50 text-amber-300 hover:bg-amber-500/10 text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Novo Bairro</span>
                </button>
              )}
            </div>
          )}

          {/* 8. DEVELOPMENTS */}
          {activeSection === 'developments' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Texto Superior</label>
                <input
                  className={inputCls}
                  maxLength={140}
                  value={contentDraft.developmentsSection.eyebrow}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      developmentsSection: { ...p.developmentsSection, eyebrow: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Título Principal</label>
                <input
                  className={inputCls}
                  maxLength={200}
                  value={contentDraft.developmentsSection.title}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      developmentsSection: { ...p.developmentsSection, title: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Link "Ver todos"</label>
                <input
                  className={inputCls}
                  maxLength={60}
                  value={contentDraft.developmentsSection.viewAllLabel}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      developmentsSection: { ...p.developmentsSection, viewAllLabel: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Botão do Card</label>
                <input
                  className={inputCls}
                  maxLength={60}
                  value={contentDraft.developmentsSection.ctaLabel}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      developmentsSection: { ...p.developmentsSection, ctaLabel: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 9. BROKER SECTION */}
          {activeSection === 'broker' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Texto Superior</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.brokerSection.eyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        brokerSection: { ...p.brokerSection, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Legenda Abaixo da Foto</label>
                  <input
                    className={inputCls}
                    maxLength={160}
                    value={contentDraft.brokerSection.portraitCaption}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        brokerSection: { ...p.brokerSection, portraitCaption: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Título da Seção</label>
                <input
                  className={inputCls}
                  maxLength={200}
                  value={contentDraft.brokerSection.title}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      brokerSection: { ...p.brokerSection, title: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Texto de Apresentação (vazio usa o texto das Configurações)</label>
                <textarea
                  rows={3}
                  maxLength={1800}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.brokerSection.description}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      brokerSection: { ...p.brokerSection, description: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-3">
                <p className={labelCls}>Cards de Diferenciais (4 Pilares)</p>
                {contentDraft.brokerSection.pillars.map((pillar, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
                    <input
                      className={inputCls}
                      maxLength={80}
                      placeholder="Título"
                      value={pillar.title}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const pillars = [...p.brokerSection.pillars];
                          pillars[idx] = { ...pillars[idx], title: e.target.value };
                          return { ...p, brokerSection: { ...p.brokerSection, pillars } };
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      maxLength={240}
                      placeholder="Descrição"
                      value={pillar.desc}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const pillars = [...p.brokerSection.pillars];
                          pillars[idx] = { ...pillars[idx], desc: e.target.value };
                          return { ...p, brokerSection: { ...p.brokerSection, pillars } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Botão WhatsApp</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.brokerSection.whatsappButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        brokerSection: { ...p.brokerSection, whatsappButtonLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Instagram</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.brokerSection.instagramButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        brokerSection: { ...p.brokerSection, instagramButtonLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Link "Conhecer mais"</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.brokerSection.moreLinkLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        brokerSection: { ...p.brokerSection, moreLinkLabel: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 10. FINANCING SIMULATOR */}
          {activeSection === 'financing' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Texto Superior</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.financingSection.eyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        financingSection: { ...p.financingSection, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título do Simulador</label>
                  <input
                    className={inputCls}
                    maxLength={180}
                    value={contentDraft.financingSection.title}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        financingSection: { ...p.financingSection, title: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Aviso Legal / Observação</label>
                <textarea
                  rows={2}
                  maxLength={320}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.financingSection.disclaimer}
                  onChange={(e) =>
                    mutateContent((p) => ({
                      ...p,
                      financingSection: { ...p.financingSection, disclaimer: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Botão Aprovar</label>
                  <input
                    className={inputCls}
                    maxLength={80}
                    value={contentDraft.financingSection.ctaLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        financingSection: { ...p.financingSection, ctaLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Eyebrow Bancos</label>
                  <input
                    className={inputCls}
                    maxLength={100}
                    value={contentDraft.financingSection.banksEyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        financingSection: { ...p.financingSection, banksEyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título Bancos</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.financingSection.banksTitle}
                    onChange={(e) =>
                      mutateContent((p) => ({
                        ...p,
                        financingSection: { ...p.financingSection, banksTitle: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 11. FINAL CTA */}
          {activeSection === 'finalCta' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Texto Superior</label>
                  <input
                    className={inputCls}
                    maxLength={140}
                    value={contentDraft.finalCta.eyebrow}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, eyebrow: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título (Parte Branca)</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.finalCta.titlePrefix}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, titlePrefix: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título (Destaque Dourado)</label>
                  <input
                    className={inputCls}
                    maxLength={80}
                    value={contentDraft.finalCta.titleHighlight}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, titleHighlight: e.target.value } }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Subtítulo</label>
                <textarea
                  rows={2}
                  maxLength={400}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.finalCta.subtitle}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, subtitle: e.target.value } }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Telefone Exibido</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.finalCta.phoneDisplay}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, phoneDisplay: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Texto do Link</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.finalCta.linkLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, linkLabel: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>URL do Botão WhatsApp</label>
                  <input
                    className={inputCls}
                    maxLength={500}
                    value={contentDraft.finalCta.linkUrl}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, linkUrl: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Localidade</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.finalCta.locationLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, locationLabel: e.target.value } }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Botão Principal</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.finalCta.primaryButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, primaryButtonLabel: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Secundário</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={contentDraft.finalCta.secondaryButtonLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, finalCta: { ...p.finalCta, secondaryButtonLabel: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 12. FOOTER */}
          {activeSection === 'footer' && (
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Texto de Descrição do Rodapé (vazio usa Bio geral)</label>
                <textarea
                  rows={2}
                  maxLength={600}
                  className={`${inputCls} resize-y`}
                  value={contentDraft.footer.bioText}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, footer: { ...p.footer, bioText: e.target.value } }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Título Coluna Navegação</label>
                  <input
                    className={inputCls}
                    maxLength={50}
                    value={contentDraft.footer.navTitle}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, footer: { ...p.footer, navTitle: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título Coluna Serviços</label>
                  <input
                    className={inputCls}
                    maxLength={50}
                    value={contentDraft.footer.servicesTitle}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, footer: { ...p.footer, servicesTitle: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Título Coluna Canais</label>
                  <input
                    className={inputCls}
                    maxLength={50}
                    value={contentDraft.footer.channelsTitle}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, footer: { ...p.footer, channelsTitle: e.target.value } }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2.5">
                <p className={labelCls}>Lista de Serviços do Rodapé</p>
                {contentDraft.footer.services.map((srv, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      className={`${inputCls} sm:col-span-6`}
                      maxLength={80}
                      value={srv.label}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const services = [...p.footer.services];
                          services[idx] = { ...services[idx], label: e.target.value };
                          return { ...p, footer: { ...p.footer, services } };
                        })
                      }
                    />
                    <input
                      className={`${inputCls} sm:col-span-5 font-mono text-xs`}
                      maxLength={200}
                      value={srv.route}
                      onChange={(e) =>
                        mutateContent((p) => {
                          const services = [...p.footer.services];
                          services[idx] = { ...services[idx], route: e.target.value };
                          return { ...p, footer: { ...p.footer, services } };
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        mutateContent((p) => ({
                          ...p,
                          footer: {
                            ...p.footer,
                            services: p.footer.services.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="sm:col-span-1 p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {contentDraft.footer.services.length < 8 && (
                  <button
                    type="button"
                    onClick={() =>
                      mutateContent((p) => ({
                        ...p,
                        footer: {
                          ...p.footer,
                          services: [...p.footer.services, { label: 'Novo Serviço', route: '/contato' }],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar serviço</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Texto do Link Rápido</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.footer.bioLinkLabel}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, footer: { ...p.footer, bioLinkLabel: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Texto de Direitos Autorais</label>
                  <input
                    className={inputCls}
                    maxLength={120}
                    value={contentDraft.footer.copyrightText}
                    onChange={(e) =>
                      mutateContent((p) => ({ ...p, footer: { ...p.footer, copyrightText: e.target.value } }))
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Linha Final (Tagline)</label>
                <input
                  className={inputCls}
                  maxLength={200}
                  value={contentDraft.footer.tagline}
                  onChange={(e) =>
                    mutateContent((p) => ({ ...p, footer: { ...p.footer, tagline: e.target.value } }))
                  }
                />
              </div>
            </div>
          )}

          {/* 13. INTERNAL PAGES */}
          {activeSection === 'pages' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {([
                  ['about', 'Página Sobre'],
                  ['contact', 'Página Contato'],
                  ['properties', 'Página Imóveis'],
                  ['developments', 'Página Lançamentos'],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setInternalPageTab(id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      internalPageTab === id
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {internalPageTab === 'about' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Texto Superior</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.about.eyebrow}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, about: { ...p.pages.about, eyebrow: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.about.title}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, about: { ...p.pages.about, title: e.target.value } },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.about.subtitle}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, about: { ...p.pages.about, subtitle: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Métricas do Instagram</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.about.socialMetrics}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, about: { ...p.pages.about, socialMetrics: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Cidade</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.about.cityLabel}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, about: { ...p.pages.about, cityLabel: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Título do Cartão</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.about.cardTitle}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, about: { ...p.pages.about, cardTitle: e.target.value } },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <p className={labelCls}>3 Pilares da Página Sobre</p>
                    {contentDraft.pages.about.pillars.map((pil, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                        <input
                          className={inputCls}
                          value={pil.title}
                          onChange={(e) =>
                            mutateContent((p) => {
                              const pillars = [...p.pages.about.pillars];
                              pillars[idx] = { ...pillars[idx], title: e.target.value };
                              return { ...p, pages: { ...p.pages, about: { ...p.pages.about, pillars } } };
                            })
                          }
                        />
                        <input
                          className={inputCls}
                          value={pil.desc}
                          onChange={(e) =>
                            mutateContent((p) => {
                              const pillars = [...p.pages.about.pillars];
                              pillars[idx] = { ...pillars[idx], desc: e.target.value };
                              return { ...p, pages: { ...p.pages, about: { ...p.pages.about, pillars } } };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {internalPageTab === 'contact' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Texto Superior</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.eyebrow}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, eyebrow: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.title}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, title: e.target.value } },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.contact.subtitle}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, contact: { ...p.pages.contact, subtitle: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Título dos Canais</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.channelsTitle}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, channelsTitle: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Região de Atuação</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.regionText}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, regionText: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Título do Formulário</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.formTitle}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, formTitle: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Título Pós-Envio</label>
                      <input
                        className={inputCls}
                        value={contentDraft.pages.contact.successTitle}
                        onChange={(e) =>
                          mutateContent((p) => ({
                            ...p,
                            pages: { ...p.pages, contact: { ...p.pages.contact, successTitle: e.target.value } },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo do Formulário</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.contact.formSubtitle}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, contact: { ...p.pages.contact, formSubtitle: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Mensagem Pós-Envio</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.contact.successMessage}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, contact: { ...p.pages.contact, successMessage: e.target.value } },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {internalPageTab === 'properties' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>Texto Superior</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.properties.eyebrow}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, properties: { ...p.pages.properties, eyebrow: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Título</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.properties.title}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, properties: { ...p.pages.properties, title: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Texto de Exemplo da Busca</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.properties.searchPlaceholder}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, properties: { ...p.pages.properties, searchPlaceholder: e.target.value } },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {internalPageTab === 'developments' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>Texto Superior</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.developments.eyebrow}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, developments: { ...p.pages.developments, eyebrow: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Título</label>
                    <input
                      className={inputCls}
                      value={contentDraft.pages.developments.title}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, developments: { ...p.pages.developments, title: e.target.value } },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo</label>
                    <textarea
                      rows={2}
                      className={`${inputCls} resize-y`}
                      value={contentDraft.pages.developments.subtitle}
                      onChange={(e) =>
                        mutateContent((p) => ({
                          ...p,
                          pages: { ...p.pages, developments: { ...p.pages.developments, subtitle: e.target.value } },
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Publish Bar */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              {isDirty ? 'Alterações prontas para publicação em tempo real.' : 'Tudo sincronizado com o site online.'}
            </span>
            <button
              type="button"
              disabled={isSaving}
              onClick={handlePublishAll}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Publicando...' : 'Publicar Todo o Site'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
