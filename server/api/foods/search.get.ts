import { searchFoods } from '~/server/utils/foods-data'

export default defineEventHandler((event) => {
  const q = String(getQuery(event).q || '')
  return searchFoods(q)
})
