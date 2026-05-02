// Story.tsx
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import LazyImage from '@/components/ui/LazyImage'
import { SectionTitle } from '@/components/ui'
import { useSEO } from '@/hooks/useSEO'

export default function Story() {
  useSEO({
    title: 'Наша Історія — Broiderie з 2018',
    description: 'Як майстриня Ганна Петрівна заснувала Broiderie у 2018, збираючи традиції найстарших майстринь Полтавщини. Наш шлях від першої вишиванки до міжнародного бренду.',
    keywords: 'Broiderie Історія, майстерня вишивки Полтава, Ганна Петрівна вишивка',
    url: '/story',
  })
  return (
    <div>
      <section className="dark-section" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="absolute inset-0 orn-bg opacity-[0.07]" />
        {/* Subtle gold gradient at bottom for depth */}
        <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(201,169,110,0.08), transparent)' }} />
        <div className="page-wrap py-24 relative z-[1]">
          <div className="flex items-center gap-3 mb-6">
            <span style={{ width: 28, height: 1, background: 'var(--gold)', display: 'block' }} />
            <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: 'var(--gold)' }}>Наша Історія</span>
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(52px,8vw,108px)', fontWeight: 300, color: 'rgba(245,240,232,0.93)', lineHeight: 1 }}>
            Вишиваємо<br /><em style={{ color: 'var(--gold-l)', fontStyle: 'italic' }}>з 2018</em>
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: 'rgba(245,240,232,0.45)', maxWidth: 480, marginTop: 24 }}>
            Від бабусиної скрині до колекцій у 23 країнах — це наша правдива Історія.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <SectionTitle eyebrow="Як це почалось" title="Від бабусиної скрині" subtitle="У 2018 році Ганна Петрівна відкрила скриню своєї бабусі і знайшла там вишиванки, яким понад 80 років. Саме тоді вона зрозуміла: ця традиція не може зникнути." className="mb-8" />
            <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--t1)', marginBottom: 24 }}>
              Ганна почала вчитись у найстарших майстринь Полтавщини — жінок, яким за 70-80 років, які пам'ятають вишивку ще радянських часів і старіших. Кожна з них знала щось унікальне, що не було записано ніде.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--t1)', marginBottom: 32 }}>
              Сьогодні Broiderie — це команда 12 майстринь з різних регіонів України. Кожна приносить свою регіональну традицію, свій почерк, своє розуміння орнаменту.
            </p>
            <Link to="/contact" className="btn-dark">Написати Ганні</Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <LazyImage src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=500&h=600&fit=crop" alt="" aspectRatio="aspect-[4/5]" className="sm:mt-8" />
            <LazyImage src="https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&h=600&fit=crop" alt="" aspectRatio="aspect-[4/5]" />
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--b1)' }}>
        <div className="page-wrap">
          <SectionTitle eyebrow="Хронологія" title="Наш шлях" align="center" className="mb-16" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { year: '2018', title: 'Перша вишиванка', text: 'Ганна продала першу вишиванку через Instagram за 800 ₴. Покупець приїхав з Харкова спеціально.' },
              { year: '2019', title: 'Перша команда', text: 'До проекту приєднались ще 4 майстрині. З\'явились перші весільні рушники.' },
              { year: '2020', title: 'Запуск broiderie.ua', text: 'Перший сайт. 200 замовлень за рік. Перша доставка за кордон — до Канади.' },
              { year: '2022', title: 'Всупереч всьому', text: 'Під час повномасштабної війни ми продовжили працювати. Вишивка стала символом незламності.' },
              { year: '2023', title: 'Kyiv Art Week', text: 'Участь у виставці сучасного мистецтва. Наші вироби у зборах Національного музею.' },
              { year: '2025', title: 'Broiderie сьогодні', text: '12 майстринь, 500+ виробів, клієнти в 23 країнах. І ми тільки починаємо.' },
            ].map(m => (
              <motion.div key={m.year}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                style={{ border: '1px solid var(--bd)', padding: 28, background: 'var(--b0)' }}>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 52, fontWeight: 300, color: 'var(--bd)', display: 'block', lineHeight: 1, marginBottom: 12 }}>{m.year}</span>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 300, color: 'var(--t0)', marginBottom: 10 }}>{m.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.7 }}>{m.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
