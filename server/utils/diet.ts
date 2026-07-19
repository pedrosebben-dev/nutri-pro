import type { GeneratedDiet } from '~/server/utils/openai'

/**
 * Normaliza o content de uma dieta (vinda do formulário manual, da IA ou de uma edição).
 *
 * Calorias são DERIVADAS dos alimentos quando não informadas, para o total nunca
 * depender do cliente: cada refeição soma seus alimentos e o total soma as refeições.
 */
export function normalizeDietContent(content: GeneratedDiet, fallbackTitle: string): GeneratedDiet {
  const meals = (content.meals || []).map(meal => {
    const foods = (meal.foods || []).map(food => ({
      name: String(food.name || '').trim(),
      quantity: String(food.quantity ?? '').trim() || '1',
      unit: String(food.unit || '').trim() || 'porção',
      calories: Number(food.calories) || 0,
      protein: Number(food.protein) || 0,
      carbs: Number(food.carbs) || 0,
      fat: Number(food.fat) || 0,
    }))
    const summed = foods.reduce((sum, f) => sum + f.calories, 0)
    return {
      name: String(meal.name || '').trim(),
      time: String(meal.time || '').trim(),
      // usa o valor informado só se fizer sentido; senão soma os alimentos
      totalCalories: Number(meal.totalCalories) || summed,
      notes: meal.notes?.trim() || undefined,
      foods,
    }
  })

  const totalFromMeals = meals.reduce((sum, m) => sum + m.totalCalories, 0)

  return {
    title: content.title || fallbackTitle,
    objective: content.objective || '',
    totalCalories: Number(content.totalCalories) || totalFromMeals,
    macros: {
      protein: Number(content.macros?.protein) || 0,
      carbs: Number(content.macros?.carbs) || 0,
      fat: Number(content.macros?.fat) || 0,
    },
    meals,
    substitutions: Array.isArray(content.substitutions)
      ? content.substitutions.map(s => ({
          category: String(s.category || '').trim(),
          original: String(s.original || '').trim(),
          alternatives: Array.isArray(s.alternatives) ? s.alternatives.filter(Boolean) : [],
        }))
      : [],
    hydration: content.hydration || '',
    generalNotes: content.generalNotes || '',
    supplements: Array.isArray(content.supplements) ? content.supplements.filter(Boolean) : [],
  }
}
