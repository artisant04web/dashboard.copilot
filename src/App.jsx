import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import HtmlPage from './pages/HtmlPage'

const pages = [
  { path: '/', file: 'index.html' },
  { path: '/orders', file: 'orders.html' },
  { path: '/order-details', file: 'order-details.html' },
  { path: '/products', file: 'products.html' },
  { path: '/product-details', file: 'product-details.html' },
  { path: '/purchase-orders', file: 'purchase-orders.html' },
  { path: '/payouts', file: 'payouts.html' },
  { path: '/discounts', file: 'discounts.html' },
  { path: '/reviews', file: 'reviews.html' },
  { path: '/search', file: 'search.html' },
  { path: '/store', file: 'store.html' },
  { path: '/empty-states', file: 'empty-states.html' }
]

import { useEffect } from 'react'

function App() {
  useEffect(() => {
    const externalScripts = [
      '/js/hs-unavailable-color-themes.js',
      '/js/hs-copy-clipboard-helper.js',
      '/js/culori.umd.min.js',
      '/vendor/preline/dist/index--q94ba4b280b.js',
      '/vendor/clipboard/dist/clipboard.min.js',
      '/js/app.js'
    ]

    const loadScript = (src) => {
      if (document.querySelector(`script[src="${src}"]`)) return
      const script = document.createElement('script')
      script.src = src
      script.async = false
      document.body.appendChild(script)
    }

    externalScripts.forEach(loadScript)
  }, [])

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main>
          <Routes>
            {pages.map(({ path, file }) => (
              <Route key={path} path={path} element={<HtmlPage pageFile={file} />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
