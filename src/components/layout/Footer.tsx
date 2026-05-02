import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Instagram, Facebook, Youtube, ArrowRight, MapPin, Phone, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { useI18n } from '@/lib/i18n'

/* ── Hard-coded dark palette — never changes with theme ───────────────────
   Footer is always dark (like Zara, H&M, etc.) for brand consistency.
   We define CSS custom props INLINE so they can't be overridden by .dark
──────────────────────────────────────────────────────────────────────── */
const DARK = '#18161200'   // transparent base
const BG   = '#1a1612'    // rich warm black
const BG2  = '#201d18'    // slightly lighter row
const GOLD = '#c9a96e'
const GOLD_L = '#e8d5a3'
const GOLD_D = '#9b7940'
const WHITE_HIGH   = 'rgba(245,240,232,0.92)'
const WHITE_MED    = 'rgba(245,240,232,0.55)'
const WHITE_LOW    = 'rgba(245,240,232,0.32)'
const WHITE_GHOST  = 'rgba(245,240,232,0.14)'
const BORDER       = 'rgba(201,169,110,0.18)'
const BORDER_MED   = 'rgba(201,169,110,0.30)'

export default function Footer() {
  const [email, setEmail] = useState('')
  const { language, setLanguage } = useI18n()

  const onSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success('Дякуємо! Ви підписались.', { className: 'hot-toast' })
    setEmail('')
  }

  const navCols = [
    {
      heading: 'Каталог',
      links: [
        ['/catalog?cat=vyshyvanky', 'Вишиванки'],
        ['/catalog?cat=sukni', 'Сукні'],
        ['/catalog?cat=rushnyky', 'Рушники'],
        ['/catalog?cat=dim', 'Для дому'],
        ['/catalog?cat=aksesuary', 'Аксесуари'],
      ],
    },
    {
      heading: 'Компанія',
      links: [
        ['/story', 'Наша Історія'],
        ['/blog', 'Журнал'],
        ['/contact', 'Контакти'],
        ['/auth', 'Особистий кабінет'],
      ],
    },
    {
      heading: 'Послуги',
      links: [
        ['/contact', 'Індивідуальне пошиття'],
        ['/contact', 'Корпоративні подарунки'],
        ['/contact', 'Весільні комплекти'],
        ['/contact', 'Майстер-класи'],
      ],
    },
    {
      heading: 'Підтримка',
      links: [
        ['/faq',     'Часті питання'],
        ['/delivery','Доставка та оплата'],
        ['/care',    'Догляд за виробами'],
        ['/install', '📱 Встановити додаток'],
        ['/contact', 'Зв\'язатись з нами'],
      ],
    },
  ]

  return (
    <footer
      itemScope
      itemType="https://schema.org/WPFooter"
      style={{
        background: BG,
        color: WHITE_HIGH,
        position: 'relative',
        zIndex: 2,
        /* Hard override — prevent any dark-mode class from reversing colours */
        colorScheme: 'dark',
      }}
    >
      {/* Gold gradient divider */}
      <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

      {/* ── TOP: Brand + Subscribe ─────────────────────────────────────────── */}
      <div
        className="page-wrap"
        style={{ paddingTop: 72, paddingBottom: 56, borderBottom: `1px solid ${BORDER}` }}
      >
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">
          {/* Brand */}
          <div className="flex-1">
            <Link
              to="/"
              itemProp="name"
              style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 'clamp(52px, 6vw, 80px)',
                fontWeight: 300,
                letterSpacing: '0.06em',
                color: GOLD_L,
                lineHeight: 1,
                display: 'block',
                textDecoration: 'none',
              }}
            >
              Broiderie
            </Link>
            <p style={{ fontSize: 11, letterSpacing: '0.45em', textTransform: 'uppercase', color: WHITE_LOW, marginTop: 10 }}>
              Handcrafted in Ukraine · since 2018
            </p>

            {/* Contact micro-info */}
            <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { Icon: MapPin, text: 'м. Полтава, вул. Соборності 12', href: 'https://maps.google.com/?q=Полтава+вул+Соборності+12' },
                { Icon: Phone,  text: '+38 (096) 123-45-67', href: 'tel:+380961234567' },
                { Icon: Mail,   text: 'hello@broiderie.ua',  href: 'mailto:hello@broiderie.ua' },
              ].map(({ Icon, text, href }) => (
                <a
                  key={text}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: WHITE_LOW, textDecoration: 'none' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = GOLD}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = WHITE_LOW}
                >
                  <Icon size={13} style={{ color: GOLD, flexShrink: 0 }} />
                  {text}
                </a>
              ))}
            </div>
          </div>

          {/* Subscribe */}
          <div style={{ flex: 1, maxWidth: 420 }}>
            <h4
              style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 30,
                fontWeight: 300,
                color: GOLD_L,
                marginBottom: 10,
                lineHeight: 1.15,
              }}
            >
              Будьте першими
            </h4>
            <div style={{ width: 40, height: 1, background: GOLD, marginBottom: 16 }} />
            <p style={{ fontSize: 13, color: WHITE_MED, marginBottom: 22, lineHeight: 1.75 }}>
              Нові колекції, закриті розпродажі та культурні події — лише для підписників.
            </p>
            <form
              onSubmit={onSubscribe}
              style={{ display: 'flex', border: `1px solid ${BORDER_MED}` }}
              aria-label="Підписка на розсилку"
            >
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Ваш email"
                aria-label="Email для підписки"
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  padding: '14px 18px',
                  fontFamily: 'Jost, sans-serif',
                  fontSize: 13,
                  color: WHITE_HIGH,
                }}
              />
              <button
                type="submit"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  paddingInline: 20,
                  background: GOLD,
                  border: 'none',
                  color: '#18160e',
                  fontSize: 11,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  fontFamily: 'Jost, sans-serif',
                  fontWeight: 400,
                  cursor: 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = GOLD_D}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = GOLD}
              >
                Підписатись <ArrowRight size={14} />
              </button>
            </form>

            {/* Social row */}
            <div style={{ display: 'flex', gap: 16, marginTop: 24, alignItems: 'center' }}>
              <span style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: WHITE_GHOST }}>
                Соцмережі:
              </span>
              {[
                { Icon: Instagram, href: 'https://instagram.com/broiderie_ua', label: 'Instagram' },
                { Icon: Facebook,  href: 'https://facebook.com/broiderie',     label: 'Facebook'  },
                { Icon: Youtube,   href: 'https://youtube.com/@broiderie',     label: 'YouTube'   },
              ].map(({ Icon, href, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  style={{
                    width: 34, height: 34,
                    border: `1px solid ${BORDER_MED}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: WHITE_LOW,
                    transition: 'all 0.2s',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.borderColor = GOLD
                    el.style.color = GOLD
                    el.style.background = 'rgba(201,169,110,0.1)'
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.borderColor = BORDER_MED
                    el.style.color = WHITE_LOW
                    el.style.background = 'transparent'
                  }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── NAV GRID ─────────────────────────────────────────────────────────── */}
      <div className="page-wrap" style={{ paddingTop: 52, paddingBottom: 52, borderBottom: `1px solid ${BORDER}` }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {navCols.map(col => (
            <nav key={col.heading} aria-label={col.heading}>
              <h5
                style={{
                  fontSize: 10,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  color: GOLD,
                  marginBottom: 20,
                  fontFamily: 'Jost, sans-serif',
                  fontWeight: 400,
                }}
              >
                {col.heading}
              </h5>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {col.links.map(([to, label]) => (
                  <li key={label}>
                    <Link
                      to={to}
                      style={{ fontSize: 13, color: WHITE_LOW, textDecoration: 'none', lineHeight: 1.4 }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = WHITE_HIGH}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = WHITE_LOW}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* ── BOTTOM BAR ───────────────────────────────────────────────────────── */}
      <div className="page-wrap" style={{ paddingTop: 24, paddingBottom: 28 }}>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-5 flex-wrap">
          {/* Copyright */}
          <p style={{ fontSize: 12, color: WHITE_GHOST, order: 2 }}>
            © {new Date().getFullYear()} Broiderie. Всі права захищені.&nbsp;&nbsp;·&nbsp;&nbsp;ФОП Петрівська Г.М.
          </p>

          {/* Legal links */}
          <div style={{ display: 'flex', gap: 20, order: 1, flexWrap: 'wrap' }}>
            {[
              ['/privacy', 'Конфіденційність'],
              ['/terms',   'Умови використання'],
              ['/sitemap', 'Карта сайту'],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                style={{ fontSize: 11, color: WHITE_GHOST, textDecoration: 'none', letterSpacing: 0.5 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = GOLD}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = WHITE_GHOST}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Language switcher */}
          <div style={{ display: 'flex', gap: 8, order: 3 }}>
            {[
              { code: 'uk', label: 'UA' },
              { code: 'ru', label: 'RU' },
              { code: 'en', label: 'EN' },
            ].map(({ code, label }) => {
              const active = language === code
              return (
              <button
                key={code}
                aria-label={`Мова: ${label}`}
                onClick={() => setLanguage(code as 'uk' | 'ru' | 'en')}
                style={{
                  fontSize: 10,
                  letterSpacing: 3,
                  color: active ? GOLD : WHITE_GHOST,
                  background: 'none',
                  border: `1px solid ${active ? GOLD : 'transparent'}`,
                  padding: '4px 8px',
                  fontFamily: 'Jost, sans-serif',
                  cursor: 'none',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = GOLD}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.color = active ? GOLD : WHITE_GHOST
                }}
              >
                {label}
              </button>
              )
            })}
          </div>
        </div>
      </div>
    </footer>
  )
}
