import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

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

function normalizeHtmlLinks(element) {
  const anchors = element.querySelectorAll('a[href]')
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

  const sources = element.querySelectorAll('[src]')
  sources.forEach((node) => {
    const src = node.getAttribute('src')
    if (src?.startsWith('public/')) {
      node.setAttribute('src', normalizeAssetUrl(src))
    }
  })

  const links = element.querySelectorAll('link[href]')
  links.forEach((link) => {
    const href = link.getAttribute('href')
    if (href?.startsWith('public/')) {
      link.setAttribute('href', normalizeAssetUrl(href))
    }
  })
}

function extractMainFragment(htmlText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlText, 'text/html')
  const main = doc.querySelector('main#content')
  if (!main) return null
  normalizeHtmlLinks(main)
  return main.innerHTML
}

function HtmlPage({ pageFile }) {
  const [content, setContent] = useState(null)
  const [error, setError] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()
  const pageRef = useRef(null)

  const pagePath = useMemo(() => `/pages/${pageFile}`, [pageFile])

  useEffect(() => {
    let mounted = true

    async function loadPage() {
      setError(null)
      setContent(null)

      try {
        const response = await fetch(pagePath)
        if (!response.ok) {
          throw new Error(`Failed to load page: ${pageFile}`)
        }

        const htmlText = await response.text()
        const parser = new DOMParser()
        const doc = parser.parseFromString(htmlText, 'text/html')
        const body = doc.querySelector('body')
        if (body) {
          document.body.className = body.className || ''
        }

        const fragment = extractMainFragment(htmlText)
        if (!fragment) {
          throw new Error(`No page content found in ${pageFile}`)
        }

        if (mounted) {
          setContent(fragment)
        }
      } catch (err) {
        if (mounted) {
          setError(err.message)
        }
      }
    }

    loadPage()

    return () => {
      mounted = false
    }
  }, [pagePath, pageFile, location.pathname])

  useEffect(() => {
    if (!content) return
    const event = new Event('DOMContentLoaded', {
      bubbles: true,
      cancelable: true,
    })
    window.dispatchEvent(event)
  }, [content])

  useEffect(() => {
    const container = pageRef.current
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
  }, [navigate, content])

  if (error) {
    return (
      <div className="page-error">
        <h1>Page not found</h1>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="page-content" ref={pageRef} dangerouslySetInnerHTML={{ __html: content }} />
  )
}

export default HtmlPage
