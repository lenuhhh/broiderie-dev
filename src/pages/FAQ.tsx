// FAQ.tsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Search, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSEO } from '@/hooks/useSEO'

const faqData = [
  {
    category: 'Замовлення',
    items: [
      { q: 'Як зробити замовлення?', a: 'Оберіть виріб у каталозі, додайте до кошика, вкажіть дані доставки та оберіть спосіб оплати. Ми підтвердимо замовлення протягом 2 годин.' },
      { q: 'Чи можна скасувати замовлення?', a: 'Так, протягом 24 годин після підтвердження. Якщо вишивку вже розпочато — скасування неможливе. Зв\'яжіться з нами якнайшвидше.' },
      { q: 'Як відстежити статус замовлення?', a: 'У особистому кабінеті в розділі "Замовлення" або через push-сповіщення, якщо увімкнені. Також надсилаємо email при зміні статусу.' },
      { q: 'Чи є знижки при оптовому замовленні?', a: 'Так! Від 3 виробів — 5%, від 5 — 10%, від 10 — 15%. Напишіть нам для індивідуальних умов.' },
    ],
  },
  {
    category: 'Доставка',
    items: [
      { q: 'Скільки коштує доставка?', a: 'Нова Пошта: 80₴ (кур\'єр) або безкоштовно від 2000₴. Укрпошта: 50₴. Міжнародна доставка: від 300₴ залежно від країни.' },
      { q: 'Як довго доставляється замовлення?', a: 'Готові вироби: 1-3 дні по Україні. Індивідуальне пошиття: 2-6 тижнів плюс доставка. Міжнародно: 7-21 день.' },
      { q: 'Чи доставляєте за кордон?', a: 'Так, у 50+ країн! Доставляємо через Нову Пошту International, DHL та Укрпошту. Митні збори оплачує покупець.' },
      { q: 'Що якщо товар пошкоджений при доставці?', a: 'Зробіть фото при отриманні і напишіть нам протягом 24 годин. Замінимо або повернемо кошти повністю.' },
    ],
  },
  {
    category: 'Вироби та догляд',
    items: [
      { q: 'Чи справжня ручна вишивка?', a: 'Абсолютно! Кожен виріб вишивається вручну нашими майстринями. Можемо надати відео процесу виготовлення вашого замовлення.' },
      { q: 'Як прати вишиванку?', a: 'Ручне прання при 30°C з м\'яким засобом. Не відбілювати, не крутити. Прасувати з виворітного боку через вологу тканину при середній температурі.' },
      { q: 'Чи є гарантія на вишивку?', a: 'Так! 12 місяців на якість вишивки. Якщо нитки пошкодяться за умови правильного догляду — відремонтуємо безкоштовно.' },
      { q: 'Чи можна замовити нестандартний розмір?', a: 'Так, приймаємо замовлення під ваші мірки. Вишляємо детальну інструкцію з вимірювань або приходьте до атьє у Полтаві.' },
    ],
  },
  {
    category: 'Оплата та повернення',
    items: [
      { q: 'Які способи оплати?', a: 'Visa/Mastercard, Apple Pay, Google Pay, LiqPay, Monobank, PayPal (для міжнародних замовлень), накладений платіж (Україна).' },
      { q: 'Чи можна повернути товар?', a: 'Так, протягом 14 днів при збереженні вигляду та упаковки. Індивідуальні вироби поверненню не підлягають. Доставку назад оплачує покупець.' },
      { q: 'Коли повертають кошти?', a: 'Протягом 3-5 робочих днів після отримання повернення та перевірки товару.' },
      { q: 'Чи є програма обміну?', a: 'Так! Якщо розмір не підійшов — обміняємо на правильний безкоштовно (один раз, не рахуючи доставку).' },
    ],
  },
  {
    category: 'Індивідуальні замовлення',
    items: [
      { q: 'Скільки коштує індивідуальне пошиття?', a: 'Залежить від складності орнаменту та виробу. Мінімальна вартість від 3000₴. Напишіть нам для точного розрахунку.' },
      { q: 'Чи можу вибрати власний орнамент?', a: 'Так! Можете надати ескіз, фото традиційного орнаменту або описати ідею. Наш художник підготує адаптацію.' },
      { q: 'Скільки часу займає індивідуальне замовлення?', a: 'Від 3 до 8 тижнів залежно від складності. Проста вишивка — 3 тижні. Складна авторська сукня — 8+ тижнів.' },
      { q: 'Чи є передоплата?', a: 'Так, 50% передоплата при оформленні. Решта — при готовності виробу або накладеним платежем.' },
    ],
  },
]

export default function FAQ() {
  const [search, setSearch] = useState('')
  const [openItem, setOpenItem] = useState<string | null>(null)

  useSEO({
    title: 'Часті питання — FAQ',
    description: 'Відповіді на найпоширеніші питання про замовлення, доставку, догляд за вишиванками та оплату. Broiderie — вишивка ручної роботи.',
    keywords: 'Broiderie FAQ, питання вишиванка, доставка вишивка, повернення вишиванки',
    url: '/faq',
  })

  const filtered = faqData.map(cat => ({
    ...cat,
    items: search
      ? cat.items.filter(i =>
          i.q.toLowerCase().includes(search.toLowerCase()) ||
          i.a.toLowerCase().includes(search.toLowerCase())
        )
      : cat.items,
  })).filter(cat => cat.items.length > 0)

  return (
    <div style={{ background: 'var(--b0)' }}>
      {/* Header */}
      <div className="dark-section" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="absolute inset-0 orn-bg" style={{ opacity: 0.06 }} />
        <div className="page-wrap py-20 relative z-[1]">
          <div className="flex items-center gap-3 mb-5">
            <span style={{ width: 28, height: 1, background: 'var(--gold)', display: 'block' }} />
            <span style={{ fontSize: 10, letterSpacing: 5, textTransform: 'uppercase', color: 'var(--gold)' }}>FAQ</span>
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(44px,7vw,80px)', fontWeight: 300, color: 'rgba(245,240,232,0.93)', marginBottom: 16 }}>
            Часті<br /><em style={{ color: 'var(--gold-l)', fontStyle: 'italic' }}>питання</em>
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(245,240,232,0.5)', maxWidth: 480, lineHeight: 1.7, marginBottom: 32 }}>
            Не знайшли відповідь?{' '}
            <Link to="/contact" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>Напишіть нам</Link> — відповімо протягом доби.
          </p>

          {/* Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', border: '1px solid rgba(201,169,110,0.25)', background: 'rgba(245,240,232,0.05)', maxWidth: 480 }}>
            <Search size={16} style={{ color: 'var(--gold)', flexShrink: 0 }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Пошук питань..."
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: 14, color: 'rgba(245,240,232,0.8)', fontFamily: 'Jost, sans-serif' }}
            />
          </div>
        </div>
      </div>

      {/* FAQ Content */}
      <div className="page-wrap section">
        <div className="grid lg:grid-cols-[280px_1fr] gap-16 items-start">
          {/* Category nav */}
          <div className="hidden lg:block sticky top-24">
            <p style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 16 }}>Розділи</p>
            {faqData.map(cat => (
              <a
                key={cat.category}
                href={`#${cat.category}`}
                style={{ display: 'block', padding: '10px 0', fontSize: 14, color: 'var(--t2)', borderBottom: '1px solid var(--bd)', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--gold)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--t2)'}
              >
                {cat.category}
                <span style={{ float: 'right', fontSize: 11, color: 'var(--t2)' }}>{cat.items.length}</span>
              </a>
            ))}
            <Link to="/contact" className="btn-dark btn-sm" style={{ marginTop: 24, display: 'flex', justifyContent: 'center', gap: 8 }}>
              <MessageCircle size={14} /> Задати питання
            </Link>
          </div>

          {/* Questions */}
          <div>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, color: 'var(--t0)', marginBottom: 8 }}>Нічого не знайдено</p>
                <p style={{ fontSize: 14, color: 'var(--t2)' }}>Спробуйте інший запит або{' '}
                  <Link to="/contact" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>напишіть нам</Link>
                </p>
              </div>
            ) : (
              filtered.map(cat => (
                <section key={cat.category} id={cat.category} style={{ marginBottom: 48 }}>
                  <div className="flex items-center gap-3 mb-5">
                    <span style={{ width: 20, height: 1, background: 'var(--gold)', display: 'block' }} />
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 300, color: 'var(--t0)' }}>
                      {cat.category}
                    </h2>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {cat.items.map((item, i) => {
                      const key = `${cat.category}-${i}`
                      const isOpen = openItem === key
                      return (
                        <div key={key} style={{ borderBottom: '1px solid var(--bd)' }}>
                          <button
                            onClick={() => setOpenItem(isOpen ? null : key)}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '18px 0',
                              background: 'none',
                              border: 'none',
                              textAlign: 'left',
                              cursor: 'none',
                            }}
                          >
                            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(16px,2vw,20px)', fontWeight: 300, color: 'var(--t0)', paddingRight: 20, lineHeight: 1.3 }}>
                              {item.q}
                            </span>
                            <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.22 }} style={{ flexShrink: 0 }}>
                              <ChevronDown size={18} style={{ color: 'var(--gold)' }} />
                            </motion.span>
                          </button>
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <p style={{ fontSize: 14, color: 'var(--t1)', lineHeight: 1.85, paddingBottom: 20 }}>
                                  {item.a}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Still need help */}
      <div className="dark-section" style={{ padding: '64px 0' }}>
        <div className="page-wrap text-center">
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(32px,4vw,48px)', fontWeight: 300, color: 'rgba(245,240,232,0.93)', marginBottom: 16 }}>
            Залишились питання?
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
            Наші майстрині відповідають протягом 24 годин
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" className="btn-gold">Написати нам</Link>
            <a href="https://t.me/broiderie_ua" target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ borderColor: 'rgba(201,169,110,0.35)', color: 'rgba(245,240,232,0.7)' }}>
              Telegram
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
