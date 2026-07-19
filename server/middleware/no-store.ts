/**
 * Impede cache do navegador nas páginas autenticadas.
 *
 * `no-store` também desabilita o back-forward cache (bfcache) na maioria dos
 * navegadores: sem isso, o botão "voltar" após o logout restaura a página do
 * dashboard (com dados do paciente) direto da memória, sem revalidar a sessão.
 *
 * Escopo: só os documentos HTML sob /dashboard. Assets (/_nuxt) e a API ficam
 * de fora para não perder o cache de estáticos.
 */
export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  if (path.startsWith('/dashboard')) {
    setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
    setHeader(event, 'Pragma', 'no-cache')
    setHeader(event, 'Expires', '0')
  }
})
