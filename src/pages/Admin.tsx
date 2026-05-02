// Admin.tsx
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, ShoppingBag, Users, Star, Plus, Edit, Trash2, Search, ArrowLeft, Package, CheckCircle, Clock, XCircle, Eye, EyeOff, BarChart3, MessageSquareWarning, TriangleAlert, Bell, Palette, ShieldCheck, Save, UserRound, Radio, MessageCircleMore, LogOut } from 'lucide-react'
import { createPost, deletePost, getAllOrders, getAllPosts, getAllProducts, getAllReviews, getAllProfiles, removeReview, setReviewApproved, updatePost, createProduct, updateProduct, deleteProduct, uploadProductImage, getAllConversations, getConversationMessages, addMessage, updateConversation, updateOrderStatus, updateProfile, signOut } from '@/lib/supabase'
import { useAuth } from '@/store'
import toast from 'react-hot-toast'
import type { BlogPost, Product, UserProfile } from '@/types'

type Tab = 'dashboard' | 'products' | 'orders' | 'reviews' | 'blog' | 'chats' | 'analytics' | 'settings'

type AdminPreferences = {
  isOnline: boolean
  showAdminName: boolean
  showLastSeen: boolean
  notificationsEmail: boolean
  notificationsSound: boolean
  notificationsBrowser: boolean
  autoReplyEnabled: boolean
  quickReplyTemplate: string
  statusMessage: string
  defaultTab: Tab
  compactMetrics: boolean
  confirmDangerActions: boolean
  showChatPreview: boolean
}

type AdminBooleanPreference =
  | 'isOnline'
  | 'showAdminName'
  | 'showLastSeen'
  | 'notificationsEmail'
  | 'notificationsSound'
  | 'notificationsBrowser'
  | 'autoReplyEnabled'
  | 'compactMetrics'
  | 'confirmDangerActions'
  | 'showChatPreview'

type AdminProfileForm = {
  full_name: string
  phone: string
  city: string
  birthday: string
}

const ADMIN_PREFS_KEY = 'broiderie_admin_preferences_v1'

const getDefaultAdminPreferences = (): AdminPreferences => ({
  isOnline: true,
  showAdminName: true,
  showLastSeen: false,
  notificationsEmail: true,
  notificationsSound: true,
  notificationsBrowser: false,
  autoReplyEnabled: true,
  quickReplyTemplate: 'Вітаю! Я вже перевіряю ваше звернення та повернуся з відповіддю найближчим часом.',
  statusMessage: 'Онлайн · відповідаємо протягом 15 хвилин',
  defaultTab: 'dashboard',
  compactMetrics: false,
  confirmDangerActions: true,
  showChatPreview: true,
})

const loadAdminPreferences = (): AdminPreferences => {
  if (typeof window === 'undefined') return getDefaultAdminPreferences()

  try {
    const raw = window.localStorage.getItem(ADMIN_PREFS_KEY)
    return raw ? { ...getDefaultAdminPreferences(), ...JSON.parse(raw) } : getDefaultAdminPreferences()
  } catch {
    return getDefaultAdminPreferences()
  }
}

const statusBadge = { delivered: 'badge-status-ok', shipped: 'badge-status-warn', pending: 'badge-status-warn', cancelled: 'badge-status-err', confirmed: 'badge-status-ok', processing: 'badge-status-warn' }
const statusLabel = { delivered: 'Доставлено', shipped: 'В дорозі', pending: 'Очікується', cancelled: 'Скасовано', confirmed: 'Підтверджено', processing: 'Обробляється' }

type AdminOrderRow = {
  id: string
  user_id?: string | null
  client: string
  email: string
  date: string
  total: number
  status: string
  items: number
  delivery_method?: string
  notes?: string
  payment_method?: string
}

type ReviewRow = {
  id: number
  author: string
  rating: number
  text: string
  created_at: string
  approved?: boolean
}

type AnalyticsSource = {
  source: 'review' | 'chat' | 'order'
  text: string
  meta: string
}

const analyticsRules = [
  { key: 'delivery', label: 'Доставка', keywords: ['достав', 'відправ', 'посилка', 'нова пошта', 'укрпошта', 'довго', 'затрим', 'термін'] },
  { key: 'quality', label: 'Якість', keywords: ['якість', 'неякіс', 'крив', 'нитк', 'брак', 'дефект', 'матеріал', 'тканин'] },
  { key: 'size', label: 'Розмір / посадка', keywords: ['розмір', 'мал', 'вел', 'посад', 'не підійш', 'завуз', 'широк'] },
  { key: 'price', label: 'Ціна / цінність', keywords: ['дорого', 'ціна', 'варт', 'знижк', 'зависок'] },
  { key: 'service', label: 'Комунікація', keywords: ['менедж', 'відповід', 'сервіс', 'підтримк', 'ігнор'] },
  { key: 'payment', label: 'Оплата', keywords: ['оплат', 'післяплата', 'картк', 'рахунок'] },
]

type PostFormState = {
  id?: number
  slug: string
  title: string
  subtitle: string
  excerpt: string
  content: string
  image: string
  category: string
  tags: string
  author: string
  read_time: string
  published: boolean
  gallery: string
}

type ProductFormState = {
  id?: number
  slug: string
  name_uk: string
  name: string
  subtitle: string
  price: number
  old_price: number
  category: string
  subcategory: string
  tags: string
  description: string
  description_long: string
  material: string
  technique: string
  size: string
  weight: string
  origin: string
  color_options: string
  images: string
  video: string
  in_stock: boolean
  stock_count: number
  is_new: boolean
  is_bestseller: boolean
  is_limited: boolean
}

const makePostTemplate = (): PostFormState => ({
  slug: '',
  title: 'Нова стаття Broiderie',
  subtitle: 'Короткий підзаголовок до статті',
  excerpt: 'Короткий вступ: 2-3 речення, що пояснюють користь і зміст публікації.',
  content:
    '## Вступ\n\nПоясніть, для кого ця стаття та яку проблему вона вирішує.\n\n:::note Важливо: тут можна додати акцентну думку або попередження. :::\n\n## Основна частина\n\n- Теза або крок 1\n- Теза або крок 2\n- Теза або крок 3\n\n> Коротка цитата, яка підсилює матеріал.\n\n[image] https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&h=700&fit=crop\n\n---\n\n### Практичний блок\n\n1) Зробіть дію A\n2) Зробіть дію B\n3) Отримайте результат\n\n## Висновок\n\nПідсумуйте головну думку та дайте читачу наступний крок.',
  image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&h=700&fit=crop',
  category: 'Поради',
  tags: 'вишивка, догляд, традиції',
  author: 'Команда Broiderie',
  read_time: '5 хв',
  published: false,
  gallery: '',
})

const makeProductTemplate = (): ProductFormState => ({
  slug: '',
  name_uk: 'Назва товару',
  name: 'Product Name',
  subtitle: 'Короткий опис',
  price: 1000,
  old_price: 0,
  category: 'Сукні',
  subcategory: '',
  tags: 'вишивка,хрестик',
  description: 'Короткий опис товару',
  description_long: 'Розширений опис з деталями',
  material: 'Льон',
  technique: 'Хрестик',
  size: 'S, M, L, XL',
  weight: '320г',
  origin: 'Полтавщина',
  color_options: 'Білий,Бежевий,Чорний',
  images: '',
  video: '',
  in_stock: true,
  stock_count: 10,
  is_new: true,
  is_bestseller: false,
  is_limited: false,
})

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

const noImagePlaceholder =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='760' viewBox='0 0 600 760'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='#2a261f'/>
          <stop offset='100%' stop-color='#1b1813'/>
        </linearGradient>
      </defs>
      <rect width='600' height='760' fill='url(#g)'/>
      <rect x='36' y='36' width='528' height='688' fill='none' stroke='#c9a96e' stroke-opacity='0.35' stroke-width='2'/>
      <text x='300' y='350' text-anchor='middle' fill='#e8d5a3' font-size='38' font-family='Jost, Arial, sans-serif' opacity='0.95'>Товар не в наявності</text>
      <text x='300' y='400' text-anchor='middle' fill='#b8b0a0' font-size='22' font-family='Jost, Arial, sans-serif' opacity='0.85'>Фото відсутнє</text>
    </svg>`
  )

export default function Admin() {
  const { user, profile, loading, logout, setProfile } = useAuth()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [search, setSearch] = useState('')
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [profilesData, setProfilesData] = useState<UserProfile[]>([])
  const [allChatSignals, setAllChatSignals] = useState<AnalyticsSource[]>([])
  const [adminProducts, setAdminProducts] = useState<Product[]>([])
  const [adminPosts, setAdminPosts] = useState<BlogPost[]>([])
  const [postFormOpen, setPostFormOpen] = useState(false)
  const [postSaving, setPostSaving] = useState(false)
  const [postForm, setPostForm] = useState<PostFormState>(makePostTemplate())
  const [reviews, setReviews] = useState<ReviewRow[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [productFormOpen, setProductFormOpen] = useState(false)
  const [productSaving, setProductSaving] = useState(false)
  const [productForm, setProductForm] = useState<ProductFormState>(makeProductTemplate())
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState(false)
  const [productImageFile, setProductImageFile] = useState<File | null>(null)
  const [conversations, setConversations] = useState<Array<any>>([])
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null)
  const [conversationMessages, setConversationMessages] = useState<Array<any>>([])
  const [messageText, setMessageText] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null)
  const [editingOrder, setEditingOrder] = useState<any>(null)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [adminProfileForm, setAdminProfileForm] = useState<AdminProfileForm>({
    full_name: '',
    phone: '',
    city: '',
    birthday: '',
  })
  const [adminPreferences, setAdminPreferences] = useState<AdminPreferences>(() => loadAdminPreferences())

  const navItems = [
    { id: 'dashboard' as Tab, icon: BarChart3, label: 'Дашборд' },
    { id: 'products' as Tab, icon: Package, label: 'Товари' },
    { id: 'orders' as Tab, icon: ShoppingBag, label: 'Замовлення' },
    { id: 'reviews' as Tab, icon: MessageSquareWarning, label: 'Відгуки' },
    { id: 'blog' as Tab, icon: Edit, label: 'Блог' },
    { id: 'chats' as Tab, icon: MessageCircleMore, label: 'Чаты' },
    { id: 'analytics' as Tab, icon: TrendingUp, label: 'Аналітика' },
    { id: 'settings' as Tab, icon: ShieldCheck, label: 'Налаштування' },
  ]

  const handleLogout = async () => {
    logout()
    try {
      await signOut()
    } catch {
      // local logout is already applied
    }
  }

  const filteredProducts = adminProducts.filter(p =>
    p.name_uk.toLowerCase().includes(search.toLowerCase()) || p.category.includes(search.toLowerCase())
  )

  const toggleAdminPreference = (key: AdminBooleanPreference) => {
    setAdminPreferences(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const saveAdminPreferences = () => {
    try {
      window.localStorage.setItem(ADMIN_PREFS_KEY, JSON.stringify(adminPreferences))
      toast.success('Робочі налаштування збережено', { className: 'hot-toast' })
    } catch {
      toast.error('Не вдалося зберегти налаштування', { className: 'hot-toast' })
    }
  }

  const handleSaveAdminProfile = async () => {
    if (!user) return
    setSettingsSaving(true)

    const payload = {
      full_name: adminProfileForm.full_name.trim(),
      phone: adminProfileForm.phone.trim() || null,
      city: adminProfileForm.city.trim() || null,
      birthday: adminProfileForm.birthday || null,
    }

    const { error } = await updateProfile(user.id, payload)

    if (error) {
      toast.error('Не вдалося оновити профіль', { className: 'hot-toast' })
      setSettingsSaving(false)
      return
    }

    if (profile) {
      setProfile({
        ...profile,
        full_name: payload.full_name,
        phone: payload.phone || undefined,
        city: payload.city || undefined,
        birthday: payload.birthday || undefined,
      })
    }

    toast.success('Профіль адміністратора оновлено', { className: 'hot-toast' })
    setSettingsSaving(false)
  }

  const dashboardMetrics = useMemo(() => {
    const deliveredOrders = orders.filter(o => o.status === 'delivered')
    const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0)
    const openChats = conversations.filter(c => c.status !== 'closed').length
    const lowRatedReviews = reviews.filter(r => r.rating <= 3).length
    const hiddenProducts = adminProducts.filter(p => !p.in_stock).length

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers: profilesData.filter(p => p.role !== 'admin').length,
      totalReviews: reviews.length,
      openChats,
      lowRatedReviews,
      hiddenProducts,
      averageOrderValue: deliveredOrders.length ? totalRevenue / deliveredOrders.length : 0,
    }
  }, [adminProducts, conversations, orders, profilesData, reviews])

  const analyticsSummary = useMemo(() => {
    const sources: AnalyticsSource[] = [
      ...reviews
        .filter(r => r.rating <= 3 || analyticsRules.some(rule => rule.keywords.some(keyword => r.text.toLowerCase().includes(keyword))))
        .map(r => ({ source: 'review' as const, text: r.text, meta: `${r.author} · ${r.rating}/5` })),
      ...orders
        .filter(o => o.status === 'cancelled' || Boolean(o.notes))
        .map(o => ({ source: 'order' as const, text: `${o.notes || ''} ${o.delivery_method || ''} ${o.payment_method || ''}`.trim(), meta: `${o.id} · ${o.client}` })),
      ...allChatSignals,
    ].filter(item => item.text.trim())

    const categories = analyticsRules.map(rule => {
      const matched = sources.filter(item =>
        rule.keywords.some(keyword => item.text.toLowerCase().includes(keyword))
      )

      return {
        key: rule.key,
        label: rule.label,
        count: matched.length,
        examples: matched.slice(0, 3),
      }
    }).sort((a, b) => b.count - a.count)

    const uncategorized = sources.filter(item =>
      !analyticsRules.some(rule => rule.keywords.some(keyword => item.text.toLowerCase().includes(keyword)))
    )

    const recommendations = categories
      .filter(category => category.count > 0)
      .slice(0, 3)
      .map(category => {
        if (category.key === 'delivery') return 'Перевірити SLA доставки, повідомлення про терміни та шаблони відправлення.'
        if (category.key === 'quality') return 'Передивитися контроль якості, фото товарів і точність опису матеріалів.'
        if (category.key === 'size') return 'Додати точні заміри, поради по посадці та візуальні підказки по розміру.'
        if (category.key === 'service') return 'Скоротити час відповіді менеджера і підготувати шаблони відповідей на типові питання.'
        if (category.key === 'price') return 'Посилити пояснення цінності товару, матеріалів і ручної роботи.'
        if (category.key === 'payment') return 'Зробити блок оплати зрозумілішим: доступні способи, післяплата, підтвердження.'
        return 'Оновити процес або контент у зоні, де користувачі стикаються з повторюваною проблемою.'
      })

    return {
      totalSignals: sources.length,
      categories,
      uncategorized: uncategorized.slice(0, 5),
      recommendations,
    }
  }, [allChatSignals, orders, reviews])

  const handleApproveReview = async (reviewId: number, approved: boolean) => {
    const { error } = await setReviewApproved(reviewId, approved)
    if (error) {
      toast.error('Не вдалося оновити статус відгуку')
      return
    }
    setReviews(prev => prev.map(r => (r.id === reviewId ? { ...r, approved } : r)))
    toast.success(approved ? 'Відгук схвалено' : 'Відгук відхилено')
  }

  const handleDeleteReview = async (reviewId: number) => {
    const { error } = await removeReview(reviewId)
    if (error) {
      toast.error('Не вдалося видалити відгук')
      return
    }
    setReviews(prev => prev.filter(r => r.id !== reviewId))
    toast.success('Відгук видалено')
  }

  const openCreateProduct = () => {
    setProductForm(makeProductTemplate())
    setProductImageFile(null)
    setProductFormOpen(true)
  }

  const openEditProduct = (p: Product) => {
    setProductForm({
      id: p.id,
      slug: p.slug,
      name_uk: p.name_uk,
      name: p.name,
      subtitle: p.subtitle || '',
      price: p.price,
      old_price: p.old_price || 0,
      category: p.category,
      subcategory: p.subcategory || '',
      tags: p.tags.join(','),
      description: p.description,
      description_long: p.description_long || '',
      material: p.material,
      technique: p.technique,
      size: p.size || '',
      weight: p.weight || '',
      origin: p.origin || '',
      color_options: p.color_options?.join(',') || '',
      images: p.images.join(','),
      video: p.video || '',
      in_stock: p.in_stock,
      stock_count: p.stock_count || 0,
      is_new: p.is_new || false,
      is_bestseller: p.is_bestseller || false,
      is_limited: p.is_limited || false,
    })
    setProductImageFile(null)
    setProductFormOpen(true)
  }

  const handleSaveProduct = async () => {
    if (!productForm.name_uk.trim()) {
      toast.error('Введіть назву товару')
      return
    }
    if (!productForm.slug) {
      toast.error('Введіть slug')
      return
    }

    setProductSaving(true)
    try {
      let imageUrls = productForm.images.split(',').map((i: string) => i.trim()).filter(Boolean)

      // Завантажити файл якщо був вибраний
      if (productImageFile) {
        const uploadedUrl = await uploadProductImage(productImageFile, productForm.slug)
        if (uploadedUrl) {
          imageUrls.unshift(uploadedUrl)
        } else {
          toast.error('Помилка загрузки зображення')
          setProductSaving(false)
          return
        }
      }

      // Якщо поле зображень очищене, зберігаємо це як placeholder (а не повертаємо старі URLs)
      if (imageUrls.length === 0) {
        imageUrls = [noImagePlaceholder]
      }

      const saveData = {
        slug: productForm.slug,
        name_uk: productForm.name_uk,
        name: productForm.name,
        subtitle: productForm.subtitle,
        price: productForm.price,
        old_price: productForm.old_price || null,
        category: productForm.category,
        subcategory: productForm.subcategory || null,
        tags: productForm.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
        description: productForm.description,
        description_long: productForm.description_long || null,
        material: productForm.material,
        technique: productForm.technique,
        size: productForm.size || null,
        weight: productForm.weight || null,
        origin: productForm.origin || null,
        color_options: productForm.color_options ? productForm.color_options.split(',').map((c: string) => c.trim()) : null,
        images: imageUrls,
        video: productForm.video || null,
        in_stock: productForm.in_stock,
        stock_count: productForm.stock_count,
        is_new: productForm.is_new,
        is_bestseller: productForm.is_bestseller,
        is_limited: productForm.is_limited,
      }

      const extractUnknownColumn = (msg?: string) => {
        if (!msg) return null
        const m1 = msg.match(/column\s+"?([a-zA-Z0-9_]+)"?\s+(of relation\s+"?products"?\s+)?does not exist/i)
        if (m1?.[1]) return m1[1]

        const m2 = msg.match(/could not find the\s+'([a-zA-Z0-9_]+)'\s+column of\s+'products'/i)
        if (m2?.[1]) return m2[1]

        return null
      }

      if (productForm.id) {
        const payload: Record<string, unknown> = { ...saveData }
        let result: { error: any; data: unknown } | null = null

        for (let i = 0; i < 12; i++) {
          result = await updateProduct(productForm.id, payload)
          if (!result.error) break

          const unknownColumn = extractUnknownColumn(result.error?.message)
          if (!unknownColumn || !(unknownColumn in payload)) break

          delete payload[unknownColumn]
        }

        if (!result || result.error) {
          const details = result?.error?.message || 'Невідома помилка'
          toast.error(`Помилка оновлення товару: ${details}`)
          console.error('Update error:', result?.error)
          return
        }

        if (result.data) {
          setAdminProducts(prev => prev.map(p => (p.id === productForm.id ? (result.data as Product) : p)))
        } else {
          const { data: freshProducts } = await getAllProducts()
          if (freshProducts) {
            setAdminProducts(freshProducts as Product[])
          }
        }
        toast.success('Товар оновлено')
      } else {
        const payload: Record<string, unknown> = { ...saveData }
        let result: { error: any; data: unknown } | null = null

        for (let i = 0; i < 12; i++) {
          result = await createProduct(payload)
          if (!result.error) break

          const unknownColumn = extractUnknownColumn(result.error?.message)
          if (!unknownColumn || !(unknownColumn in payload)) break

          delete payload[unknownColumn]
        }

        if (!result || result.error) {
          const details = result?.error?.message || 'Невідома помилка'
          toast.error(`Помилка створення товару: ${details}`)
          console.error('Create error:', result?.error)
          return
        }

        if (result.data) {
          setAdminProducts(prev => [result.data as Product, ...prev])
        } else {
          const { data: freshProducts } = await getAllProducts()
          if (freshProducts) {
            setAdminProducts(freshProducts as Product[])
          }
        }
        toast.success('Товар створено')
      }

      setProductFormOpen(false)
      setProductImageFile(null)
    } finally {
      setProductSaving(false)
    }
  }

  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product)
  }

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return
    setDeletingProduct(true)
    const { error } = await deleteProduct(productToDelete.id)
    if (error) {
      toast.error('Не вдалося видалити товар')
      setDeletingProduct(false)
      return
    }

    setAdminProducts(prev => prev.filter(p => p.id !== productToDelete.id))
    setProductToDelete(null)
    setDeletingProduct(false)
    toast.success('Товар видалено')
  }

  const handleToggleProductVisibility = async (product: Product) => {
    const nextInStock = !product.in_stock
    const { error, data } = await updateProduct(product.id, { in_stock: nextInStock })
    if (error) {
      toast.error('Не вдалося змінити видимість товару')
      console.error('Toggle visibility error:', error)
      return
    }

    if (data) {
      setAdminProducts(prev => prev.map(p => (p.id === product.id ? (data as Product) : p)))
    } else {
      setAdminProducts(prev => prev.map(p => (p.id === product.id ? { ...p, in_stock: nextInStock } : p)))
    }

    toast.success(nextInStock ? 'Товар показано' : 'Товар приховано')
  }

  const loadConversations = async () => {
    const { data, error } = await getAllConversations()
    if (!error && data) {
      setConversations(data)
    }
  }

  const selectConversation = async (conversationId: number) => {
    setSelectedConversation(conversationId)
    const { data, error } = await getConversationMessages(conversationId)
    if (!error && data) {
      setConversationMessages(data)
    }
  }

  const sendChatMessage = async () => {
    if (!messageText.trim() || !selectedConversation) return
    setSendingMessage(true)
    try {
      const { error } = await addMessage({
        conversation_id: selectedConversation,
        sender_id: user?.id,
        sender_type: 'admin',
        sender_name: profile?.full_name || 'Адмін',
        content: messageText,
      })
      if (error) {
        toast.error('Помилка при відправці')
        return
      }
      setMessageText('')
      await selectConversation(selectedConversation)
      toast.success('Повідомлення відправлено')
    } finally {
      setSendingMessage(false)
    }
  }

  const updateOrderStatusHandler = async (orderId: string, newStatus: string) => {
    const { error } = await updateOrderStatus(orderId, newStatus)
    if (error) {
      toast.error('Помилка при оновленні')
      return
    }
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o)))
    setEditingOrderId(null)
    toast.success('Статус оновлено')
  }

  const openCreatePost = () => {
    setPostForm(makePostTemplate())
    setPostFormOpen(true)
  }

  const openEditPost = (post: BlogPost) => {
    setPostForm({
      id: post.id,
      slug: post.slug,
      title: post.title,
      subtitle: post.subtitle || '',
      excerpt: post.excerpt,
      content: post.content,
      image: post.image,
      category: post.category,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
      author: post.author,
      read_time: post.read_time,
      published: post.published,
      gallery: Array.isArray(post.gallery) ? post.gallery.join(', ') : '',
    })
    setPostFormOpen(true)
  }

  const handleSavePost = async () => {
    const title = postForm.title.trim()
    const excerpt = postForm.excerpt.trim()
    const content = postForm.content.trim()
    const image = postForm.image.trim()
    if (!title || !excerpt || !content || !image) {
      toast.error('Заповніть обовʼязкові поля: заголовок, вступ, контент, картинка')
      return
    }

    const slugBase = (postForm.slug || title).trim()
    const slug = slugify(slugBase)
    if (!slug) {
      toast.error('Некоректний slug. Використайте латиницю або цифри.')
      return
    }

    const payload = {
      slug,
      title,
      subtitle: postForm.subtitle.trim() || null,
      excerpt,
      content,
      image,
      category: postForm.category.trim() || 'Поради',
      tags: postForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      author: postForm.author.trim() || 'Команда Broiderie',
      read_time: postForm.read_time.trim() || '5 хв',
      published: postForm.published,
      gallery: postForm.gallery.split(',').map(g => g.trim()).filter(Boolean),
    }

    setPostSaving(true)
    if (postForm.id) {
      const { data, error } = await updatePost(postForm.id, payload)
      setPostSaving(false)
      if (error || !data) {
        toast.error(error?.message || 'Не вдалося оновити статтю')
        return
      }
      setAdminPosts(prev => prev.map(p => (p.id === postForm.id ? (data as BlogPost) : p)))
      toast.success('Статтю оновлено')
    } else {
      const { data, error } = await createPost(payload)
      setPostSaving(false)
      if (error || !data) {
        toast.error(error?.message || 'Не вдалося створити статтю')
        return
      }
      setAdminPosts(prev => [data as BlogPost, ...prev])
      toast.success('Статтю створено')
    }

    setPostFormOpen(false)
  }

  const handleDeletePost = async (post: BlogPost) => {
    const ok = window.confirm(`Видалити статтю "${post.title}"?`)
    if (!ok) return

    const { error } = await deletePost(post.id)
    if (error) {
      toast.error(error.message || 'Не вдалося видалити статтю')
      return
    }
    setAdminPosts(prev => prev.filter(p => p.id !== post.id))
    toast.success('Статтю видалено')
  }

  useEffect(() => {
    if (!user || profile?.role !== 'admin') return
    let cancelled = false

    const loadAdminData = async () => {
      const getOrderItemsCount = (rawItems: unknown): number => {
        if (Array.isArray(rawItems)) return rawItems.length
        if (typeof rawItems !== 'string') return 0
        try {
          const parsed = JSON.parse(rawItems)
          return Array.isArray(parsed) ? parsed.length : 0
        } catch {
          return 0
        }
      }

      setLoadingData(true)
      const [ordersRes, reviewsRes, productsRes, postsRes, convsRes, profilesRes] = await Promise.all([
        getAllOrders(), 
        getAllReviews(), 
        getAllProducts(), 
        getAllPosts(),
        getAllConversations(),
        getAllProfiles(),
      ])
      if (cancelled) return

      const profilesMap = new Map(
        ((profilesRes.data as UserProfile[] | null) || []).map(profileItem => [profileItem.id, profileItem])
      )

      if (!profilesRes.error && profilesRes.data) {
        setProfilesData(profilesRes.data as UserProfile[])
      }

      if (!ordersRes.error && ordersRes.data) {
        const mapped = ordersRes.data.map(o => ({
          id: o.id,
          user_id: (o.user_id as string | undefined) || null,
          client:
            profilesMap.get((o.user_id as string) || '')?.full_name ||
            (o.full_name as string) ||
            (o.phone as string) ||
            (o.email as string) ||
            'Клієнт',
          email:
            profilesMap.get((o.user_id as string) || '')?.email ||
            (o.email as string) ||
            '-',
          date: new Date(o.created_at).toLocaleDateString('uk-UA'),
          total: Number(o.total) || 0,
          status: (o.status as string) || 'pending',
          items: getOrderItemsCount(o.items),
          delivery_method: (o.delivery_method as string) || '',
          notes: (o.notes as string) || '',
          payment_method: (o.payment_method as string) || '',
        }))
        setOrders(mapped)
      }

      if (!reviewsRes.error && reviewsRes.data) {
        setReviews(reviewsRes.data.map(r => ({
          id: r.id,
          author: r.author || profilesMap.get((r.user_id as string) || '')?.full_name || 'Клієнт',
          rating: r.rating,
          text: r.text,
          created_at: r.created_at,
          approved: r.approved,
        })))
      }

      if (!productsRes.error && productsRes.data) {
        setAdminProducts(productsRes.data as Product[])
      }

      if (!postsRes.error && postsRes.data) {
        setAdminPosts(postsRes.data as BlogPost[])
      }

      if (!convsRes.error && convsRes.data) {
        setConversations(convsRes.data)

        const allMessages = await Promise.all(
          convsRes.data.map(async (conversation) => {
            const { data } = await getConversationMessages(conversation.id)
            return ((data as Array<Record<string, unknown>> | null) || [])
              .filter(message => message.sender_type !== 'admin')
              .map(message => ({
                source: 'chat' as const,
                text: `${conversation.subject || ''} ${String(message.content || '')}`.trim(),
                meta: `${conversation.guest_email || 'Користувач'} · чат #${conversation.id}`,
              }))
          })
        )

        if (!cancelled) {
          setAllChatSignals(allMessages.flat())
        }
      }

      const failedSections = [
        ['замовлення', ordersRes.error],
        ['відгуки', reviewsRes.error],
        ['товари', productsRes.error],
        ['блог', postsRes.error],
        ['чати', convsRes.error],
        ['профілі', profilesRes.error],
      ]
        .filter(([, err]) => Boolean(err))
        .map(([label]) => label)

      if (failedSections.length > 0) {
        toast.error(`Не вдалося завантажити: ${failedSections.join(', ')}`)
      }

      setLoadingData(false)
    }

    void loadAdminData()
    return () => { cancelled = true }
  }, [user, profile?.role])

  useEffect(() => {
    setAdminProfileForm({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      city: profile?.city || '',
      birthday: profile?.birthday || '',
    })
  }, [profile?.birthday, profile?.city, profile?.full_name, profile?.phone])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(ADMIN_PREFS_KEY, JSON.stringify(adminPreferences))
  }, [adminPreferences])

  if (loading) return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t2)' }}>Завантаження...</div>
  if (!user) return <Navigate to="/auth" />
  if (profile?.role !== 'admin') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t2)' }}>
        Немає доступу до адмін-панелі.
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', alignItems: 'stretch', minHeight: '100vh', background: 'var(--b2)', position: 'relative', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{ width: 240, background: '#1a1612', flexShrink: 0, display: 'flex', flexDirection: 'column', alignSelf: 'stretch', minHeight: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0 admin-sidebar-orn" style={{ opacity: 0.28, pointerEvents: 'none' }} />
        <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(201,169,110,0.15)', marginBottom: 12 }}>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, letterSpacing: 3, color: 'var(--gold-l)', marginBottom: 4 }}>Broiderie</div>
          <span style={{ fontSize: 9, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--gold)' }}>Admin Panel</span>
        </div>
        <nav style={{ flex: 1, padding: '8px 0' }}>
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} onClick={() => setTab(item.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 24px', width: '100%', background: 'none', border: 'none', borderLeft: `2px solid ${tab === item.id ? 'var(--gold)' : 'transparent'}`, color: tab === item.id ? 'var(--gold-l)' : 'rgba(240,235,224,0.38)', fontSize: 13, textAlign: 'left', backgroundColor: tab === item.id ? 'rgba(201,169,110,0.1)' : 'transparent' }}>
                <Icon size={16} style={{ color: tab === item.id ? 'var(--gold-l)' : 'rgba(201,169,110,0.68)', flexShrink: 0 }} />
                {item.label}
              </button>
            )
          })}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '13px 24px',
              width: '100%',
              borderTop: '1px solid rgba(201,169,110,0.12)',
              marginTop: 10,
              color: 'rgba(240,235,224,0.45)',
              fontSize: 13,
              textAlign: 'left',
            }}
          >
            <ArrowLeft size={16} style={{ color: 'rgba(201,169,110,0.7)', flexShrink: 0 }} />
            До сайту
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '13px 24px',
              width: '100%',
              background: 'none',
              border: 'none',
              borderTop: '1px solid rgba(201,169,110,0.08)',
              color: 'rgba(240,235,224,0.52)',
              fontSize: 13,
              textAlign: 'left',
            }}
          >
            <LogOut size={16} style={{ color: 'rgba(201,169,110,0.72)', flexShrink: 0 }} />
            Вийти
          </button>
        </nav>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: 36, overflow: 'auto', position: 'relative' }}>
        <div className="absolute inset-0 admin-content-grid" style={{ opacity: 0.28, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
          {[
            { icon: TrendingUp, label: 'Дохід', value: `₴ ${dashboardMetrics.totalRevenue.toLocaleString('uk-UA')}`, chg: `${dashboardMetrics.averageOrderValue.toLocaleString('uk-UA', { maximumFractionDigits: 0 })} ₴`, col: 'var(--sage)' },
            { icon: ShoppingBag, label: 'Замовлення', value: String(dashboardMetrics.totalOrders), chg: `${dashboardMetrics.openChats} чатів`, col: 'var(--gold)' },
            { icon: Users, label: 'Клієнти', value: dashboardMetrics.totalCustomers.toLocaleString('uk-UA'), chg: `${profilesData.filter(p => p.total_orders > 0).length} активних`, col: 'var(--sage)' },
            { icon: Star, label: 'Відгуки', value: String(dashboardMetrics.totalReviews), chg: `${dashboardMetrics.lowRatedReviews} проблемних`, col: 'var(--gold)' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--b1)', border: '1px solid var(--bd)', padding: 20, position: 'relative' }}>
              <div style={{ width: 40, height: 40, background: '#1a1612', color: 'var(--gold-l)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <s.icon size={18} />
              </div>
              <p style={{ fontSize: 11, letterSpacing: 1, color: 'var(--t2)', marginBottom: 5 }}>{s.label}</p>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, color: 'var(--t0)', lineHeight: 1 }}>{s.value}</p>
              <span style={{ position: 'absolute', top: 16, right: 16, fontSize: 11, color: s.col }}>{s.chg}</span>
            </div>
          ))}
        </div>

        {/* Tab nav */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--bd)', marginBottom: 28 }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              style={{ background: 'none', border: 'none', borderBottom: `2px solid ${tab === item.id ? 'var(--gold)' : 'transparent'}`, padding: '10px 20px', marginBottom: -1, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: tab === item.id ? 'var(--t0)' : 'var(--t2)', cursor: 'none' }}>
              {item.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

            {/* PRODUCTS */}
            {tab === 'products' && (
              <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--bd)', padding: '9px 14px', flex: 1, maxWidth: 360 }}>
                    <Search size={14} style={{ color: 'var(--t2)' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Пошук..." style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: 'var(--t0)', fontFamily: 'Jost, sans-serif', flex: 1 }} />
                  </div>
                  <button onClick={openCreateProduct} className="btn-dark btn-sm flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Plus size={14} /> Додати товар
                  </button>
                </div>

                {productFormOpen && (
                  <div style={{ border: '1px solid var(--bd)', background: 'var(--b1)', padding: 20, marginBottom: 20 }}>
                    <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 12 }}>
                      {productForm.id ? 'Редагування товару' : 'Додавання нового товару'}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginBottom: 12 }}>
                      <input value={productForm.name_uk} onChange={e => setProductForm(prev => ({ ...prev, name_uk: e.target.value, slug: prev.id ? prev.slug : slugify(e.target.value) }))} placeholder="Назва (укр)" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.slug} onChange={e => setProductForm(prev => ({ ...prev, slug: slugify(e.target.value) }))} placeholder="slug" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.name} onChange={e => setProductForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Назва (eng)" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.subtitle} onChange={e => setProductForm(prev => ({ ...prev, subtitle: e.target.value }))} placeholder="Підзаголовок" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input type="number" value={productForm.price} onChange={e => setProductForm(prev => ({ ...prev, price: Number(e.target.value) }))} placeholder="Ціна" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input type="number" value={productForm.old_price || ''} onChange={e => setProductForm(prev => ({ ...prev, old_price: e.target.value ? Number(e.target.value) : 0 }))} placeholder="Стара ціна" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.category} onChange={e => setProductForm(prev => ({ ...prev, category: e.target.value }))} placeholder="Категорія" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.subcategory} onChange={e => setProductForm(prev => ({ ...prev, subcategory: e.target.value }))} placeholder="Підкатегорія" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.material} onChange={e => setProductForm(prev => ({ ...prev, material: e.target.value }))} placeholder="Матеріал" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.technique} onChange={e => setProductForm(prev => ({ ...prev, technique: e.target.value }))} placeholder="Техніка" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.origin} onChange={e => setProductForm(prev => ({ ...prev, origin: e.target.value }))} placeholder="Походження" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.weight} onChange={e => setProductForm(prev => ({ ...prev, weight: e.target.value }))} placeholder="Вага" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.size} onChange={e => setProductForm(prev => ({ ...prev, size: e.target.value }))} placeholder="Розмір" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input type="number" value={productForm.stock_count} onChange={e => setProductForm(prev => ({ ...prev, stock_count: Number(e.target.value) }))} placeholder="Кількість в наявності" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                    </div>

                    <textarea value={productForm.description} onChange={e => setProductForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Короткий опис" rows={2} style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 10, resize: 'vertical' }} />
                    <textarea value={productForm.description_long} onChange={e => setProductForm(prev => ({ ...prev, description_long: e.target.value }))} placeholder="Розширений опис" rows={4} style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 10, resize: 'vertical' }} />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginBottom: 12 }}>
                      <input value={productForm.tags} onChange={e => setProductForm(prev => ({ ...prev, tags: e.target.value }))} placeholder="Теги через кому" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.color_options} onChange={e => setProductForm(prev => ({ ...prev, color_options: e.target.value }))} placeholder="Кольори через кому" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={productForm.video} onChange={e => setProductForm(prev => ({ ...prev, video: e.target.value }))} placeholder="URL відео" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <div></div>
                    </div>

                    <p style={{ color: 'var(--t2)', fontSize: 12, marginBottom: 12 }}>
                      <strong>Зображення:</strong> Завантажите файл <strong>АБО</strong> вставте URL через кому
                    </p>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, border: '1px solid var(--bd)', background: 'var(--b0)', padding: '10px 12px' }}>
                      <label
                        htmlFor="product-image-upload"
                        style={{
                          width: 130,
                          minWidth: 130,
                          height: 38,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid var(--bd)',
                          color: 'var(--t0)',
                          fontSize: 14,
                          background: 'var(--b1)',
                          cursor: 'pointer',
                        }}
                      >
                        Вибрати файл
                      </label>
                      <input
                        id="product-image-upload"
                        type="file"
                        accept="image/*"
                        onChange={e => setProductImageFile(e.target.files?.[0] || null)}
                        style={{ display: 'none' }}
                      />
                      <span
                        title={productImageFile?.name || 'Файл не вибрано'}
                        style={{
                          color: productImageFile ? 'var(--gold)' : 'var(--t2)',
                          fontSize: 14,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100%',
                          flex: 1,
                        }}
                      >
                        {productImageFile ? `✓ ${productImageFile.name}` : 'Файл не вибрано'}
                      </span>
                    </div>
                    <textarea value={productForm.images} onChange={e => setProductForm(prev => ({ ...prev, images: e.target.value }))} placeholder="URL зображень через кому" rows={2} style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 12, resize: 'vertical' }} />

                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)', fontSize: 12 }}>
                        <input type="checkbox" checked={productForm.in_stock} onChange={e => setProductForm(prev => ({ ...prev, in_stock: e.target.checked }))} /> В наявності
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)', fontSize: 12 }}>
                        <input type="checkbox" checked={productForm.is_new} onChange={e => setProductForm(prev => ({ ...prev, is_new: e.target.checked }))} /> Новинка
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)', fontSize: 12 }}>
                        <input type="checkbox" checked={productForm.is_bestseller} onChange={e => setProductForm(prev => ({ ...prev, is_bestseller: e.target.checked }))} /> Бестселер
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)', fontSize: 12 }}>
                        <input type="checkbox" checked={productForm.is_limited} onChange={e => setProductForm(prev => ({ ...prev, is_limited: e.target.checked }))} /> Обмежена серія
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => void handleSaveProduct()} disabled={productSaving} className="btn-dark btn-sm">
                        {productSaving ? 'Збереження...' : (productForm.id ? 'Оновити' : 'Створити')}
                      </button>
                      <button onClick={() => setProductFormOpen(false)} className="btn-outline btn-sm">Скасувати</button>
                    </div>
                  </div>
                )}

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {['Фото', 'Назва', 'Категорія', 'Ціна', 'Статус', 'Рейтинг', 'Дії'].map(h => (
                          <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 10, letterSpacing: 2.5, textTransform: 'uppercase', color: 'var(--t2)', borderBottom: '1px solid var(--bd)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map(p => (
                        <tr key={p.id} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--b1)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                            <img src={p.images?.[0] || noImagePlaceholder} alt="" style={{ width: 44, height: 58, objectFit: 'cover' }} loading="lazy" />
                          </td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                            <p style={{ fontSize: 14, color: 'var(--t0)', marginBottom: 2 }}>{p.name_uk}</p>
                            <p style={{ fontSize: 11, color: 'var(--t2)' }}>{p.technique}</p>
                          </td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                            <span style={{ border: '1px solid var(--bd)', padding: '3px 10px', fontSize: 11, letterSpacing: 1, color: 'var(--t2)' }}>{p.category}</span>
                          </td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)', fontSize: 14, color: 'var(--t0)' }}>{p.price.toLocaleString()} ₴</td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                            <span className={`badge ${p.in_stock ? 'badge-status-ok' : 'badge-status-err'}`}>{p.in_stock ? 'В наявності' : 'Немає'}</span>
                          </td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)', color: 'var(--gold)', fontSize: 13 }}>★ {p.rating}</td>
                          <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => openEditProduct(p)} style={{ width: 32, height: 32, border: '1px solid var(--bd)', background: 'none', color: 'var(--t0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Edit size={13} /></button>
                              <button
                                onClick={() => void handleToggleProductVisibility(p)}
                                title={p.in_stock ? 'Сховати товар' : 'Показати товар'}
                                style={{ width: 32, height: 32, border: '1px solid var(--bd)', background: 'none', color: p.in_stock ? 'var(--t0)' : 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              >
                                {p.in_stock ? <EyeOff size={13} /> : <Eye size={13} />}
                              </button>
                              <button
                                onClick={() => void handleDeleteProduct(p)}
                                title="Видалити товар"
                                aria-label="Видалити товар"
                                style={{
                                  width: 32,
                                  height: 32,
                                  padding: 0,
                                  border: '1px solid rgba(217,108,108,.35)',
                                  borderRadius: 999,
                                  background: 'rgba(217,108,108,.08)',
                                  color: 'var(--rose)',
                                  display: 'grid',
                                  placeItems: 'center',
                                  lineHeight: 0
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 300, color: 'var(--t0)', marginBottom: 24 }}>Замовлення</h3>
                {loadingData && <p style={{ color: 'var(--t2)', fontSize: 12, marginBottom: 12 }}>Оновлюємо дані...</p>}
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr>
                    {['ID', 'Клієнт', 'Дата', 'Сума', 'Товарів', 'Статус', 'Дії'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 10, letterSpacing: 2.5, textTransform: 'uppercase', color: 'var(--t2)', borderBottom: '1px solid var(--bd)' }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--b1)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)', fontFamily: 'Cormorant Garamond, serif', fontSize: 17, color: 'var(--t0)' }}>{o.id}</td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                          <p style={{ fontSize: 13, color: 'var(--t0)' }}>{o.client}</p>
                          <p style={{ fontSize: 11, color: 'var(--t2)' }}>{o.email}</p>
                        </td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)', fontSize: 13, color: 'var(--t2)' }}>{o.date}</td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)', fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: 'var(--t0)' }}>{o.total.toLocaleString()} ₴</td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)', fontSize: 13, color: 'var(--t2)' }}>{o.items}</td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                          {editingOrderId === o.id ? (
                            <select
                              value={editingOrder?.status || o.status}
                              onChange={e => void updateOrderStatusHandler(o.id, e.target.value)}
                              style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '4px 8px', color: 'var(--t0)', fontSize: 12 }}
                            >
                              <option value="pending">Очікується</option>
                              <option value="confirmed">Підтверджено</option>
                              <option value="processing">Обробляється</option>
                              <option value="shipped">В дорозі</option>
                              <option value="delivered">Доставлено</option>
                              <option value="cancelled">Скасовано</option>
                            </select>
                          ) : (
                            <span className={`badge ${statusBadge[o.status as keyof typeof statusBadge]}`}>{statusLabel[o.status as keyof typeof statusLabel]}</span>
                          )}
                        </td>
                        <td style={{ padding: '14px', borderBottom: '1px solid rgba(201,169,110,0.1)' }}>
                          <button onClick={() => setEditingOrderId(o.id)} style={{ width: 32, height: 32, border: '1px solid var(--bd)', background: 'none', color: 'var(--t0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Edit size={13} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* REVIEWS */}
            {tab === 'reviews' && (
              <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 300, color: 'var(--t0)', marginBottom: 24 }}>Модерація відгуків</h3>
                {loadingData && <p style={{ color: 'var(--t2)', fontSize: 12, marginBottom: 12 }}>Оновлюємо дані...</p>}
                <div style={{ display: 'grid', gap: 12 }}>
                  {reviews.map((r) => (
                    <div key={r.id} style={{ border: '1px solid var(--bd)', background: 'var(--b1)', padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                        <p style={{ fontSize: 13, color: 'var(--t0)' }}>
                          {r.author} · ★ {r.rating}
                        </p>
                        <span className={`badge ${r.approved ? 'badge-status-ok' : 'badge-status-warn'}`}>{r.approved ? 'Схвалено' : 'На модерації'}</span>
                      </div>
                      <p style={{ color: 'var(--t2)', fontSize: 13, lineHeight: 1.5, marginBottom: 10 }}>{r.text}</p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn-dark btn-sm" onClick={() => void handleApproveReview(r.id, true)}>Схвалити</button>
                        <button className="btn-outline btn-sm" onClick={() => void handleApproveReview(r.id, false)}>Відхилити</button>
                        <button className="btn-outline btn-sm" style={{ color: 'var(--rose)', borderColor: 'rgba(217,108,108,.35)' }} onClick={() => void handleDeleteReview(r.id)}>Видалити</button>
                      </div>
                    </div>
                  ))}
                  {!loadingData && reviews.length === 0 && (
                    <p style={{ color: 'var(--t2)', fontSize: 13 }}>Відгуків поки немає.</p>
                  )}
                </div>
              </div>
            )}

            {/* BLOG */}
            {tab === 'blog' && (
              <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 300, color: 'var(--t0)' }}>Публікації</h3>
                  <button onClick={openCreatePost} className="btn-dark btn-sm flex items-center gap-2" style={{ display: 'flex', gap: 8 }}><Plus size={14} /> Нова стаття</button>
                </div>
                {postFormOpen && (
                  <div style={{ border: '1px solid var(--bd)', background: 'var(--b1)', padding: 16, marginBottom: 16 }}>
                    <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 10 }}>
                      {postForm.id ? 'Редагування статті' : 'Нова стаття (шаблон)'}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginBottom: 10 }}>
                      <input value={postForm.title} onChange={e => setPostForm(prev => ({ ...prev, title: e.target.value, slug: prev.id ? prev.slug : slugify(e.target.value) }))} placeholder="Заголовок" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.slug} onChange={e => setPostForm(prev => ({ ...prev, slug: slugify(e.target.value) }))} placeholder="slug" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.subtitle} onChange={e => setPostForm(prev => ({ ...prev, subtitle: e.target.value }))} placeholder="Підзаголовок" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.category} onChange={e => setPostForm(prev => ({ ...prev, category: e.target.value }))} placeholder="Категорія" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.read_time} onChange={e => setPostForm(prev => ({ ...prev, read_time: e.target.value }))} placeholder="Час читання" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.author} onChange={e => setPostForm(prev => ({ ...prev, author: e.target.value }))} placeholder="Автор" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                    </div>
                    <input value={postForm.image} onChange={e => setPostForm(prev => ({ ...prev, image: e.target.value }))} placeholder="URL обкладинки" style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 10 }} />
                    <textarea value={postForm.excerpt} onChange={e => setPostForm(prev => ({ ...prev, excerpt: e.target.value }))} placeholder="Короткий опис" rows={3} style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 10, resize: 'vertical' }} />
                    <textarea value={postForm.content} onChange={e => setPostForm(prev => ({ ...prev, content: e.target.value }))} placeholder="Контент (можна с ## заголовками)" rows={9} style={{ width: '100%', background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', marginBottom: 10, resize: 'vertical' }} />
                    <p style={{ color: 'var(--t2)', fontSize: 11, marginBottom: 10 }}>
                      Підтримка блоків: ## Заголовок, ### Підзаголовок, списки (- або 1), цитата (&gt;), note (:::note ... :::), зображення ([image] URL), розділювач (---).
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginBottom: 12 }}>
                      <input value={postForm.tags} onChange={e => setPostForm(prev => ({ ...prev, tags: e.target.value }))} placeholder="Теги через кому" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                      <input value={postForm.gallery} onChange={e => setPostForm(prev => ({ ...prev, gallery: e.target.value }))} placeholder="Gallery URL через кому" style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)' }} />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--t2)', fontSize: 12, marginBottom: 12 }}>
                      <input type="checkbox" checked={postForm.published} onChange={e => setPostForm(prev => ({ ...prev, published: e.target.checked }))} /> Опублікувати одразу
                    </label>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => void handleSavePost()} disabled={postSaving} className="btn-dark btn-sm">
                        {postSaving ? 'Збереження...' : (postForm.id ? 'Оновити' : 'Створити')}
                      </button>
                      <button onClick={() => setPostFormOpen(false)} className="btn-outline btn-sm">Скасувати</button>
                    </div>
                  </div>
                )}
                {adminPosts.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--bd)' }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <img src={p.image} alt="" style={{ width: 56, height: 40, objectFit: 'cover' }} loading="lazy" />
                      <div>
                        <p style={{ fontSize: 14, color: 'var(--t0)', marginBottom: 2 }}>{p.title}</p>
                        <p style={{ fontSize: 11, color: 'var(--t2)' }}>{p.category} · {p.read_time}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className={`badge ${p.published ? 'badge-status-ok' : 'badge-status-err'}`}>{p.published ? 'Опублікована' : 'Чернетка'}</span>
                      <button onClick={() => openEditPost(p)} style={{ width: 32, height: 32, border: '1px solid var(--bd)', background: 'none', color: 'var(--t0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Edit size={13} /></button>
                      <button onClick={() => void handleDeletePost(p)} style={{ width: 32, height: 32, border: '1px solid var(--bd)', background: 'none', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CHATS */}
            {tab === 'chats' && (
              <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, height: 'calc(100vh - 300px)' }}>
                {/* Sidebar - Conversations list */}
                <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', borderRadius: 2, overflowY: 'auto' }}>
                  <div style={{ padding: 16, borderBottom: '1px solid var(--bd)' }}>
                    <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 8 }}>Чаты</p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => loadConversations()} style={{ flex: 1, padding: '6px 10px', fontSize: 11, background: 'var(--gold)', color: '#1a1612', border: 'none', cursor: 'pointer' }}>Оновити</button>
                    </div>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    {/* Users conversations */}
                    <div style={{ padding: '12px 16px', fontSize: 10, letterSpacing: 1, color: 'var(--t2)', textTransform: 'uppercase' }}>Зареєстровані</div>
                    {conversations.filter(c => c.user_id).map(c => (
                      <button
                        key={c.id}
                        onClick={() => void selectConversation(c.id)}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          textAlign: 'left',
                          background: selectedConversation === c.id ? 'var(--b1)' : 'none',
                          border: 'none',
                          borderLeft: selectedConversation === c.id ? `2px solid var(--gold)` : '2px solid transparent',
                          color: selectedConversation === c.id ? 'var(--t0)' : 'var(--t2)',
                          fontSize: 13,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{c.subject}</div>
                        <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 2 }}>{c.guest_email || 'Користувач'}</div>
                      </button>
                    ))}

                    {/* Guest conversations */}
                    <div style={{ padding: '12px 16px', fontSize: 10, letterSpacing: 1, color: 'var(--t2)', textTransform: 'uppercase', marginTop: 12 }}>Гості</div>
                    {conversations.filter(c => !c.user_id).map(c => (
                      <button
                        key={c.id}
                        onClick={() => void selectConversation(c.id)}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          textAlign: 'left',
                          background: selectedConversation === c.id ? 'var(--b1)' : 'none',
                          border: 'none',
                          borderLeft: selectedConversation === c.id ? `2px solid var(--gold)` : '2px solid transparent',
                          color: selectedConversation === c.id ? 'var(--t0)' : 'var(--t2)',
                          fontSize: 13,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{c.subject}</div>
                        <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 2 }}>{c.guest_email} ({c.guest_name})</div>
                      </button>
                    ))}

                    {conversations.length === 0 && (
                      <div style={{ padding: '16px', color: 'var(--t2)', fontSize: 12, textAlign: 'center' }}>Чатів нема</div>
                    )}
                  </div>
                </div>

                {/* Main - Chat view */}
                {selectedConversation ? (
                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', display: 'flex', flexDirection: 'column' }}>
                    {/* Chat header */}
                    {conversations.find(c => c.id === selectedConversation) && (
                      <div style={{ padding: 16, borderBottom: '1px solid var(--bd)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            <p style={{ fontSize: 16, color: 'var(--t0)', fontWeight: 600, marginBottom: 4 }}>
                              {conversations.find(c => c.id === selectedConversation)?.subject}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--t2)' }}>
                              {conversations.find(c => c.id === selectedConversation)?.guest_email || 'Користувач'}
                            </p>
                          </div>
                          <select
                            value={conversations.find(c => c.id === selectedConversation)?.status || 'open'}
                            onChange={e => void updateConversation(selectedConversation, { status: e.target.value })}
                            style={{ background: 'var(--b1)', border: '1px solid var(--bd)', padding: '6px 10px', color: 'var(--t0)', fontSize: 12 }}
                          >
                            <option value="open">Відкритий</option>
                            <option value="resolved">Вирішено</option>
                            <option value="closed">Закрито</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {conversationMessages.map(msg => (
                        <div
                          key={msg.id}
                          style={{
                            alignSelf: msg.sender_type === 'admin' ? 'flex-end' : 'flex-start',
                            maxWidth: '70%',
                            background: msg.sender_type === 'admin' ? 'var(--gold)' : 'var(--b1)',
                            color: msg.sender_type === 'admin' ? '#1a1612' : 'var(--t0)',
                            padding: '10px 14px',
                            borderRadius: 2,
                          }}
                        >
                          <p style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>
                            {msg.sender_name} · {new Date(msg.created_at).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p style={{ fontSize: 13, lineHeight: 1.4 }}>{msg.content}</p>
                        </div>
                      ))}
                    </div>

                    {/* Input */}
                    <div style={{ padding: 16, borderTop: '1px solid var(--bd)', display: 'flex', gap: 10 }}>
                      <textarea
                        value={messageText}
                        onChange={e => setMessageText(e.target.value)}
                        placeholder="Введіть повідомлення..."
                        rows={2}
                        style={{ flex: 1, background: 'var(--b1)', border: '1px solid var(--bd)', padding: '10px 12px', color: 'var(--t0)', resize: 'none' }}
                      />
                      <button
                        onClick={() => void sendChatMessage()}
                        disabled={sendingMessage || !messageText.trim()}
                        style={{
                          padding: '10px 16px',
                          background: 'var(--gold)',
                          color: '#1a1612',
                          border: 'none',
                          cursor: sendingMessage || !messageText.trim() ? 'default' : 'pointer',
                          opacity: sendingMessage || !messageText.trim() ? 0.6 : 1,
                        }}
                      >
                        {sendingMessage ? 'Надсилання...' : 'Надіслати'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t2)' }}>
                    <p>Виберіть чат для перегляду</p>
                  </div>
                )}
              </div>
            )}

            {/* ANALYTICS */}
            {tab === 'analytics' && (
              <div style={{ display: 'grid', gap: 20 }}>
                <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, color: 'var(--t0)', marginBottom: 6 }}>Аналітика проблем і заперечень</h3>
                      <p style={{ fontSize: 13, color: 'var(--t2)' }}>Збирається з відгуків, скасованих замовлень і чатів клієнтів.</p>
                    </div>
                    <div className="badge badge-hot">{analyticsSummary.totalSignals} сигналів</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
                    {analyticsSummary.categories.slice(0, 6).map((category) => (
                      <div key={category.key} style={{ border: '1px solid var(--bd)', background: 'var(--b1)', padding: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                          <p style={{ fontSize: 14, color: 'var(--t0)' }}>{category.label}</p>
                          <span style={{ fontSize: 22, color: 'var(--gold)', fontFamily: 'Cormorant Garamond, serif' }}>{category.count}</span>
                        </div>
                        {category.examples.length > 0 ? category.examples.map((example, index) => (
                          <div key={`${category.key}-${index}`} style={{ marginTop: 8, paddingTop: 8, borderTop: index === 0 ? '1px solid rgba(201,169,110,0.12)' : '1px solid rgba(201,169,110,0.08)' }}>
                            <p style={{ fontSize: 11, color: 'var(--gold)', marginBottom: 4 }}>{example.meta}</p>
                            <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.5 }}>{example.text.slice(0, 110)}{example.text.length > 110 ? '...' : ''}</p>
                          </div>
                        )) : (
                          <p style={{ fontSize: 12, color: 'var(--t2)' }}>Сигналів поки немає.</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                      <TriangleAlert size={16} style={{ color: 'var(--gold)' }} />
                      <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase' }}>Що варто виправити в першу чергу</p>
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      {analyticsSummary.recommendations.length > 0 ? analyticsSummary.recommendations.map((recommendation, index) => (
                        <div key={index} style={{ border: '1px solid var(--bd)', background: 'var(--b1)', padding: 14 }}>
                          <p style={{ fontSize: 13, color: 'var(--t0)', lineHeight: 1.6 }}>{recommendation}</p>
                        </div>
                      )) : (
                        <p style={{ fontSize: 13, color: 'var(--t2)' }}>Ще недостатньо даних для рекомендацій.</p>
                      )}
                    </div>
                  </div>

                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                      <MessageSquareWarning size={16} style={{ color: 'var(--gold)' }} />
                      <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase' }}>Інші сигнали</p>
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      {analyticsSummary.uncategorized.length > 0 ? analyticsSummary.uncategorized.map((signal, index) => (
                        <div key={index} style={{ borderBottom: '1px solid rgba(201,169,110,0.12)', paddingBottom: 10 }}>
                          <p style={{ fontSize: 11, color: 'var(--gold)', marginBottom: 4 }}>{signal.meta}</p>
                          <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.5 }}>{signal.text.slice(0, 120)}{signal.text.length > 120 ? '...' : ''}</p>
                        </div>
                      )) : (
                        <p style={{ fontSize: 13, color: 'var(--t2)' }}>Всі сигнали розкладено по основних категоріях.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DASHBOARD */}
            {tab === 'dashboard' && (
              <div style={{ display: 'grid', gap: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 20 }}>
                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, color: 'var(--t0)', marginBottom: 10 }}>Огляд бізнесу</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
                      {[
                        { label: 'Середній чек', value: `${dashboardMetrics.averageOrderValue.toLocaleString('uk-UA', { maximumFractionDigits: 0 })} ₴` },
                        { label: 'Відкриті чати', value: String(dashboardMetrics.openChats) },
                        { label: 'Приховані товари', value: String(dashboardMetrics.hiddenProducts) },
                        { label: 'Низькі оцінки', value: String(dashboardMetrics.lowRatedReviews) },
                      ].map((item) => (
                        <div key={item.label} style={{ background: 'var(--b1)', border: '1px solid var(--bd)', padding: 16 }}>
                          <p style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--t2)', textTransform: 'uppercase', marginBottom: 6 }}>{item.label}</p>
                          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 30, fontWeight: 300, color: 'var(--t0)' }}>{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 28 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <BarChart3 size={16} style={{ color: 'var(--gold)' }} />
                      <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--gold)', textTransform: 'uppercase' }}>Головні болі клієнтів</p>
                    </div>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {analyticsSummary.categories.slice(0, 4).map((category) => (
                        <div key={category.key}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span style={{ fontSize: 13, color: 'var(--t0)' }}>{category.label}</span>
                            <span style={{ fontSize: 12, color: 'var(--gold)' }}>{category.count}</span>
                          </div>
                          <div style={{ height: 6, background: 'var(--b1)', border: '1px solid rgba(201,169,110,0.14)' }}>
                            <div style={{ width: `${analyticsSummary.totalSignals ? Math.min(100, (category.count / analyticsSummary.totalSignals) * 100) : 0}%`, height: '100%', background: 'var(--gold)' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                    <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, color: 'var(--t0)', marginBottom: 14 }}>Останні замовлення</h4>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {orders.slice(0, 5).map((order) => (
                        <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid rgba(201,169,110,0.12)', paddingBottom: 12 }}>
                          <div>
                            <p style={{ fontSize: 14, color: 'var(--t0)' }}>{order.client}</p>
                            <p style={{ fontSize: 11, color: 'var(--t2)' }}>{order.id} · {order.date}</p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: 'var(--t0)' }}>{order.total.toLocaleString('uk-UA')} ₴</p>
                            <span className={`badge ${statusBadge[order.status as keyof typeof statusBadge] || 'badge-status-warn'}`}>{statusLabel[order.status as keyof typeof statusLabel] || order.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 24 }}>
                    <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, fontWeight: 300, color: 'var(--t0)', marginBottom: 14 }}>Клієнтські сигнали</h4>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {[...analyticsSummary.categories.filter(c => c.count > 0).slice(0, 3), ...analyticsSummary.uncategorized.slice(0, 2).map((item, index) => ({ key: `other-${index}`, label: 'Інше', count: 1, examples: [item] }))].slice(0, 5).map((item) => (
                        <div key={item.key} style={{ borderBottom: '1px solid rgba(201,169,110,0.12)', paddingBottom: 12 }}>
                          <p style={{ fontSize: 12, letterSpacing: 1.5, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 6 }}>{item.label}</p>
                          {item.examples[0] ? (
                            <>
                              <p style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 4 }}>{item.examples[0].meta}</p>
                              <p style={{ fontSize: 13, color: 'var(--t0)', lineHeight: 1.5 }}>{item.examples[0].text.slice(0, 120)}{item.examples[0].text.length > 120 ? '...' : ''}</p>
                            </>
                          ) : (
                            <p style={{ fontSize: 13, color: 'var(--t2)' }}>Поки без сигналів.</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {tab === 'settings' && (
              <div style={{ background: 'var(--b0)', border: '1px solid var(--bd)', padding: 30 }}>
                <p style={{ color: 'var(--t2)' }}>Налаштування скоро будуть доступні</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        </div>
      </main>

      {productToDelete && (
        <div
          onClick={() => !deletingProduct && setProductToDelete(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(26, 22, 18, 0.35)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(520px, 100%)',
              background: 'linear-gradient(180deg, var(--b0) 0%, #f5efe4 100%)',
              border: '1px solid var(--bd)',
              boxShadow: '0 18px 44px rgba(38,30,22,0.18)',
              borderRadius: 18,
              padding: '26px 28px',
            }}
          >
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 36, lineHeight: 1, color: 'var(--t0)', marginBottom: 10 }}>
              Видалити товар?
            </p>
            <p style={{ fontSize: 16, color: 'var(--t1)', marginBottom: 24 }}>
              {productToDelete.name_uk}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                onClick={() => setProductToDelete(null)}
                disabled={deletingProduct}
                className="btn-outline btn-sm"
                style={{ minWidth: 146 }}
              >
                Скасувати
              </button>
              <button
                onClick={() => void confirmDeleteProduct()}
                disabled={deletingProduct}
                className="btn-sm"
                style={{
                  minWidth: 146,
                  border: '1px solid rgba(217,108,108,.45)',
                  background: 'rgba(217,108,108,.14)',
                  color: 'var(--rose)',
                  transition: 'all .18s ease',
                  cursor: deletingProduct ? 'default' : 'pointer',
                }}
                onMouseEnter={(e) => {
                  if (deletingProduct) return
                  e.currentTarget.style.background = 'var(--rose)'
                  e.currentTarget.style.color = '#fff'
                  e.currentTarget.style.borderColor = 'var(--rose)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(217,108,108,.14)'
                  e.currentTarget.style.color = 'var(--rose)'
                  e.currentTarget.style.borderColor = 'rgba(217,108,108,.45)'
                }}
              >
                {deletingProduct ? 'Видалення...' : 'Видалити'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
