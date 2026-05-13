import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const routeMap = {
  'index.html': '/',
  'orders.html': '/orders',
  'order-details.html': '/order-details',
  'products.html': '/products',
  'product-details.html': '/product-details',
  'purchase-orders.html': '/purchase-orders',
  'payouts.html': '/payouts',
  'discounts.html': '/discounts',
  'reviews.html': '/reviews',
  'search.html': '/search',
  'store.html': '/store',
  'empty-states.html': '/empty-states'
}

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/orders', label: 'Orders' },
  { to: '/products', label: 'Products' },
  { to: '/purchase-orders', label: 'Purchase Orders' },
  { to: '/payouts', label: 'Payouts' },
  { to: '/discounts', label: 'Discounts' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/search', label: 'Search' },
  { to: '/store', label: 'Store' },
  { to: '/empty-states', label: 'Empty States' }
]

function normalizeAssetUrl(value) {
  if (!value || typeof value !== 'string') return value
  if (value.startsWith('public/')) {
    return `/${value.slice(7)}`
  }
  if (value.startsWith('./public/')) {
    return `/${value.slice(9)}`
  }
  return value
}

function Header() {
  const [headerHtml, setHeaderHtml] = useState('')
  const navigate = useNavigate()
  const containerRef = useRef(null)

  useEffect(() => {
    let mounted = true

    async function loadHeader() {
      const response = await fetch('/pages/header.html')
      if (!response.ok) return
      const htmlText = await response.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(htmlText, 'text/html')
      const header = doc.querySelector('header')
      if (!header) return

      const anchors = header.querySelectorAll('a[href]')
      anchors.forEach((anchor) => {
        const href = anchor.getAttribute('href')
        if (href?.endsWith('.html')) {
          const route = routeMap[href.split('/').pop()] || href
          anchor.setAttribute('href', route)
        }
        if (href?.startsWith('public/')) {
          anchor.setAttribute('href', normalizeAssetUrl(href))
        }
      })

      const imgs = header.querySelectorAll('[src]')
      imgs.forEach((node) => {
        const src = node.getAttribute('src')
        if (src?.startsWith('public/')) {
          node.setAttribute('src', normalizeAssetUrl(src))
        }
      })

      if (mounted) {
        setHeaderHtml(header.outerHTML)
      }
    }

    loadHeader()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleClick = (event) => {
      const anchor = event.target.closest('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (href && href.startsWith('/') && !href.startsWith('//')) {
        event.preventDefault()
        navigate(href)
      }
    }

    container.addEventListener('click', handleClick)
    return () => container.removeEventListener('click', handleClick)
  }, [navigate])

  return (
    <div className="app-header-wrapper" ref={containerRef}>
      <header className="react-nav-header">
        <nav className="react-nav">
          <ul className="react-nav-list">
            {navLinks.map(({ to, label }) => (
              <li key={to} className="react-nav-item">
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `react-nav-link${isActive ? ' active' : ''}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="app-header" dangerouslySetInnerHTML={{ __html: headerHtml }} />
    </div>
  )
}

export default Header
