// src/components/layout/Layout.tsx
import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from './CartDrawer'

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  const isAdmin = pathname.startsWith('/admin')
  return (
    <div style={{ position: 'relative', zIndex: 2 }}>
      {!isAdmin && <Navbar />}
      <main>{<Outlet />}</main>
      {!isAdmin && <Footer />}
      <CartDrawer />
    </div>
  )
}
