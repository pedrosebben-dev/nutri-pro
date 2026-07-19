/**
 * Protege contra páginas autenticadas restauradas do back-forward cache (bfcache).
 *
 * Ao dar logout e apertar "voltar", o navegador pode restaurar a página do
 * dashboard direto da memória — com os dados do paciente ainda na tela — sem
 * rodar o middleware de auth nem chamar a API. O cookie/token já não valem
 * (a API responde 401), mas a "foto" da página continua visível.
 *
 * `pageshow` com `persisted === true` indica exatamente essa restauração do
 * bfcache. Nesse caso recarregamos: o reload zera o estado em memória e força a
 * revalidação da sessão (fetchMe + middleware), mandando pro /login se deslogado.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  window.addEventListener('pageshow', (event) => {
    if ((event as PageTransitionEvent).persisted) {
      window.location.reload()
    }
  })
})
