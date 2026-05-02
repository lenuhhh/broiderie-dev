import { useState, useEffect, useCallback } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/* ── VAPID public key (replace with real key from web-push library) ── */
const VAPID_PUBLIC = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBuyAjqh2bNFMUqwU'

/* ── Utility: convert VAPID key ── */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw     = window.atob(base64)
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)))
}

/* ── Notification type presets ─────────────────────────────────────── */
export interface PushPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  image?: string
  url?: string
  tag?: string
  requireInteraction?: boolean
  actions?: { action: string; title: string }[]
  vibrate?: number[]
  data?: Record<string, unknown>
}

export type NotifCategory =
  | 'orders'      // order status updates
  | 'promo'       // promotions & sales
  | 'wishlist'    // price drops on wishlisted items
  | 'restock'     // back in stock alerts
  | 'new_arrival' // new collection arrivals
  | 'all'

/* ── Store ─────────────────────────────────────────────────────────── */
interface PushStore {
  permission: NotificationPermission | 'unsupported'
  subscription: PushSubscription | null
  categories: Record<NotifCategory, boolean>
  setPermission: (p: NotificationPermission | 'unsupported') => void
  setSubscription: (s: PushSubscription | null) => void
  toggleCategory: (cat: NotifCategory, val: boolean) => void
}

export const usePushStore = create<PushStore>()(
  persist(
    (set) => ({
      permission: 'default',
      subscription: null,
      categories: {
        orders:      true,
        promo:       true,
        wishlist:    true,
        restock:     true,
        new_arrival: false,
        all:         false,
      },
      setPermission:   (permission)   => set({ permission }),
      setSubscription: (subscription) => set({ subscription }),
      toggleCategory:  (cat, val)     => set(s => ({
        categories: { ...s.categories, [cat]: val },
      })),
    }),
    { name: 'broiderie-push' }
  )
)

/* ── Main hook ──────────────────────────────────────────────────────── */
export function usePushNotifications() {
  const { permission, subscription, categories, setPermission, setSubscription, toggleCategory } = usePushStore()
  const [loading, setLoading]   = useState(false)
  const [swReady, setSwReady]   = useState(false)

  const isSupported = typeof window !== 'undefined'
    && 'serviceWorker' in navigator
    && 'PushManager' in window
    && 'Notification' in window

  /* Register SW on mount */
  useEffect(() => {
    if (!isSupported) {
      setPermission('unsupported')
      return
    }
    setPermission(Notification.permission as NotificationPermission)

    navigator.serviceWorker
      .register('/sw.js')
      .then(reg => {
        setSwReady(true)
        return reg.pushManager.getSubscription()
      })
      .then(sub => { if (sub) setSubscription(sub) })
      .catch(() => {})
  }, [isSupported])

  /* Subscribe to push */
  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported || !swReady) return false
    setLoading(true)

    try {
      const perm = await Notification.requestPermission()
      setPermission(perm as NotificationPermission)
      if (perm !== 'granted') return false

      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly:      true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC).buffer as ArrayBuffer,
      })

      setSubscription(sub)

      // Send subscription to server (implement your backend endpoint)
      await fetch('/api/push/subscribe', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ subscription: sub, categories }),
      }).catch(() => {}) // Fail silently — subscription still saved locally

      return true
    } catch {
      return false
    } finally {
      setLoading(false)
    }
  }, [isSupported, swReady, categories])

  /* Unsubscribe */
  const unsubscribe = useCallback(async (): Promise<void> => {
    if (!subscription) return
    setLoading(true)
    try {
      await subscription.unsubscribe()
      await fetch('/api/push/unsubscribe', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ endpoint: subscription.endpoint }),
      }).catch(() => {})
      setSubscription(null)
    } catch {} finally {
      setLoading(false)
    }
  }, [subscription])

  /* Show local notification (for testing / immediate feedback) */
  const showLocal = useCallback(async (payload: PushPayload): Promise<void> => {
    if (permission !== 'granted') return
    const reg = await navigator.serviceWorker.ready
    await reg.showNotification(payload.title, {
      body:               payload.body,
      icon:               payload.icon  || '/icon-192.png',
      badge:              payload.badge || '/badge-72.png',
      tag:                payload.tag || 'broiderie',
      data:               { url: payload.url || '/', ...payload.data },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(payload.image ? { image: payload.image } as any : {}),
      actions:            payload.actions as { action: string; title: string }[],
      vibrate:            payload.vibrate || [200, 100, 200],
      requireInteraction: payload.requireInteraction || false,
    })
  }, [permission])

  /* Pre-built notification senders */
  const notify = {
    orderConfirmed: (orderId: string) => showLocal({
      title: '✅ Замовлення підтверджено!',
      body:  `Замовлення ${orderId} прийнято. Ми вже починаємо вишивати! 🪡`,
      url:   '/account/orders',
      tag:   'order-confirmed',
      actions: [
        { action: 'view_account', title: '📦 Мої замовлення' },
        { action: 'dismiss',      title: '✕' },
      ],
    }),

    orderShipped: (orderId: string, tracking?: string) => showLocal({
      title: '🚚 Замовлення у дорозі!',
      body:  `Замовлення ${orderId} відправлено${tracking ? `. Трек: ${tracking}` : ''}.`,
      url:   '/account/orders',
      tag:   'order-shipped',
      requireInteraction: true,
      actions: [
        { action: 'view_account', title: '📍 Відстежити' },
        { action: 'dismiss',      title: '✕' },
      ],
    }),

    priceDropped: (productName: string, newPrice: number) => showLocal({
      title: '🏷️ Знижка на ваш улюблений виріб!',
      body:  `«${productName}» — тепер лише ${newPrice.toLocaleString('uk-UA')} ₴`,
      url:   '/wishlist',
      tag:   'price-drop',
      actions: [
        { action: 'view_catalog', title: '🛍️ Купити зараз' },
        { action: 'dismiss',      title: '✕' },
      ],
    }),

    newCollection: (name: string) => showLocal({
      title: '✨ Нова колекція в Broiderie!',
      body:  `«${name}» — тільки-но з'явилась у каталозі`,
      url:   '/catalog?sort=newest',
      tag:   'new-collection',
      actions: [
        { action: 'view_catalog', title: '👗 Переглянути' },
        { action: 'dismiss',      title: '✕' },
      ],
    }),

    cartReminder: () => showLocal({
      title: '🧵 Ваш кошик чекає!',
      body:  'У вашому кошику є вироби, які ще шукають господаря.',
      url:   '/cart',
      tag:   'cart-reminder',
      requireInteraction: true,
      actions: [
        { action: 'view_cart',    title: '🛒 До кошика' },
        { action: 'dismiss',      title: '✕ Потім' },
      ],
    }),

    promoCode: (code: string, discount: string) => showLocal({
      title: '🎁 Подарунок від Broiderie!',
      body:  `Промокод ${code} — ${discount} на наступне замовлення. Діє 48 годин!`,
      url:   '/catalog',
      tag:   'promo',
      requireInteraction: true,
      actions: [
        { action: 'view_catalog', title: '🛍️ Використати' },
        { action: 'dismiss',      title: '✕' },
      ],
    }),
  }

  return {
    isSupported,
    permission,
    subscription,
    categories,
    loading,
    swReady,
    isSubscribed: !!subscription && permission === 'granted',
    subscribe,
    unsubscribe,
    toggleCategory,
    showLocal,
    notify,
  }
}
