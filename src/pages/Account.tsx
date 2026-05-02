import { useEffect, useState } from 'react'
import { useParams, Navigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, ShoppingBag, Heart, MapPin, Settings, Gift, Shield,
  LogOut, Camera, ChevronRight, Star, Package, Truck,
  CheckCircle, Clock, XCircle, Upload, Phone, Mail, Calendar, Bell, MessageCircle, Bot
} from 'lucide-react'
import { useAuth, useWishlist } from '@/store'
import { getOrders, signOut, getConversations, getConversationMessages, createConversation, addMessage } from '@/lib/supabase'
import { products as allProducts } from '@/data'
import LazyImage from '@/components/ui/LazyImage'
import { Breadcrumb, StarRating } from '@/components/ui'
import { PushSettings, PushPermissionPrompt } from '@/components/ui/PWA'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

type Tab = 'overview' | 'orders' | 'wishlist' | 'addresses' | 'chat' | 'settings' | 'loyalty'

const tabs: { id: Tab; icon: typeof User; label: string }[] = [
  { id: 'overview',   icon: User,       label: 'Огляд'           },
  { id: 'orders',     icon: ShoppingBag, label: 'Замовлення'      },
  { id: 'wishlist',   icon: Heart,       label: 'Список бажань'   },
  { id: 'addresses',  icon: MapPin,      label: 'Адреси'          },
  { id: 'chat',       icon: MessageCircle, label: 'Чат з менеджером' },
  { id: 'loyalty',    icon: Gift,        label: 'Бонуси'          },
  { id: 'settings',   icon: Settings,    label: 'Налаштування'    },
]

type AccountChatMessage = {
  id: number | string
  sender_type: string
  sender_name?: string
  content: string
  created_at: string
}

const quickAiPrompts = [
  'Коли відправляєте замовлення після оплати?',
  'Які варіанти доставки і скільки це коштує?',
  'Скільки днів триває доставка по Україні?',
  'Чи можна оплатити при отриманні?',
  'Як обміняти або повернути товар?',
]

const buildAiDraftAnswer = (question: string) => {
  const q = question.toLowerCase()

  if (q.includes('коли') && (q.includes('відправ') || q.includes('замовлення'))) {
    return 'Зазвичай ми відправляємо замовлення протягом 24 годин у робочі дні. Якщо товар потребує додаткової підготовки, менеджер уточнить точний термін у чаті.'
  }

  if (q.includes('достав') || q.includes('нова пошта') || q.includes('укрпошта')) {
    return 'Доступна доставка Новою Поштою та Укрпоштою. Вартість залежить від служби, ваги та міста отримувача. Точний розрахунок менеджер надсилає перед підтвердженням замовлення.'
  }

  if (q.includes('скільки') && (q.includes('днів') || q.includes('термін'))) {
    return 'Середній термін доставки по Україні: 1-3 дні після відправлення. У пікові періоди або для віддалених населених пунктів термін може бути довший.'
  }

  if (q.includes('оплат') || q.includes('післяплата') || q.includes('при отриманні')) {
    return 'Оплата доступна онлайн (карткою) та, для частини відправлень, післяплатою при отриманні. Менеджер підкаже, який варіант доступний саме для вашого замовлення.'
  }

  if (q.includes('повернен') || q.includes('обмін')) {
    return 'Обмін/повернення можливі згідно з умовами магазину. Напишіть номер замовлення в чат, і менеджер підготує інструкцію по кроках.'
  }

  return 'Я можу дати попередню відповідь, а менеджер уточнить деталі для вашого замовлення. Оберіть питання із заготовок або напишіть вручну.'
}

const mockOrders = [
  { id: 'BR-2401', date: '12 Березня 2025', status: 'delivered' as const, total: 3800, items: [{ name: 'Вишиванка Полтавська Преміум', price: 3800, qty: 1, image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=250&fit=crop' }], tracking: 'UA12345678', delivery: 'Нова Пошта' },
  { id: 'BR-2389', date: '5 Березня 2025',  status: 'shipped'   as const, total: 6200, items: [{ name: 'Сукня Вишита "Осінній настрій"', price: 6200, qty: 1, image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=250&fit=crop' }], tracking: 'UA98765432', delivery: 'Укрпошта' },
  { id: 'BR-2341', date: '18 Лютого 2025', status: 'delivered' as const, total: 4300, items: [{ name: 'Рушник Весільний "Золота нитка"', price: 2200, qty: 1, image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4571?w=200&h=250&fit=crop' }, { name: 'Хустина Шифонова "Маки"', price: 1600, qty: 1, image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=200&h=250&fit=crop' }], tracking: 'UA11223344', delivery: 'Нова Пошта' },
  { id: 'BR-2298', date: '3 Лютого 2025',  status: 'cancelled' as const, total: 3200, items: [{ name: 'Сорочка Чоловіча "Гетьман"', price: 3200, qty: 1, image: 'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=200&h=250&fit=crop' }], tracking: '', delivery: '' },
]

type AccountOrder = {
  id: string
  date: string
  status: keyof typeof statusMap
  total: number
  items: Array<{ name: string; price: number; qty: number; image: string }>
  tracking: string
  delivery: string
}

const statusMap = {
  pending:   { icon: Clock,         label: 'Очікується',   color: 'var(--gold)',  cls: 'badge-status-warn' },
  confirmed: { icon: CheckCircle,   label: 'Підтверджено', color: 'var(--sage)',  cls: 'badge-status-ok'   },
  shipped:   { icon: Truck,         label: 'В дорозі',     color: 'var(--sky)',   cls: 'badge-status-warn' },
  delivered: { icon: CheckCircle,   label: 'Доставлено',   color: 'var(--sage)',  cls: 'badge-status-ok'   },
  cancelled: { icon: XCircle,       label: 'Скасовано',    color: 'var(--rose)',  cls: 'badge-status-err'  },
}

export default function Account() {
  const { tab: paramTab } = useParams()
  const [activeTab, setActiveTab] = useState<Tab>((paramTab as Tab) || 'overview')
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [orders, setOrders] = useState<AccountOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [chatConversationId, setChatConversationId] = useState<number | null>(null)
  const [chatMessages, setChatMessages] = useState<AccountChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const [chatSending, setChatSending] = useState(false)
  const [chatText, setChatText] = useState('')
  const [aiDraftQuestion, setAiDraftQuestion] = useState('')
  const [aiDraftAnswer, setAiDraftAnswer] = useState('')
  const { user, profile, logout, loading } = useAuth()
  const { ids: wishIds } = useWishlist()
  const { register, handleSubmit } = useForm({ defaultValues: { full_name: profile?.full_name || '', phone: profile?.phone || '', city: profile?.city || '', birthday: profile?.birthday || '' } })

  if (loading) {
    return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t2)' }}>Завантаження профілю...</div>
  }
  if (!user) return <Navigate to="/auth" />

  const wishProducts = allProducts.filter(p => wishIds.has(p.id))

  useEffect(() => {
    let cancelled = false
    if (!user) return

    const loadOrders = async () => {
      setOrdersLoading(true)
      const { data, error } = await getOrders(user.id)
      if (cancelled) return

      if (error || !data) {
        setOrders(mockOrders)
        setOrdersLoading(false)
        return
      }

      const mapped = data.map((o) => {
        const rawItems = Array.isArray(o.items) ? o.items as Array<Record<string, unknown>> : []
        const mappedItems = rawItems.map((it) => ({
          name: (it.name as string) || 'Товар',
          price: Number(it.price) || 0,
          qty: Number(it.qty) || 1,
          image: (it.image as string) || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=250&fit=crop',
        }))

        return {
          id: o.id,
          date: new Date(o.created_at).toLocaleDateString('uk-UA', { day: '2-digit', month: 'long', year: 'numeric' }),
          status: ((o.status as string) in statusMap ? o.status : 'pending') as keyof typeof statusMap,
          total: Number(o.total) || 0,
          items: mappedItems,
          tracking: (o.tracking as string) || '',
          delivery: (o.delivery_method as string) || '',
        } satisfies AccountOrder
      })

      setOrders(mapped.length ? mapped : mockOrders)
      setOrdersLoading(false)
    }

    void loadOrders()
    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    let cancelled = false
    if (!user) return

    const loadChat = async () => {
      setChatLoading(true)

      const { data: convData, error: convError } = await getConversations(user.id)
      if (cancelled) return

      if (convError) {
        setChatLoading(false)
        return
      }

      let currentConversation = (convData as Array<Record<string, unknown>> | null)?.find(c => c.status !== 'closed')

      if (!currentConversation) {
        const { data: created, error: createError } = await createConversation({
          user_id: user.id,
          guest_email: null,
          guest_name: null,
          subject: 'Підтримка з особистого кабінету',
          status: 'open',
          priority: 'normal',
        })

        if (createError || !created) {
          setChatLoading(false)
          return
        }

        currentConversation = created as unknown as Record<string, unknown>
      }

      const conversationId = Number(currentConversation.id)
      setChatConversationId(conversationId)

      const { data: msgData } = await getConversationMessages(conversationId)
      if (cancelled) return

      const mapped = ((msgData as Array<Record<string, unknown>> | null) || []).map((m) => ({
        id: Number(m.id),
        sender_type: String(m.sender_type || 'user'),
        sender_name: typeof m.sender_name === 'string' ? m.sender_name : undefined,
        content: String(m.content || ''),
        created_at: String(m.created_at || new Date().toISOString()),
      }))

      setChatMessages(mapped)
      setChatLoading(false)
    }

    void loadChat()
    return () => { cancelled = true }
  }, [user])

  const refreshChatMessages = async (conversationId: number) => {
    const { data } = await getConversationMessages(conversationId)
    const mapped = ((data as Array<Record<string, unknown>> | null) || []).map((m) => ({
      id: Number(m.id),
      sender_type: String(m.sender_type || 'user'),
      sender_name: typeof m.sender_name === 'string' ? m.sender_name : undefined,
      content: String(m.content || ''),
      created_at: String(m.created_at || new Date().toISOString()),
    }))
    setChatMessages(mapped)
  }

  const handleSendToManager = async () => {
    const text = chatText.trim()
    if (!text || !chatConversationId || !user) return

    setChatSending(true)
    setChatText('')

    const { error } = await addMessage({
      conversation_id: chatConversationId,
      sender_id: user.id,
      sender_type: 'user',
      sender_name: profile?.full_name || 'Клієнт',
      content: text,
    })

    if (error) {
      toast.error('Не вдалося відправити повідомлення')
      setChatSending(false)
      return
    }

    await refreshChatMessages(chatConversationId)
    setChatSending(false)
  }

  const handleAskAi = (question: string) => {
    setAiDraftQuestion(question)
    setAiDraftAnswer(buildAiDraftAnswer(question))
  }

  const totalSpent = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.total, 0)

  const handleSave = async (data: Record<string, string>) => {
    if (!user) return
    const { error } = await import('@/lib/supabase').then(m =>
      m.updateProfile(user.id, {
        full_name: data.full_name,
        phone:     data.phone,
        city:      data.city,
        birthday:  data.birthday || null,
      })
    )
    if (error) {
      toast.error('Помилка збереження', { className: 'hot-toast' })
    } else {
      toast.success('Профіль оновлено!', { className: 'hot-toast' })
    }
  }

  const handleLogout = async () => {
    logout()
    try {
      await signOut()
    } catch {
      // Local logout already applied.
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--b1)', paddingTop: 0, position: 'relative', overflow: 'hidden' }}>
      <div className="absolute inset-0 account-page-grid" style={{ opacity: 0.24, pointerEvents: 'none' }} />
      {/* Page header */}
      <div className="section-sm" style={{ background: 'var(--b0)', borderBottom: '1px solid var(--bd)', position: 'relative', overflow: 'hidden', zIndex: 1 }}>
        <div className="absolute inset-0 orn-bg" style={{ opacity: 0.06 }} />
        <div className="page-wrap" style={{ position: 'relative', zIndex: 1 }}>
          <Breadcrumb items={[{ label: 'Головна', to: '/' }, { label: 'Особистий кабінет' }]} />
          <div className="flex items-center gap-5 mt-6">
            {/* Avatar */}
            <div className="relative group" style={{ cursor: 'none' }}>
              <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center"
                style={{ background: 'var(--gold)', color: 'var(--b-inv)', fontSize: 24, fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}>
                {profile?.avatar_url
                  ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  : (profile?.full_name?.slice(0, 2).toUpperCase() || user.email?.slice(0, 2).toUpperCase())}
              </div>
              <button className="absolute inset-0 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: 'rgba(0,0,0,0.45)', color: 'white', border: 'none' }}>
                <Camera size={16} />
              </button>
            </div>
            <div>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(24px,3vw,36px)', fontWeight: 300, color: 'var(--t0)' }}>
                {profile?.full_name || 'Вітаємо!'}
              </h1>
              <p style={{ fontSize: 12, color: 'var(--t2)', marginTop: 2 }}>{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', overflow: 'hidden', zIndex: 1 }}>
        <div className="absolute inset-0 orn-bg-cool" style={{ opacity: 0.24, pointerEvents: 'none' }} />
        <div className="page-wrap py-10" style={{ position: 'relative', zIndex: 1 }}>
          <div className="grid lg:grid-cols-[240px_1fr] gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:sticky top-20">
            <nav className="flex flex-col gap-1 mb-4">
              {tabs.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className="flex items-center gap-3 px-4 py-3 text-[13px] w-full text-left transition-all"
                  style={{
                    background: activeTab === t.id ? 'var(--b0)' : 'none',
                    border: 'none',
                    borderLeft: `2px solid ${activeTab === t.id ? 'var(--gold)' : 'transparent'}`,
                    color: activeTab === t.id ? 'var(--t0)' : 'var(--t2)',
                  }}>
                  <t.icon size={15} style={{ flexShrink: 0 }} />
                  {t.label}
                  {t.id === 'wishlist' && wishIds.size > 0 && (
                    <span className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                      style={{ background: 'var(--rose)', color: 'white' }}>
                      {wishIds.size}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-3 px-4 py-3 text-[13px] w-full text-left transition-all"
                style={{ background: 'none', borderLeft: '2px solid transparent', color: 'var(--gold-l)' }}
              >
                <Shield size={15} /> Адмін-панель
              </Link>
            )}
            <button onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 text-[13px] w-full text-left transition-all"
              style={{ background: 'none', border: 'none', borderLeft: '2px solid transparent', color: 'var(--rose)' }}>
              <LogOut size={15} /> Вийти
            </button>
          </aside>

          {/* Content */}
          <div>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >

                {/* ── OVERVIEW ── */}
                {activeTab === 'overview' && (
                  <div className="flex flex-col gap-6">
                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: 'Замовлень', value: orders.length, icon: Package },
                        { label: 'Витрачено', value: `${totalSpent.toLocaleString()} ₴`, icon: ShoppingBag },
                        { label: 'У списку бажань', value: wishIds.size, icon: Heart },
                        { label: 'Бонусних балів', value: profile?.loyalty_points ?? 380, icon: Gift },
                      ].map(s => (
                        <div key={s.label} className="p-5" style={{ background: 'var(--b0)', border: '1px solid var(--bd)' }}>
                          <s.icon size={18} style={{ color: 'var(--gold)', marginBottom: 10 }} />
                          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 300, color: 'var(--t0)', lineHeight: 1 }}>{s.value}</p>
                          <p style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--t2)', marginTop: 4 }}>{s.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Recent orders */}
                    <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                      <div className="flex justify-between items-center mb-5">
                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 300, color: 'var(--t0)' }}>Останні замовлення</h3>
                        <button onClick={() => setActiveTab('orders')} className="btn-ghost text-[11px]">Всі замовлення <ChevronRight size={13} /></button>
                      </div>
                      {orders.slice(0, 2).map(order => {
                        const st = statusMap[order.status]
                        return (
                          <div key={order.id} className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--bd)' }}>
                            <div className="flex gap-4 items-center">
                              <div className="w-12 h-14 overflow-hidden flex-shrink-0">
                                <img src={order.items[0].image} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 17, color: 'var(--t0)', marginBottom: 2 }}>{order.id}</p>
                                <p style={{ fontSize: 11, color: 'var(--t2)' }}>{order.date} · {order.items.length} товар</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`badge ${st.cls} block mb-1`}>{st.label}</span>
                              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: 'var(--t0)' }}>{order.total.toLocaleString()} ₴</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Wishlist preview */}
                    {wishProducts.length > 0 && (
                      <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                        <div className="flex justify-between items-center mb-5">
                          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 300, color: 'var(--t0)' }}>Список бажань</h3>
                          <button onClick={() => setActiveTab('wishlist')} className="btn-ghost text-[11px]">Всі <ChevronRight size={13} /></button>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {wishProducts.slice(0, 4).map(p => (
                            <Link key={p.id} to={`/product/${p.slug}`}>
                              <LazyImage src={p.images[0]} alt={p.name_uk} aspectRatio="aspect-[3/4]" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── ORDERS ── */}
                {activeTab === 'orders' && (
                  <div className="flex flex-col gap-4">
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 8 }}>Мої замовлення</h2>
                    {ordersLoading && <p style={{ color: 'var(--t2)', fontSize: 12 }}>Завантаження замовлень...</p>}
                    {orders.map(order => {
                      const st = statusMap[order.status]
                      const StIcon = st.icon
                      const isOpen = expandedOrder === order.id
                      const matchedProduct = allProducts.find(
                        p => p.name_uk === order.items[0]?.name
                      )
                      const reviewLink = matchedProduct
                        ? `/reviews?write=1&product=${matchedProduct.id}`
                        : '/reviews?write=1'
                      return (
                        <div key={order.id} style={{ background: 'var(--b0)', border: '1px solid var(--bd)' }}>
                          <button onClick={() => setExpandedOrder(isOpen ? null : order.id)}
                            className="w-full flex items-center gap-4 p-5 text-left transition-all"
                            style={{ background: 'none', border: 'none' }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--b1)'}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}
                          >
                            <div className="flex-1 grid sm:grid-cols-4 gap-3 items-center">
                              <div>
                                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: 'var(--t0)', marginBottom: 3 }}>{order.id}</p>
                                <p style={{ fontSize: 11, color: 'var(--t2)' }}>{order.date}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <StIcon size={14} style={{ color: st.color, flexShrink: 0 }} />
                                <span className={`badge ${st.cls}`}>{st.label}</span>
                              </div>
                              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: 'var(--t0)' }}>
                                {order.total.toLocaleString()} ₴
                              </p>
                              <p style={{ fontSize: 11, color: 'var(--t2)' }}>{order.items.length} товар(ів)</p>
                            </div>
                            <ChevronRight size={16} style={{ color: 'var(--t2)', transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform .2s', flexShrink: 0 }} />
                          </button>

                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--bd)' }}>
                                  {/* Items */}
                                  <div className="flex flex-col gap-4 mt-4 mb-5">
                                    {order.items.map(item => (
                                      <div key={item.name} className="flex gap-4 items-center">
                                        <img src={item.image} alt={item.name} className="w-16 h-20 object-cover flex-shrink-0" />
                                        <div className="flex-1">
                                          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 17, color: 'var(--t0)', marginBottom: 3 }}>{item.name}</p>
                                          <p style={{ fontSize: 12, color: 'var(--t2)' }}>× {item.qty}</p>
                                        </div>
                                        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: 'var(--t0)' }}>{(item.price * item.qty).toLocaleString()} ₴</p>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Tracking */}
                                  {order.tracking && (
                                    <div className="p-4 mb-4" style={{ background: 'var(--b1)', border: '1px solid var(--bd)' }}>
                                      <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 4 }}>Відстеження</p>
                                      <p style={{ fontSize: 13, color: 'var(--t0)' }}>{order.delivery} · <strong>{order.tracking}</strong></p>
                                    </div>
                                  )}

                                  {/* Actions */}
                                  <div className="flex gap-3 flex-wrap">
                                    {order.status === 'delivered' && (
                                      <Link to={reviewLink} className="btn-outline btn-sm">Залишити відгук</Link>
                                    )}
                                    {order.status === 'delivered' && (
                                      <button className="btn-dark btn-sm">Замовити ще раз</button>
                                    )}
                                    {(order.status === 'pending' || order.status === 'confirmed') && (
                                      <button className="btn-sm" style={{ border: '1px solid var(--rose)', color: 'var(--rose)', background: 'none', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', padding: '8px 20px' }}>
                                        Скасувати
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* ── WISHLIST ── */}
                {activeTab === 'wishlist' && (
                  <div>
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 24 }}>
                      Список бажань {wishProducts.length > 0 && `(${wishProducts.length})`}
                    </h2>
                    {wishProducts.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {wishProducts.map((p, i) => (
                          <Link key={p.id} to={`/product/${p.slug}`} className="group block">
                            <LazyImage src={p.images[0]} alt={p.name_uk} aspectRatio="aspect-[3/4]"
                              className="mb-3 transition-transform duration-500 group-hover:scale-[1.02]" />
                            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 17, color: 'var(--t0)', marginBottom: 4 }}>{p.name_uk}</p>
                            <p style={{ fontSize: 15, color: 'var(--t0)' }}>{p.price.toLocaleString()} ₴</p>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-20">
                        <Heart size={56} style={{ color: 'var(--bd)', margin: '0 auto 16px' }} />
                        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, color: 'var(--t0)', marginBottom: 8 }}>Список порожній</p>
                        <p style={{ fontSize: 14, color: 'var(--t2)', marginBottom: 24 }}>Натисніть ♡ на товарі, щоб зберегти</p>
                        <Link to="/catalog" className="btn-dark">До каталогу</Link>
                      </div>
                    )}
                  </div>
                )}

                {/* ── ADDRESSES ── */}
                {activeTab === 'addresses' && (
                  <div>
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 24 }}>Збережені адреси</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-6" style={{ border: '2px solid var(--gold)', background: 'var(--b0)' }}>
                        <div className="flex justify-between items-start mb-3">
                          <span className="badge badge-hot">Основна</span>
                          <button style={{ background: 'none', border: 'none', fontSize: 12, color: 'var(--gold-d)', letterSpacing: 1 }}>Змінити</button>
                        </div>
                        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: 'var(--t0)', marginBottom: 4 }}>Оксана Коваленко</p>
                        <p style={{ fontSize: 13, color: 'var(--t1)', lineHeight: 1.7 }}>м. Київ, вул. Хрещатик 1, кв. 15<br />Нова Пошта — відд. #5</p>
                      </div>
                      <button className="p-6 flex flex-col items-center justify-center gap-3 transition-all"
                        style={{ border: '1px dashed var(--bd)', background: 'none', color: 'var(--t2)' }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--gold)'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--bd)'}
                      >
                        <MapPin size={24} />
                        <span style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' }}>Додати адресу</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* ── CHAT ── */}
                {activeTab === 'chat' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 8 }}>Чат з менеджером</h2>
                      <p style={{ fontSize: 13, color: 'var(--t2)' }}>AI дає швидку попередню відповідь, а менеджер уточнює деталі по замовленню.</p>
                    </div>

                    <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 18 }}>
                      <div className="flex items-center gap-2 mb-3">
                        <Bot size={16} style={{ color: 'var(--gold)' }} />
                        <p style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gold)' }}>Швидкі питання до AI</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {quickAiPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            onClick={() => handleAskAi(prompt)}
                            className="btn-outline btn-sm"
                            style={{ fontSize: 10, letterSpacing: 1.5, padding: '8px 12px' }}
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>

                      {aiDraftAnswer && (
                        <div className="mt-4 p-4" style={{ background: 'var(--b1)', border: '1px solid var(--bd)' }}>
                          <p style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 6 }}>Питання: {aiDraftQuestion}</p>
                          <p style={{ fontSize: 13, color: 'var(--t0)', lineHeight: 1.7 }}>{aiDraftAnswer}</p>
                        </div>
                      )}
                    </div>

                    <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', minHeight: 420, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ padding: 14, borderBottom: '1px solid var(--bd)', fontSize: 12, color: 'var(--t2)' }}>
                        Діалог з менеджером
                      </div>

                      <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
                        {chatLoading && <p style={{ fontSize: 12, color: 'var(--t2)' }}>Завантаження чату...</p>}

                        {!chatLoading && chatMessages.length === 0 && (
                          <p style={{ fontSize: 12, color: 'var(--t2)' }}>Поки що немає повідомлень. Напишіть першим.</p>
                        )}

                        {chatMessages.map((msg) => {
                          const isManager = msg.sender_type === 'admin'
                          return (
                            <div
                              key={msg.id}
                              style={{
                                alignSelf: isManager ? 'flex-start' : 'flex-end',
                                background: isManager ? 'var(--b1)' : 'var(--gold)',
                                color: isManager ? 'var(--t0)' : 'var(--b-inv)',
                                border: '1px solid var(--bd)',
                                padding: '10px 12px',
                                maxWidth: '86%',
                              }}
                            >
                              <p style={{ margin: 0, fontSize: 12, opacity: 0.75, marginBottom: 4 }}>
                                {msg.sender_name || (isManager ? 'Менеджер' : 'Ви')}
                              </p>
                              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{msg.content}</p>
                              <p style={{ margin: 0, marginTop: 5, fontSize: 10, opacity: 0.7 }}>
                                {new Date(msg.created_at).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          )
                        })}
                      </div>

                      <div style={{ padding: 12, borderTop: '1px solid var(--bd)', display: 'flex', gap: 8 }}>
                        <input
                          value={chatText}
                          onChange={(e) => setChatText(e.target.value)}
                          placeholder="Напишіть менеджеру..."
                          className="field-input"
                          style={{ margin: 0 }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              void handleSendToManager()
                            }
                          }}
                        />
                        <button
                          className="btn-dark"
                          disabled={chatSending || !chatText.trim()}
                          onClick={() => void handleSendToManager()}
                          style={{ opacity: chatSending || !chatText.trim() ? 0.6 : 1 }}
                        >
                          {chatSending ? '...' : 'Надіслати'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── LOYALTY ── */}
                {activeTab === 'loyalty' && (
                  <div>
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 8 }}>Програма лояльності</h2>
                    <p style={{ fontSize: 14, color: 'var(--t1)', marginBottom: 28 }}>Накопичуйте бали і отримуйте знижки на наступні замовлення</p>

                    {/* Balance card */}
                    <div className="p-8 mb-8 relative overflow-hidden" style={{ background: '#1a1612', color: 'rgba(245,240,232,0.93)' }}>
                      <div className="absolute inset-0 orn-bg opacity-[0.06]" />
                      <div className="relative z-[1]">
                        <p style={{ fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 8 }}>Ваш баланс</p>
                        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 72, fontWeight: 300, color: 'var(--gold-l)', lineHeight: 1 }}>
                          {profile?.loyalty_points ?? 380}
                        </p>
                        <p style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', marginTop: 4 }}>бонусних балів = {((profile?.loyalty_points ?? 380) * 0.5).toFixed(0)} ₴ знижки</p>
                      </div>
                    </div>

                    {/* Tiers */}
                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, color: 'var(--t0)', marginBottom: 16 }}>Рівні програми</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {[
                        { name: 'Срібний', min: 0,    max: 500,  discount: '2%',  color: '#a8a8a8' },
                        { name: 'Золотий', min: 501,  max: 2000, discount: '5%',  color: 'var(--gold)' },
                        { name: 'Платина', min: 2001, max: null, discount: '10%', color: '#b5cccc' },
                      ].map(tier => {
                        const pts = profile?.loyalty_points ?? 380
                        const active = pts >= tier.min && (tier.max === null || pts <= tier.max)
                        return (
                          <div key={tier.name} className="p-5" style={{ border: `1px solid ${active ? tier.color : 'var(--bd)'}`, background: active ? 'var(--b0)' : 'none' }}>
                            <div className="w-8 h-8 rounded-full mb-3" style={{ background: tier.color, opacity: active ? 1 : 0.3 }} />
                            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, fontWeight: 300, color: 'var(--t0)', marginBottom: 4 }}>{tier.name}</p>
                            <p style={{ fontSize: 12, color: 'var(--t2)', marginBottom: 8 }}>{tier.min}+ балів</p>
                            <p style={{ fontSize: 18, color: tier.color, fontFamily: 'Cormorant Garamond, serif' }}>{tier.discount} знижка</p>
                            {active && <span className="badge badge-hot mt-2 block w-fit">Ваш рівень</span>}
                          </div>
                        )
                      })}
                    </div>

                    {/* History */}
                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, color: 'var(--t0)', margin: '28px 0 16px' }}>Історія балів</h3>
                    {[
                      { desc: 'Замовлення BR-2401', pts: '+190', date: '12 Берез.', color: 'var(--sage)' },
                      { desc: 'Замовлення BR-2341', pts: '+215', date: '18 Лют.',   color: 'var(--sage)' },
                      { desc: 'Реферал (Марія Л.)', pts: '+50',  date: '1 Лют.',    color: 'var(--gold)' },
                      { desc: 'Використано знижку', pts: '-75',  date: '3 Лют.',    color: 'var(--rose)'  },
                    ].map((h, i) => (
                      <div key={i} className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--bd)' }}>
                        <div>
                          <p style={{ fontSize: 14, color: 'var(--t0)', marginBottom: 2 }}>{h.desc}</p>
                          <p style={{ fontSize: 11, color: 'var(--t2)' }}>{h.date}</p>
                        </div>
                        <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: h.color }}>{h.pts} балів</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* ── SETTINGS ── */}
                {activeTab === 'settings' && (
                  <div>
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 300, color: 'var(--t0)', marginBottom: 32 }}>Налаштування профілю</h2>

                    {/* Avatar upload */}
                    <div className="flex items-center gap-6 mb-10 pb-10" style={{ borderBottom: '1px solid var(--bd)' }}>
                      <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center"
                        style={{ background: 'var(--gold)', color: 'var(--b-inv)', fontSize: 28, fontFamily: 'Cormorant Garamond, serif' }}>
                        {profile?.full_name?.slice(0, 2).toUpperCase() || 'OK'}
                      </div>
                      <div>
                        <button className="btn-outline btn-sm flex items-center gap-2 mb-2">
                          <Upload size={14} /> Завантажити фото
                        </button>
                        <p style={{ fontSize: 11, color: 'var(--t2)' }}>JPG, PNG, WebP · до 5 МБ</p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit(handleSave)} className="flex flex-col gap-7 max-w-lg">
                      <div className="grid sm:grid-cols-2 gap-7">
                        <div className="field-wrap">
                          <label className="field-label"><User size={12} style={{ display: 'inline', marginRight: 6 }} />Повне ім'я</label>
                          <input className="field-input" placeholder="Оксана Коваленко" {...register('full_name')} />
                        </div>
                        <div className="field-wrap">
                          <label className="field-label"><Phone size={12} style={{ display: 'inline', marginRight: 6 }} />Телефон</label>
                          <input className="field-input" placeholder="+38 (0XX) XXX-XX-XX" type="tel" {...register('phone')} />
                        </div>
                      </div>
                      <div className="field-wrap">
                        <label className="field-label"><Mail size={12} style={{ display: 'inline', marginRight: 6 }} />Email</label>
                        <input className="field-input" value={user.email || ''} disabled style={{ opacity: 0.5 }} />
                        <p style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>Email не можна змінити — він використовується для входу</p>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-7">
                        <div className="field-wrap">
                          <label className="field-label"><MapPin size={12} style={{ display: 'inline', marginRight: 6 }} />Місто</label>
                          <input className="field-input" placeholder="Київ" {...register('city')} />
                        </div>
                        <div className="field-wrap">
                          <label className="field-label"><Calendar size={12} style={{ display: 'inline', marginRight: 6 }} />День народження</label>
                          <input className="field-input" type="date" {...register('birthday')} />
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--bd)', paddingTop: 28 }}>
                        <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, fontWeight: 300, color: 'var(--t0)', marginBottom: 16 }}>
                          Сповіщення
                        </h4>
                        {[
                          ['notify_orders', 'Статус замовлень'],
                          ['notify_promo', 'Акції та знижки'],
                          ['notify_new', 'Нові колекції'],
                          ['notify_wishlist', 'Зниження ціни у списку бажань'],
                        ].map(([k, l]) => (
                          <label key={k} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--bd)', cursor: 'none' }}>
                            <span style={{ fontSize: 14, color: 'var(--t0)' }}>{l}</span>
                            <input type="checkbox" defaultChecked={k !== 'notify_promo'} style={{ accentColor: 'var(--gold)', width: 16, height: 16 }} />
                          </label>
                        ))}
                      </div>

                      <div className="flex gap-4">
                        <button type="submit" className="btn-dark">Зберегти зміни</button>
                        <button type="button" className="btn-outline">Скасувати</button>
                      </div>
                    </form>

                    {/* Push Notifications */}
                    <div className="mt-12 pt-10" style={{ borderTop: '1px solid var(--bd)' }}>
                      <div className="flex items-center gap-3 mb-5">
                        <Bell size={18} style={{ color: 'var(--gold)' }} />
                        <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, color: 'var(--t0)' }}>
                          Push-сповіщення
                        </h4>
                      </div>
                      <PushPermissionPrompt />
                      <PushSettings />
                    </div>

                    {/* Danger zone */}
                    <div className="mt-12 pt-10" style={{ borderTop: '1px solid var(--bd)' }}>
                      <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, fontWeight: 300, color: 'var(--rose)', marginBottom: 12 }}>
                        Небезпечна зона
                      </h4>
                      <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 16 }}>
                        Видалення акаунту незворотне. Всі ваші замовлення та дані будуть видалені.
                      </p>
                      <button className="btn-sm" style={{ border: '1px solid var(--rose)', color: 'var(--rose)', background: 'none', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', padding: '10px 24px' }}>
                        Видалити акаунт
                      </button>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
          </div>
        </div>
      </div>
    </div>
  )
}
