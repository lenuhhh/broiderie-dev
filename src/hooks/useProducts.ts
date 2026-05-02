/**
 * useProducts — universal data hook
 *
 * Priority:
 * 1. Supabase (when VITE_SUPABASE_URL is a real project URL)
 * 2. Mock data from @/data (when Supabase is not yet connected)
 *
 * This means the site works immediately with demo data AND
 * automatically switches to real data once Supabase is configured.
 */

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { products as mockProducts, blogPosts as mockPosts } from '@/data'
import type { Product, BlogPost } from '@/types'

const IS_REAL_SUPABASE = !!(
  import.meta.env.VITE_SUPABASE_URL &&
  !import.meta.env.VITE_SUPABASE_URL.includes('your-project')
)

/* ── Products ──────────────────────────────────────────────────────── */
export function useProducts(options?: {
  category?: string
  search?: string
  sort?: string
  filter?: string
  maxPrice?: number
  limit?: number
}) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetch() {
      setLoading(true)
      setError(null)

      if (!IS_REAL_SUPABASE) {
        // Use mock data — apply filters client-side
        let list = [...mockProducts] as Product[]
        if (options?.category && options.category !== 'all') {
          list = list.filter(p => p.category === options.category)
        }
        if (options?.search) {
          const q = options.search.toLowerCase()
          list = list.filter(p =>
            p.name_uk.toLowerCase().includes(q) ||
            p.tags.some(t => t.includes(q)) ||
            (p.description || '').toLowerCase().includes(q)
          )
        }
        if (options?.filter === 'bestseller') list = list.filter(p => p.is_bestseller)
        if (options?.filter === 'new')        list = list.filter(p => p.is_new)
        if (options?.maxPrice) list = list.filter(p => p.price <= options.maxPrice!)
        if (options?.sort === 'price-asc')  list.sort((a, b) => a.price - b.price)
        if (options?.sort === 'price-desc') list.sort((a, b) => b.price - a.price)
        if (options?.sort === 'rating')     list.sort((a, b) => b.rating - a.rating)
        if (options?.sort === 'newest')     list = [...list.filter(p => p.is_new), ...list.filter(p => !p.is_new)]
        if (options?.limit) list = list.slice(0, options.limit)
        if (!cancelled) { setProducts(list); setLoading(false) }
        return
      }

      // Real Supabase query
      try {
        let query = supabase.from('products').select('*')
        if (options?.category && options.category !== 'all') {
          query = query.eq('category', options.category)
        }
        if (options?.search) {
          query = query.or(`name_uk.ilike.%${options.search}%,description.ilike.%${options.search}%`)
        }
        if (options?.filter === 'bestseller') query = query.eq('is_bestseller', true)
        if (options?.filter === 'new')        query = query.eq('is_new', true)
        if (options?.maxPrice) query = query.lte('price', options.maxPrice)
        if (options?.sort === 'price-asc')  query = query.order('price', { ascending: true })
        if (options?.sort === 'price-desc') query = query.order('price', { ascending: false })
        if (options?.sort === 'rating')     query = query.order('rating', { ascending: false })
        else                                query = query.order('created_at', { ascending: false })
        if (options?.limit) query = query.limit(options.limit)

        const { data, error: err } = await query
        if (!cancelled) {
          if (err) { setError(err.message); setProducts(mockProducts as Product[]) }
          else     { setProducts((data || []) as unknown as Product[]) }
          setLoading(false)
        }
      } catch (e) {
        if (!cancelled) { setError(String(e)); setProducts(mockProducts as Product[]); setLoading(false) }
      }
    }

    fetch()
    return () => { cancelled = true }
  }, [
    options?.category, options?.search, options?.sort,
    options?.filter, options?.maxPrice, options?.limit,
  ])

  return { products, loading, error }
}

/* ── Single product by slug ────────────────────────────────────────── */
export function useProduct(slug: string) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return

    if (!IS_REAL_SUPABASE) {
      const p = mockProducts.find(p => p.slug === slug) as Product | undefined
      setProduct(p || null)
      setLoading(false)
      return
    }

    supabase.from('products').select('*').eq('slug', slug).single()
      .then(({ data }) => {
        setProduct(data as unknown as Product || null)
        setLoading(false)
      })
  }, [slug])

  return { product, loading }
}

/* ── Blog posts ────────────────────────────────────────────────────── */
export function usePosts(limit?: number) {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_REAL_SUPABASE) {
      setPosts(limit ? mockPosts.slice(0, limit) : mockPosts as BlogPost[])
      setLoading(false)
      return
    }

    let query = supabase.from('posts').select('*').eq('published', true).order('created_at', { ascending: false })
    if (limit) query = query.limit(limit)
    query.then(({ data }) => {
      setPosts((data || []) as unknown as BlogPost[])
      setLoading(false)
    })
  }, [limit])

  return { posts, loading }
}

/* ── Single post by slug ───────────────────────────────────────────── */
export function usePost(slug: string) {
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return

    if (!IS_REAL_SUPABASE) {
      const p = mockPosts.find(p => p.slug === slug) as BlogPost | undefined
      setPost(p || null)
      setLoading(false)
      return
    }

    supabase.from('posts').select('*').eq('slug', slug).eq('published', true).single()
      .then(({ data }) => {
        setPost(data as unknown as BlogPost || null)
        setLoading(false)
      })
  }, [slug])

  return { post, loading }
}

export { IS_REAL_SUPABASE }
