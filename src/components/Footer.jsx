import { useEffect, useState } from 'react'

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

function Footer() {
  const [footerHtml, setFooterHtml] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadFooter() {
      const response = await fetch('/pages/footer.html')
      if (!response.ok) return
      const htmlText = await response.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(htmlText, 'text/html')
      const footer = doc.querySelector('footer')
      if (!footer) return

      const anchors = footer.querySelectorAll('a[href]')
      anchors.forEach((anchor) => {
        const href = anchor.getAttribute('href')
        if (href?.startsWith('public/')) {
          anchor.setAttribute('href', normalizeAssetUrl(href))
        }
      })

      if (mounted) {
        setFooterHtml(footer.outerHTML)
      }
    }

    loadFooter()

    return () => {
      mounted = false
    }
  }, [])

  return <div className="app-footer" dangerouslySetInnerHTML={{ __html: footerHtml }} />
}

export default Footer
