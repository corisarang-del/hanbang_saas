const hostname = window.location.hostname

const isCustomDomain = hostname === 'hanbang-saas.com' || hostname === 'app.hanbang-saas.com'
const isSaas = hostname.startsWith('app.')

export function landingUrl(path = '/') {
  if (isCustomDomain) return path
  return `/landing${path}`
}

export function adminUrl(path = '/') {
  if (hostname === 'admin.hanbang-saas.com') return path
  if (isCustomDomain) return `https://admin.hanbang-saas.com${path}`
  // 로컬 개발: 어드민은 5174 포트에서 별도로 실행됨
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://localhost:5174${path}`
  }
  return `/admin${path}`
}

export function pageUrl(slug: string) {
  if (isSaas) return `/${slug}`
  return landingUrl(`/pages/${slug}`)
}

export function homeUrl() {
  if (isSaas) return '/'
  return landingUrl('/')
}

export { isSaas, isCustomDomain }
