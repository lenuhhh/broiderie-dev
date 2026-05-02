// Blog.tsx
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { usePosts } from '@/hooks/useProducts'
import LazyImage from '@/components/ui/LazyImage'
import { SectionTitle, Breadcrumb } from '@/components/ui'
import { useSEO } from '@/hooks/useSEO'

export default function Blog() {
  const { posts: blogPosts, loading } = usePosts()
  const [activeCategory, setActiveCategory] = useState('all')

  const categories = useMemo(() => {
    const base = ['all', 'Головне', 'Новини']
    const dynamic = Array.from(new Set(blogPosts.map(post => post.category).filter(Boolean)))
    return [...base, ...dynamic.filter(category => !base.includes(category))]
  }, [blogPosts])

  const featuredPosts = useMemo(() => {
    if (activeCategory === 'all') return blogPosts
    if (activeCategory === 'Головне') return blogPosts.slice(0, 6)
    if (activeCategory === 'Новини') return [...blogPosts].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    return blogPosts.filter(post => post.category === activeCategory)
  }, [activeCategory, blogPosts])

  useSEO({
    title: 'Журнал — Про вишивку, культуру та традиції',
    description: 'Читайте про українську вишивку: її Історія, символи, техніки та сучасне мистецтво. Поради з догляду за виробами від наших майстринь.',
    keywords: 'блог про вишивку, українські традиції, символи вишивки, догляд за вишиванкою',
    url: '/blog',
  })
  return (
    <div>
      <div className="section-sm" style={{ background: 'var(--b1)', borderBottom: '1px solid var(--bd)' }}>
        <div className="page-wrap">
          <Breadcrumb items={[{ label: 'Головна', to: '/' }, { label: 'Журнал' }]} />
          <SectionTitle eyebrow="Журнал Broiderie" title="Про вишивку," titleItalic="культуру і людей" className="mt-6" />
        </div>
      </div>
      <div className="page-wrap section">
        {loading && <p style={{ color: 'var(--t2)', fontSize: 13, marginBottom: 20 }}>Завантаження публікацій...</p>}
        <div className="flex gap-3 flex-wrap" style={{ marginBottom: 32 }}>
          {categories.map((category) => {
            const isActive = activeCategory === category
            const label = category === 'all' ? 'Усе' : category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                style={{
                  padding: '9px 16px',
                  border: '1px solid var(--bd)',
                  background: isActive ? 'var(--t0)' : 'transparent',
                  color: isActive ? 'var(--t-inv)' : 'var(--t1)',
                  fontSize: 12,
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  transition: 'all .2s ease',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {featuredPosts.map((post, i) => (
            <motion.div key={post.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/blog/${post.slug}`} className="group block">
                <div className="overflow-hidden mb-5">
                  <LazyImage src={post.image} alt={post.title} aspectRatio="aspect-[16/10]"
                    className="transition-transform duration-700 group-hover:scale-[1.05]" />
                </div>
                <span style={{ fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold)', display: 'block', marginBottom: 8 }}>{post.category}</span>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(20px,2.5vw,28px)', fontWeight: 300, color: 'var(--t0)', lineHeight: 1.2, marginBottom: 10 }}
                  className="group-hover:text-[var(--gold-d)] transition-colors">{post.title}</h2>
                {post.subtitle && <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 10 }}>{post.subtitle}</p>}
                <p style={{ fontSize: 13, color: 'var(--t1)', lineHeight: 1.7, marginBottom: 12 }}>{post.excerpt}</p>
                <div className="flex items-center gap-3" style={{ fontSize: 11, color: 'var(--t2)' }}>
                  <span>{post.author}</span>
                  <span style={{ color: 'var(--bd)' }}>·</span>
                  <span>{post.read_time} читання</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        {!loading && featuredPosts.length === 0 && (
          <p style={{ color: 'var(--t2)', fontSize: 14, marginTop: 18 }}>У цій рубриці ще немає публікацій.</p>
        )}
      </div>
    </div>
  )
}
