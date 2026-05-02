// Catalog.tsx
import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { SlidersHorizontal, LayoutGrid, List, X, ChevronDown, Loader } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { SectionTitle, Breadcrumb } from '@/components/ui'
import { categories } from '@/data'
import { useProducts } from '@/hooks/useProducts'
import { useSEO } from '@/hooks/useSEO'

const PAGE_SIZE = 8

function CategoryPillIcon({ id, active }: { id: string; active: boolean }) {
  const color = active ? '#1f1a14' : 'var(--gold-d)'
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (id === 'all') {
    return (
      <svg {...common}>
        <path d="m12 4 1.8 4.2L18 10l-4.2 1.8L12 16l-1.8-4.2L6 10l4.2-1.8Z" />
      </svg>
    )
  }

  if (id === 'vyshyvanky') {
    return (
      <svg {...common}>
        <path d="M8 5.5h8l1 3.3-2.2 1.6v8.1H9.2v-8.1L7 8.8Z" />
        <path d="M12 9.2v8.9" />
        <path d="M10.2 11.2h3.6" />
      </svg>
    )
  }

  if (id === 'sukni') {
    return (
      <svg {...common}>
        <path d="M10.4 5.4h3.2l1.4 2.4-1.8 3.6 3.8 6.9H7l3.8-6.9L9 7.8Z" />
        <path d="M12 5.4V3.9" />
      </svg>
    )
  }

  if (id === 'rushnyky') {
    return (
      <svg {...common}>
        <rect x="7.8" y="4.6" width="8.4" height="14.8" rx="1.2" />
        <path d="M10.2 8.2h3.6" />
        <path d="M10.2 11.2h3.6" />
        <path d="M10.2 14.2h3.6" />
      </svg>
    )
  }

  if (id === 'dim') {
    return (
      <svg {...common}>
        <path d="m4.8 10.4 7.2-5.4 7.2 5.4" />
        <path d="M6.8 9.7v9h10.4v-9" />
        <path d="M10.2 18.7v-4.1h3.6v4.1" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="9.2" r="2.4" />
      <path d="M7.8 18.2c.9-2.3 2.4-3.5 4.2-3.5 1.8 0 3.3 1.2 4.2 3.5" />
    </svg>
  )
}

export default function Catalog() {
  const [sp, setSp] = useSearchParams()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const loaderRef = useRef<HTMLDivElement>(null)

  useSEO({
    title: 'Каталог вишитих виробів',
    description: 'Повний каталог вишиванок, рушників, суконь та аксесуарів ручної роботи. Фільтр за категорією, ціною, технікою. Доставка по Україні.',
    keywords: 'каталог вишиванок, купити вишиванку, вишита сукня, рушник весільний ціна',
    url: '/catalog',
  })

  const cat    = sp.get('cat') || 'all'
  const q      = sp.get('q')  || ''
  const sort   = sp.get('sort') || 'default'
  const filter = sp.get('filter') || ''
  const maxPr  = Number(sp.get('maxPrice')) || 10000

  const setP = (k: string, v: string) => {
    const p = new URLSearchParams(sp)
    !v || v === 'all' || v === 'default' ? p.delete(k) : p.set(k, v)
    setSp(p)
  }

  // ── Data from Supabase (falls back to mock if not connected) ──
  const { products: allFetched, loading: dataLoading } = useProducts({
    category: cat,
    search: q || undefined,
    sort: sort !== 'default' ? sort : undefined,
    filter: filter || undefined,
    maxPrice: maxPr < 10000 ? maxPr : undefined,
  })

  const filtered = allFetched

  const sortOpts = [
    { id: 'default',    label: 'За замовчуванням' },
    { id: 'price-asc',  label: 'Ціна: від меншої' },
    { id: 'price-desc', label: 'Ціна: від більшої' },
    { id: 'rating',     label: 'За рейтингом' },
    { id: 'newest',     label: 'Новинки' },
  ]

  // Reset visible count when filters change
  useEffect(() => { setVisibleCount(PAGE_SIZE) }, [cat, q, sort, filter, maxPr])

  // IntersectionObserver — loads next batch when sentinel enters viewport
  useEffect(() => {
    const el = loaderRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && visibleCount < filtered.length) {
          setVisibleCount(v => Math.min(v + PAGE_SIZE, filtered.length))
        }
      },
      { rootMargin: '400px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visibleCount, filtered.length])

  const visibleProducts = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  return (
    <div>
      {/* Header */}
      <div className="section-sm" style={{ background: 'var(--b1)', borderBottom: '1px solid var(--bd)' }}>
        <div className="page-wrap">
          <Breadcrumb items={[{ label: 'Головна', to: '/' }, { label: 'Каталог' }]} />
          <div className="flex items-end justify-between mt-6 flex-wrap gap-4">
            <div>
              <SectionTitle eyebrow="Колекція Broiderie" title={cat === 'all' ? 'Усі вироби' : categories.find(c => c.id === cat)?.label_uk || 'Каталог'} />
            </div>
            <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 4 }}>{filtered.length} виробів</p>
          </div>
        </div>
      </div>

      <div className="page-wrap py-10 pb-24">
        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-8">
          {categories.map(c => (
            <button key={c.id} onClick={() => setP('cat', c.id)}
              className="transition-all"
              style={{
                padding: '8px 18px',
                border: cat === c.id ? '1px solid #c9a96e' : '1px solid var(--bd)',
                background: cat === c.id ? '#f0e9dc' : 'none',
                color: cat === c.id ? '#1f1a14' : 'var(--t2)',
                fontWeight: 400,
                boxShadow: cat === c.id ? '0 1px 0 rgba(255,255,255,0.45) inset, 0 0 0 1px rgba(201,169,110,0.25) inset' : 'none',
                fontSize: 12,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}>
              <CategoryPillIcon id={c.id} active={cat === c.id} />
              {c.label_uk}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
          <div className="flex gap-3 items-center flex-wrap">
            <button onClick={() => setFiltersOpen(o => !o)}
              className="flex items-center gap-2 transition-all"
              style={{
                padding: '9px 18px',
                border: filtersOpen ? '1px solid var(--gold)' : '1px solid var(--bd)',
                background: filtersOpen ? 'rgba(201,169,110,0.14)' : 'none',
                color: filtersOpen ? 'var(--gold-l)' : 'var(--t0)',
                fontSize: 11,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              }}>
              <SlidersHorizontal size={14} /> Фільтри
            </button>
            {q && (
              <div className="flex items-center gap-2 px-3 py-2" style={{ border: '1px solid var(--bd)', fontSize: 12 }}>
                «{q}»
                <button onClick={() => setP('q', '')} style={{ background: 'none', border: 'none', color: 'var(--t2)', display: 'flex' }}><X size={12} /></button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex" style={{ border: '1px solid var(--bd)' }}>
              <button onClick={() => setView('grid')} className="flex items-center justify-center w-9 h-9 transition-all"
                style={{
                  background: view === 'grid' ? 'rgba(201,169,110,0.14)' : 'none',
                  color: view === 'grid' ? 'var(--gold-l)' : 'var(--t2)',
                  border: 'none',
                }}>
                <LayoutGrid size={15} />
              </button>
              <button onClick={() => setView('list')} className="flex items-center justify-center w-9 h-9 transition-all"
                style={{
                  background: view === 'list' ? 'rgba(201,169,110,0.14)' : 'none',
                  color: view === 'list' ? 'var(--gold-l)' : 'var(--t2)',
                  border: 'none',
                  borderLeft: '1px solid var(--bd)',
                }}>
                <List size={15} />
              </button>
            </div>
            {/* Sort */}
            <div className="relative">
              <button onClick={() => setSortOpen(o => !o)}
                className="flex items-center gap-2"
                style={{ padding: '9px 16px', border: '1px solid var(--bd)', background: 'none', fontSize: 11, letterSpacing: 1, color: 'var(--t0)', textTransform: 'uppercase' }}>
                {sortOpts.find(s => s.id === sort)?.label} <ChevronDown size={13} />
              </button>
              {sortOpen && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 top-full mt-1 z-50 w-52"
                  style={{ background: 'var(--b0)', border: '1px solid var(--bd)', boxShadow: 'var(--sh)' }}>
                  {sortOpts.map(s => (
                    <button key={s.id} onClick={() => { setP('sort', s.id); setSortOpen(false) }}
                      className="block w-full px-5 py-3 text-left text-[13px] transition-all"
                      style={{ background: 'none', border: 'none', color: sort === s.id ? 'var(--gold)' : 'var(--t1)' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--b1)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                      {s.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Filters panel */}
        {filtersOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-8 p-6 mb-8 overflow-hidden"
            style={{ background: 'var(--b1)', border: '1px solid var(--bd)' }}>
            <div>
              <h4 className="label-xs mb-4">Макс. ціна: {maxPr.toLocaleString()} ₴</h4>
              <input type="range" min={500} max={10000} step={200} value={maxPr}
                onChange={e => setP('maxPrice', e.target.value)}
                className="w-full" style={{ accentColor: 'var(--gold)' }} />
              <div className="flex justify-between mt-2" style={{ fontSize: 11, color: 'var(--t2)' }}>
                <span>500 ₴</span><span>10 000 ₴</span>
              </div>
            </div>
            <div>
              <h4 className="label-xs mb-4">Наявність</h4>
              <label className="flex items-center gap-3" style={{ fontSize: 13, color: 'var(--t1)', cursor: 'none' }}>
                <input type="checkbox" style={{ accentColor: 'var(--gold)' }} /> В наявності
              </label>
            </div>
            <div>
              <h4 className="label-xs mb-4">Колекція</h4>
              {[['new', 'Новинки'], ['bestseller', 'Хіти'], ['limited', 'Лімітед']].map(([v, l]) => (
                <label key={v} className="flex items-center gap-3 mb-2" style={{ fontSize: 13, color: 'var(--t1)', cursor: 'none' }}>
                  <input type="checkbox" checked={filter === v} onChange={() => setP('filter', filter === v ? '' : v)} style={{ accentColor: 'var(--gold)' }} /> {l}
                </label>
              ))}
            </div>
            <div>
              <h4 className="label-xs mb-4">Матеріал</h4>
              {['Льон', 'Бавовна', 'Шовк', 'Вовна'].map(m => (
                <label key={m} className="flex items-center gap-3 mb-2" style={{ fontSize: 13, color: 'var(--t1)', cursor: 'none' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--gold)' }} /> {m}
                </label>
              ))}
            </div>
          </motion.div>
        )}

        {/* Products — infinite scroll */}
        {dataLoading ? (
          /* Skeleton grid while loading */
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <div className="img-skeleton aspect-[3/4] w-full" />
                <div style={{ paddingTop: 14 }}>
                  <div className="img-skeleton" style={{ height: 10, width: '40%', marginBottom: 8, borderRadius: 4 }} />
                  <div className="img-skeleton" style={{ height: 16, width: '80%', marginBottom: 6, borderRadius: 4 }} />
                  <div className="img-skeleton" style={{ height: 18, width: '55%', borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-28 text-center">
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 40, fontWeight: 300, color: 'var(--t0)', marginBottom: 12 }}>Нічого не знайдено 🌿</p>
            <p style={{ fontSize: 14, color: 'var(--t2)' }}>Спробуйте змінити фільтри або пошуковий запит</p>
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {visibleProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i % PAGE_SIZE} />)}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {visibleProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i % PAGE_SIZE} view="list" />)}
          </div>
        )}

        {/* Infinite scroll sentinel + loader */}
        <div ref={loaderRef} style={{ height: 1, marginTop: 40 }} />
        {hasMore && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0', gap: 10, alignItems: 'center' }}>
            <Loader size={18} style={{ color: 'var(--gold)', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: 12, letterSpacing: 2, color: 'var(--t2)', textTransform: 'uppercase' }}>
              Завантаження...
            </span>
          </div>
        )}
        {!hasMore && filtered.length > PAGE_SIZE && (
          <p style={{ textAlign: 'center', fontSize: 12, letterSpacing: 2, color: 'var(--t2)', padding: '32px 0', textTransform: 'uppercase' }}>
            ✦ Всі {filtered.length} виробів завантажено ✦
          </p>
        )}
      </div>
    </div>
  )
}
