import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Play, Star } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import LazyImage from '@/components/ui/LazyImage'
import { SectionTitle, ReviewsSlider } from '@/components/ui'
import { products, blogPosts, categories } from '@/data'
import { useSEO, orgSchema } from '@/hooks/useSEO'
import { usePreloadCritical } from '@/hooks/usePerformance'

/* ── Marquee words ── */
const words = ['Вишиванки', 'Рушники', 'Сукні', 'Аксесуари', 'Ручна робота', 'Made in Ukraine']

/* ── Lightweight fade-in variant — single reusable config ── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, delay, ease: [0.4, 0, 0.2, 1] },
})

export default function Home() {
  const newProducts = products.filter((p) => p.is_new)
  const featured = [...newProducts, ...products.filter((p) => !newProducts.some((np) => np.id === p.id))].slice(0, 4)
  const bestsellers = products.filter((p) => p.is_bestseller)

  return (
    <>
      <section
        style={{ minHeight: '100vh', background: 'var(--b1)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' }}
        aria-label="Головний банер"
      >
        <div className="absolute inset-0 orn-bg-cool" style={{ opacity: 0.45 }} />

        {/* Фоновое изображение полностью удалено */}
        {/* ...existing code... */}

        <div className="page-wrap relative z-[1] w-full" style={{ paddingTop: 100, paddingBottom: 80 }}>
          <div className="grid lg:grid-cols-[1fr_1fr] gap-16 items-center">

            {/* ── Text — CSS entrance animations, no Framer Motion rAF loop ── */}
            <div style={{ animation: 'fadeUpIn 0.7s cubic-bezier(.4,0,.2,1) both' }}>
              {/* Eyebrow */}
              <div className="flex items-center gap-3 mb-8">
                <span style={{ width: 32, height: 1, background: 'var(--gold)', display: 'block' }} />
                <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: 'var(--gold)' }}>
                  Ручна вишивка · Україна · з 2018
                </span>
              </div>

              <h1 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontWeight: 300,
                lineHeight: 1,
                color: 'var(--t0)',
                fontSize: 'clamp(58px, 8vw, 106px)',
                marginBottom: 28,
                animation: 'fadeUpIn 0.75s 0.1s cubic-bezier(.4,0,.2,1) both',
              }}>
                Мистецтво<br />у кожному<br />
                <em style={{ color: 'var(--gold-d)', fontStyle: 'italic' }}>стібу</em>
              </h1>

              <p style={{
                fontSize: 15, lineHeight: 1.85, color: 'var(--t1)',
                maxWidth: 440, marginBottom: 44,
              }}>
                Наші майстрині вишивають кожен виріб вручну, зберігаючи традиції, яким понад 500 років.
                Кожен стіб — це розмова між минулим і сьогоденням.
              </p>

              <div style={{
                display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap',
                marginBottom: 56,
                animation: 'fadeUpIn 0.7s 0.32s cubic-bezier(.4,0,.2,1) both',
              }}>
                <Link to="/catalog" className="btn-dark">
                  Дивитись колекцію <ArrowRight size={16} />
                </Link>
                <Link to="/story" className="btn-ghost">
                  Наша Історія →
                </Link>
              </div>

              {/* Stats */}
              <div
                style={{
                  display: 'flex', gap: 'clamp(16px, 4vw, 40px)',
                  flexWrap: 'wrap',
                  borderTop: '1px solid var(--bd)',
                  paddingTop: 28,
                  animation: 'fadeUpIn 0.7s 0.42s cubic-bezier(.4,0,.2,1) both',
                }}
              >
                {[['500+', 'унікальних виробів'], ['12', 'майстринь'], ['98%', 'задоволених']].map(([n, l]) => (
                  <div key={l}>
                    <span style={{
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: 'clamp(26px, 3vw, 40px)',
                      fontWeight: 300, color: 'var(--t0)',
                      display: 'block', lineHeight: 1,
                    }}>
                      {n}
                    </span>
                    <span style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--t2)', marginTop: 5, display: 'block' }}>
                      {l}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Image collage — CSS float, NOT Framer Motion infinite ── */}
            <div
              className="hidden lg:block relative"
              style={{ animation: 'fadeInRight 0.9s 0.2s cubic-bezier(.4,0,.2,1) both' }}
            >
              {/* Main image */}
              <div className="relative" style={{ marginLeft: '8%' }}>
                <LazyImage
                  src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=700&h=860&fit=crop"
                  alt="Вишиванка Broiderie — ручна робота"
                  aspectRatio="aspect-[4/5]"
                  priority
                  className="w-full"
                />
                {/* Corner frames */}
                <div aria-hidden="true" style={{ position: 'absolute', top: -14, right: -14, width: 80, height: 80, border: '1px solid var(--gold)', borderLeft: 'none', borderBottom: 'none', pointerEvents: 'none' }} />
                <div aria-hidden="true" style={{ position: 'absolute', bottom: -14, left: -14, width: 80, height: 80, border: '1px solid var(--gold)', borderRight: 'none', borderTop: 'none', pointerEvents: 'none' }} />

                {/* Detail badge — CSS float */}
                <div
                  className="card-text-bg"
                  style={{
                    position: 'absolute', bottom: 20, right: 0, transform: 'translateX(16px)',
                    padding: '12px 18px', border: '1px solid var(--bd)', boxShadow: 'var(--sh)',
                    animation: 'float-y 7s ease-in-out infinite',
                  }}
                >
                  <p style={{ fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 3 }}>Техніка</p>
                  <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: 'var(--t0)' }}>Хрестик · Гладь</p>
                </div>
              </div>

              {/* Floating thumbnail — CSS float, offset phase */}
              <div
                style={{
                  position: 'absolute', left: -16, bottom: 80, width: 160,
                  border: '4px solid var(--b0)',
                  animation: 'float-y 8s 1.5s ease-in-out infinite',
                  boxShadow: '0 24px 48px rgba(0,0,0,0.18)',
                }}
              >
                <LazyImage
                  src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=360&h=450&fit=crop"
                  alt="Хустина вишита"
                  aspectRatio="aspect-[4/5]"
                />
              </div>

              {/* Season card */}
              <div
                className="card-text-bg"
                style={{
                  position: 'absolute', top: 20, right: -8,
                  padding: '14px 20px', border: '1px solid var(--bd)', boxShadow: 'var(--sh)',
                  animation: 'float-y 6s 0.8s ease-in-out infinite',
                }}
              >
                <p style={{ fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 4 }}>Нова колекція</p>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 16, fontWeight: 300, color: 'var(--t0)' }}>Весна 2025</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator — pure CSS */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 1,
          }}
        >
          <span style={{ fontSize: 9, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--t2)' }}>Прокрути</span>
          <div style={{ width: 1, height: 52, background: 'linear-gradient(to bottom, var(--gold), transparent)', animation: 'scroll-fade 2s ease-in-out infinite' }} />
        </div>
      </section>

      {/* ══════════════════════════════════
          MARQUEE — pure CSS, no JS
      ══════════════════════════════════ */}
      <div
        className="overflow-hidden py-4"
        style={{ borderTop: '1px solid var(--bd)', borderBottom: '1px solid var(--bd)', background: 'var(--b2)' }}
        aria-hidden="true"
      >
        <div className="marquee-track">
          {/* Duplicate for seamless loop — 2× is enough */}
          {[0, 1].map(copy => (
            <span key={copy} style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 20, letterSpacing: 3, color: 'var(--gold-d)', paddingRight: 0 }}>
              {words.map(w => `${w} · `).join('')}&nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════
          CATEGORIES
      ══════════════════════════════════ */}
      <section className="section" aria-labelledby="cat-heading">
        <div className="page-wrap">
          <SectionTitle eyebrow="Що шукаєте" title="Оберіть категорію" className="mb-12" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.filter(c => c.id !== 'all').map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.48, delay: i * 0.08, ease: [0.34, 1.2, 0.64, 1] }}
                className="card-lift card-corner"
              >
                <Link
                  to={`/catalog?cat=${cat.id}`}
                  className="group block relative overflow-hidden aspect-[4/3]"
                  style={{ border: '1px solid var(--bd)', textDecoration: 'none' }}
                  aria-label={`Категорія: ${cat.label_uk}`}
                >
                  <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(180deg, var(--b0) 0%, var(--b1) 100%)',
                    transition: 'background 0.35s',
                    padding: '14px 12px',
                    textAlign: 'center',
                  }}>
                    {/* Icon with float-y-sm animation, staggered by index */}
                    <span
                      style={{
                        fontSize: 28, marginBottom: 6, display: 'block',
                        animation: `float-y-sm ${5 + i * 0.4}s ${i * 0.3}s ease-in-out infinite`,
                      }}
                    >
                      {cat.icon}
                    </span>
                    <span style={{
                      fontFamily: 'Cormorant Garamond, serif', fontSize: 18, fontWeight: 300,
                      color: 'var(--t0)', letterSpacing: 1,
                      transition: 'letter-spacing 0.3s',
                    }}
                      className="group-hover:tracking-widest"
                    >
                      {cat.label_uk}
                    </span>
                    {cat.description && (
                      <span style={{
                        marginTop: 6,
                        fontSize: 11,
                        lineHeight: 1.35,
                        maxWidth: 180,
                        color: 'var(--t1)',
                      }}>
                        {cat.description}
                      </span>
                    )}
                    {cat.count && (
                      <span style={{ fontSize: 10, letterSpacing: 2, color: 'var(--t2)', marginTop: 5 }}>
                        {cat.count} виробів
                      </span>
                    )}
                  </div>
                  {/* Gold border on hover */}
                  <div style={{ position: 'absolute', inset: 0, border: '2px solid var(--gold)', opacity: 0, transition: 'opacity 0.25s', pointerEvents: 'none' }}
                    className="group-hover:opacity-100" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          NEW ARRIVALS
      ══════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--b1)', position: 'relative', overflow: 'hidden' }} aria-labelledby="new-heading">
        <div className="absolute inset-0 orn-bg-cool" style={{ opacity: 0.28, pointerEvents: 'none' }} />
        <div className="page-wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex justify-between items-end mb-14">
            <SectionTitle eyebrow="Щойно в колекції" title="Новинки" titleItalic="сезону" />
            <Link to="/catalog?sort=newest" className="btn-ghost hidden sm:flex">
              Всі нові надходження <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          EDITORIAL BANNER — always dark
      ══════════════════════════════════ */}
      <section className="dark-section section-lg" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="absolute inset-0 orn-bg opacity-[0.05] pointer-events-none" aria-hidden="true" />
        <div className="page-wrap relative z-[1]">
          <div className="grid lg:grid-cols-[3fr_2fr] gap-20 items-center">
            <motion.div {...fadeUp()}>
              <div className="flex items-center gap-3 mb-6">
                <span style={{ width: 28, height: 1, background: 'var(--gold)', display: 'block' }} />
                <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: 'var(--gold)' }}>Про нас</span>
              </div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(38px,5vw,68px)', fontWeight: 300, color: 'rgba(245,240,232,0.93)', lineHeight: 1.05, marginBottom: 24 }}>
                Кожен виріб —<br />це <em style={{ color: 'var(--gold-l)', fontStyle: 'italic' }}>живий вираз</em><br />нашої культури
              </h2>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: 'rgba(245,240,232,0.48)', marginBottom: 36, maxWidth: 500 }}>
                Ми зберігаємо мову орнаменту, яка налічує тисячі років. Наші майстрині — хранительки знань, що не можна знайти в жодній книзі.
              </p>
              <Link to="/story" className="btn-gold">
                Читати нашу Історію <ArrowRight size={16} />
              </Link>
            </motion.div>

            <div className="hidden lg:grid grid-cols-2 gap-4">
              <LazyImage
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=380&h=480&fit=crop&auto=format"
                alt="Жінка у вишиванці"
                aspectRatio="aspect-[4/5]"
                className="mt-10"
                sizes="20vw"
              />
              <LazyImage
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=380&h=480&fit=crop&auto=format"
                alt="Жінка у вишиванці"
                aspectRatio="aspect-[4/5]"
                sizes="20vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          BESTSELLERS
      ══════════════════════════════════ */}
      <section className="section" aria-labelledby="best-heading">
        <div className="page-wrap">
          <div className="flex justify-between items-end mb-14">
            <SectionTitle eyebrow="Найпопулярніше" title="Хіти продажів" />
            <Link to="/catalog?filter=bestseller" className="btn-ghost hidden sm:flex">
              Дивитись всі <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex flex-col gap-5">
            {bestsellers.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} view="list" />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════ */}
      <section className="section-sm" style={{ background: 'var(--b2)', overflow: 'hidden', position: 'relative' }} aria-label="Відгуки клієнтів">
        <div className="absolute inset-0 orn-bg-cool" style={{ opacity: 0.3, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="page-wrap mb-10">
            <SectionTitle eyebrow="Відгуки" title="Що кажуть клієнти" align="center" />
          </div>
          <ReviewsSlider />
        </div>
      </section>

      {/* ══════════════════════════════════
          BLOG PREVIEW
      ══════════════════════════════════ */}
      <section className="section" aria-labelledby="blog-heading">
        <div className="page-wrap">
          <div className="flex justify-between items-end mb-14">
            <SectionTitle eyebrow="Журнал Broiderie" title="Читайте про" titleItalic="вишивку" />
            <Link to="/blog" className="btn-ghost hidden sm:flex">
              Всі статті <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
            {blogPosts[0] && (
              <Link to={`/blog/${blogPosts[0].slug}`} className="group block" aria-label={blogPosts[0].title}>
                <div className="overflow-hidden mb-5">
                  <LazyImage
                    src={blogPosts[0].image}
                    alt={blogPosts[0].title}
                    aspectRatio="aspect-[16/9]"
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                    sizes="(min-width:1024px) 60vw, 100vw"
                  />
                </div>
                <span className="label-xs mb-2 block">{blogPosts[0].category}</span>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(22px,3vw,34px)', fontWeight: 300, color: 'var(--t0)', lineHeight: 1.2, marginBottom: 10 }}
                  className="group-hover:text-[var(--gold-d)] transition-colors">
                  {blogPosts[0].title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--t1)', lineHeight: 1.7, marginBottom: 8 }}>{blogPosts[0].excerpt}</p>
                <span style={{ fontSize: 11, color: 'var(--t1)' }}>{blogPosts[0].read_time} читання</span>
              </Link>
            )}
            <div className="flex flex-col gap-6">
              {blogPosts.slice(1, 4).map(post => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group flex gap-4">
                  <div className="flex-shrink-0 w-20">
                    <LazyImage src={post.image} alt={post.title} aspectRatio="aspect-square" className="w-20" sizes="80px" />
                  </div>
                  <div className="flex-1">
                    <span className="label-xs mb-1 block">{post.category}</span>
                    <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 16, fontWeight: 300, color: 'var(--t0)', lineHeight: 1.3, marginBottom: 4 }}
                      className="group-hover:text-[var(--gold-d)] transition-colors">
                      {post.title}
                    </h4>
                    <span style={{ fontSize: 11, color: 'var(--t1)' }}>{post.read_time} читання</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          CTA
      ══════════════════════════════════ */}
      <section style={{ background: 'var(--b1)', borderTop: '1px solid var(--bd)', position: 'relative', overflow: 'hidden' }}>
        <div className="absolute inset-0 orn-bg-cool" style={{ opacity: 0.28, pointerEvents: 'none' }} />
        <div className="page-wrap section relative z-[1]">
          <div className="w-full max-w-3xl lg:pl-[19px] xl:pl-[51px]">
            <span className="eyebrow">Індивідуальне замовлення</span>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(34px,4.5vw,62px)', fontWeight: 300, color: 'var(--t0)', lineHeight: 1.08, marginBottom: 18 }}>
              Замов вишиванку<br /><em style={{ color: 'var(--gold-d)' }}>своєї мрії</em>
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--t1)', marginBottom: 32 }}>
              Ваш орнамент, ваші кольори, ваш розмір. Від ескізу до готового виробу — під нашим супроводом.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/contact" className="btn-dark">
                Написати майстрині <ArrowRight size={16} />
              </Link>
              <Link to="/story" className="btn-outline">
                Як це відбувається
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
    )
  }
