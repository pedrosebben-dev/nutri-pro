/**
 * Base de alimentos com composição por 100 g.
 *
 * Valores baseados na TACO (Tabela Brasileira de Composição de Alimentos) e na
 * tabela IBGE. Mantida local de propósito: as APIs públicas de alimentos são
 * majoritariamente de produtos industrializados e com nomes inconsistentes, e
 * dependem de rede a cada tecla. Aqui a busca é instantânea, offline e com
 * nomes que o profissional brasileiro reconhece.
 *
 * kcal, protein, carbs, fat = por 100 g (ou 100 ml, para líquidos).
 */
export interface FoodItem {
  name: string
  group: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  /** Medida caseira comum e seu peso em gramas, para facilitar a prescrição. */
  portion?: { label: string; grams: number }
}

export const FOODS: FoodItem[] = [
  // ── Cereais, pães e massas ───────────────────────────────────────────────
  { name: 'Arroz branco cozido', group: 'Cereais', kcal: 128, protein: 2.5, carbs: 28.1, fat: 0.2, portion: { label: 'colher de servir', grams: 45 } },
  { name: 'Arroz integral cozido', group: 'Cereais', kcal: 124, protein: 2.6, carbs: 25.8, fat: 1.0, portion: { label: 'colher de servir', grams: 45 } },
  { name: 'Macarrão cozido', group: 'Cereais', kcal: 158, protein: 5.8, carbs: 30.9, fat: 0.9, portion: { label: 'escumadeira', grams: 80 } },
  { name: 'Pão francês', group: 'Pães', kcal: 300, protein: 8.0, carbs: 58.6, fat: 3.1, portion: { label: 'unidade', grams: 50 } },
  { name: 'Pão de forma integral', group: 'Pães', kcal: 253, protein: 9.4, carbs: 49.9, fat: 3.4, portion: { label: 'fatia', grams: 25 } },
  { name: 'Tapioca (goma hidratada)', group: 'Cereais', kcal: 240, protein: 0.0, carbs: 59.0, fat: 0.0, portion: { label: 'unidade média', grams: 60 } },
  { name: 'Aveia em flocos', group: 'Cereais', kcal: 394, protein: 13.9, carbs: 66.6, fat: 8.5, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Granola', group: 'Cereais', kcal: 471, protein: 9.7, carbs: 63.0, fat: 20.0, portion: { label: 'colher de sopa', grams: 20 } },
  { name: 'Cuscuz de milho cozido', group: 'Cereais', kcal: 113, protein: 2.2, carbs: 25.3, fat: 0.5, portion: { label: 'fatia', grams: 80 } },
  { name: 'Quinoa cozida', group: 'Cereais', kcal: 120, protein: 4.4, carbs: 21.3, fat: 1.9, portion: { label: 'colher de sopa', grams: 25 } },
  { name: 'Farinha de mandioca', group: 'Cereais', kcal: 365, protein: 1.2, carbs: 89.2, fat: 0.3, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Milho verde cozido', group: 'Cereais', kcal: 98, protein: 3.2, carbs: 17.1, fat: 1.0, portion: { label: 'colher de sopa', grams: 25 } },

  // ── Tubérculos e raízes ──────────────────────────────────────────────────
  { name: 'Batata inglesa cozida', group: 'Tubérculos', kcal: 52, protein: 1.2, carbs: 11.9, fat: 0.0, portion: { label: 'unidade média', grams: 100 } },
  { name: 'Batata doce cozida', group: 'Tubérculos', kcal: 77, protein: 0.6, carbs: 18.4, fat: 0.1, portion: { label: 'unidade média', grams: 100 } },
  { name: 'Mandioca cozida', group: 'Tubérculos', kcal: 125, protein: 0.6, carbs: 30.1, fat: 0.3, portion: { label: 'pedaço', grams: 80 } },
  { name: 'Inhame cozido', group: 'Tubérculos', kcal: 97, protein: 2.1, carbs: 22.5, fat: 0.1, portion: { label: 'unidade', grams: 90 } },
  { name: 'Mandioquinha cozida', group: 'Tubérculos', kcal: 80, protein: 1.0, carbs: 18.9, fat: 0.2, portion: { label: 'unidade', grams: 70 } },

  // ── Leguminosas ──────────────────────────────────────────────────────────
  { name: 'Feijão carioca cozido', group: 'Leguminosas', kcal: 76, protein: 4.8, carbs: 13.6, fat: 0.5, portion: { label: 'concha', grams: 80 } },
  { name: 'Feijão preto cozido', group: 'Leguminosas', kcal: 77, protein: 4.5, carbs: 14.0, fat: 0.5, portion: { label: 'concha', grams: 80 } },
  { name: 'Lentilha cozida', group: 'Leguminosas', kcal: 93, protein: 6.3, carbs: 16.3, fat: 0.5, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Grão-de-bico cozido', group: 'Leguminosas', kcal: 164, protein: 8.9, carbs: 27.4, fat: 2.6, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Soja cozida', group: 'Leguminosas', kcal: 151, protein: 12.5, carbs: 9.9, fat: 7.8, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Ervilha cozida', group: 'Leguminosas', kcal: 81, protein: 5.4, carbs: 14.5, fat: 0.4, portion: { label: 'colher de sopa', grams: 25 } },

  // ── Carnes e ovos ────────────────────────────────────────────────────────
  { name: 'Peito de frango grelhado', group: 'Carnes', kcal: 159, protein: 32.0, carbs: 0.0, fat: 2.5, portion: { label: 'filé médio', grams: 100 } },
  { name: 'Coxa de frango assada (sem pele)', group: 'Carnes', kcal: 175, protein: 26.9, carbs: 0.0, fat: 6.9, portion: { label: 'unidade', grams: 80 } },
  { name: 'Patinho bovino grelhado', group: 'Carnes', kcal: 219, protein: 35.9, carbs: 0.0, fat: 7.3, portion: { label: 'bife médio', grams: 100 } },
  { name: 'Alcatra grelhada', group: 'Carnes', kcal: 241, protein: 31.9, carbs: 0.0, fat: 11.8, portion: { label: 'bife médio', grams: 100 } },
  { name: 'Carne moída (acém) refogada', group: 'Carnes', kcal: 212, protein: 26.7, carbs: 0.0, fat: 11.0, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Lombo de porco assado', group: 'Carnes', kcal: 210, protein: 35.7, carbs: 0.0, fat: 6.4, portion: { label: 'fatia', grams: 80 } },
  { name: 'Tilápia grelhada', group: 'Peixes', kcal: 128, protein: 26.2, carbs: 0.0, fat: 1.7, portion: { label: 'filé', grams: 100 } },
  { name: 'Salmão grelhado', group: 'Peixes', kcal: 243, protein: 25.4, carbs: 0.0, fat: 15.4, portion: { label: 'posta', grams: 100 } },
  { name: 'Atum em água (lata)', group: 'Peixes', kcal: 116, protein: 25.5, carbs: 0.0, fat: 1.0, portion: { label: 'lata drenada', grams: 120 } },
  { name: 'Sardinha em óleo (drenada)', group: 'Peixes', kcal: 208, protein: 24.6, carbs: 0.0, fat: 11.5, portion: { label: 'unidade', grams: 30 } },
  { name: 'Ovo de galinha cozido', group: 'Ovos', kcal: 146, protein: 13.3, carbs: 0.6, fat: 9.5, portion: { label: 'unidade', grams: 50 } },
  { name: 'Ovo mexido', group: 'Ovos', kcal: 196, protein: 13.6, carbs: 1.4, fat: 15.0, portion: { label: 'unidade', grams: 55 } },
  { name: 'Clara de ovo cozida', group: 'Ovos', kcal: 59, protein: 13.4, carbs: 0.0, fat: 0.1, portion: { label: 'unidade', grams: 33 } },

  // ── Leites e derivados ───────────────────────────────────────────────────
  { name: 'Leite integral', group: 'Laticínios', kcal: 61, protein: 2.9, carbs: 4.3, fat: 3.2, portion: { label: 'copo', grams: 200 } },
  { name: 'Leite desnatado', group: 'Laticínios', kcal: 35, protein: 3.4, carbs: 4.9, fat: 0.2, portion: { label: 'copo', grams: 200 } },
  { name: 'Iogurte natural integral', group: 'Laticínios', kcal: 51, protein: 4.1, carbs: 1.9, fat: 3.0, portion: { label: 'pote', grams: 170 } },
  { name: 'Iogurte natural desnatado', group: 'Laticínios', kcal: 41, protein: 4.0, carbs: 5.8, fat: 0.2, portion: { label: 'pote', grams: 170 } },
  { name: 'Queijo minas frescal', group: 'Laticínios', kcal: 264, protein: 17.4, carbs: 3.2, fat: 20.2, portion: { label: 'fatia', grams: 30 } },
  { name: 'Queijo mussarela', group: 'Laticínios', kcal: 330, protein: 25.0, carbs: 3.0, fat: 25.0, portion: { label: 'fatia', grams: 20 } },
  { name: 'Requeijão cremoso', group: 'Laticínios', kcal: 257, protein: 9.6, carbs: 3.0, fat: 23.0, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Queijo cottage', group: 'Laticínios', kcal: 98, protein: 11.1, carbs: 3.4, fat: 4.3, portion: { label: 'colher de sopa', grams: 30 } },

  // ── Frutas ───────────────────────────────────────────────────────────────
  { name: 'Banana prata', group: 'Frutas', kcal: 98, protein: 1.3, carbs: 26.0, fat: 0.1, portion: { label: 'unidade', grams: 70 } },
  { name: 'Banana nanica', group: 'Frutas', kcal: 92, protein: 1.4, carbs: 23.8, fat: 0.1, portion: { label: 'unidade', grams: 85 } },
  { name: 'Maçã com casca', group: 'Frutas', kcal: 56, protein: 0.3, carbs: 15.2, fat: 0.0, portion: { label: 'unidade média', grams: 130 } },
  { name: 'Mamão papaia', group: 'Frutas', kcal: 40, protein: 0.5, carbs: 10.4, fat: 0.1, portion: { label: 'fatia', grams: 150 } },
  { name: 'Laranja pera', group: 'Frutas', kcal: 37, protein: 1.0, carbs: 8.9, fat: 0.1, portion: { label: 'unidade', grams: 130 } },
  { name: 'Melancia', group: 'Frutas', kcal: 33, protein: 0.9, carbs: 8.1, fat: 0.0, portion: { label: 'fatia', grams: 200 } },
  { name: 'Abacate', group: 'Frutas', kcal: 96, protein: 1.2, carbs: 6.0, fat: 8.4, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Morango', group: 'Frutas', kcal: 30, protein: 0.9, carbs: 6.8, fat: 0.3, portion: { label: 'unidade', grams: 12 } },
  { name: 'Uva itália', group: 'Frutas', kcal: 53, protein: 0.7, carbs: 13.6, fat: 0.2, portion: { label: 'cacho pequeno', grams: 100 } },
  { name: 'Manga', group: 'Frutas', kcal: 64, protein: 0.4, carbs: 16.7, fat: 0.2, portion: { label: 'unidade', grams: 150 } },
  { name: 'Abacaxi', group: 'Frutas', kcal: 48, protein: 0.9, carbs: 12.3, fat: 0.1, portion: { label: 'fatia', grams: 80 } },
  { name: 'Pera', group: 'Frutas', kcal: 53, protein: 0.6, carbs: 14.0, fat: 0.1, portion: { label: 'unidade', grams: 130 } },
  { name: 'Melão', group: 'Frutas', kcal: 29, protein: 0.7, carbs: 7.5, fat: 0.0, portion: { label: 'fatia', grams: 150 } },
  { name: 'Kiwi', group: 'Frutas', kcal: 51, protein: 1.3, carbs: 11.5, fat: 0.6, portion: { label: 'unidade', grams: 75 } },
  { name: 'Tangerina', group: 'Frutas', kcal: 38, protein: 0.8, carbs: 9.6, fat: 0.1, portion: { label: 'unidade', grams: 130 } },
  { name: 'Goiaba vermelha', group: 'Frutas', kcal: 54, protein: 1.1, carbs: 13.0, fat: 0.4, portion: { label: 'unidade', grams: 130 } },
  { name: 'Açaí polpa', group: 'Frutas', kcal: 58, protein: 0.8, carbs: 6.2, fat: 3.9, portion: { label: 'porção', grams: 100 } },

  // ── Verduras e legumes ───────────────────────────────────────────────────
  { name: 'Alface crespa', group: 'Verduras', kcal: 11, protein: 1.3, carbs: 1.7, fat: 0.2, portion: { label: 'folha', grams: 10 } },
  { name: 'Rúcula', group: 'Verduras', kcal: 13, protein: 1.8, carbs: 2.2, fat: 0.2, portion: { label: 'porção', grams: 30 } },
  { name: 'Tomate', group: 'Legumes', kcal: 15, protein: 1.1, carbs: 3.1, fat: 0.2, portion: { label: 'unidade', grams: 100 } },
  { name: 'Cenoura crua', group: 'Legumes', kcal: 34, protein: 1.3, carbs: 7.7, fat: 0.2, portion: { label: 'unidade', grams: 80 } },
  { name: 'Brócolis cozido', group: 'Legumes', kcal: 25, protein: 2.1, carbs: 4.4, fat: 0.5, portion: { label: 'porção', grams: 60 } },
  { name: 'Abobrinha cozida', group: 'Legumes', kcal: 19, protein: 1.1, carbs: 4.3, fat: 0.2, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Chuchu cozido', group: 'Legumes', kcal: 19, protein: 0.4, carbs: 4.8, fat: 0.1, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Beterraba cozida', group: 'Legumes', kcal: 32, protein: 1.3, carbs: 7.2, fat: 0.1, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Couve refogada', group: 'Verduras', kcal: 90, protein: 1.7, carbs: 3.5, fat: 7.7, portion: { label: 'colher de sopa', grams: 25 } },
  { name: 'Espinafre cozido', group: 'Verduras', kcal: 23, protein: 2.7, carbs: 3.6, fat: 0.3, portion: { label: 'colher de sopa', grams: 25 } },
  { name: 'Pepino', group: 'Legumes', kcal: 10, protein: 0.9, carbs: 2.0, fat: 0.0, portion: { label: 'unidade', grams: 130 } },
  { name: 'Berinjela cozida', group: 'Legumes', kcal: 19, protein: 0.7, carbs: 4.4, fat: 0.1, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Abóbora cozida', group: 'Legumes', kcal: 48, protein: 1.4, carbs: 11.1, fat: 0.1, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Vagem cozida', group: 'Legumes', kcal: 25, protein: 1.8, carbs: 5.3, fat: 0.2, portion: { label: 'colher de sopa', grams: 30 } },
  { name: 'Repolho cru', group: 'Verduras', kcal: 25, protein: 1.4, carbs: 5.8, fat: 0.2, portion: { label: 'porção', grams: 50 } },
  { name: 'Cebola', group: 'Legumes', kcal: 39, protein: 1.7, carbs: 8.9, fat: 0.1, portion: { label: 'unidade', grams: 70 } },

  // ── Oleaginosas e gorduras ───────────────────────────────────────────────
  { name: 'Castanha-do-pará', group: 'Oleaginosas', kcal: 643, protein: 14.5, carbs: 15.1, fat: 63.5, portion: { label: 'unidade', grams: 5 } },
  { name: 'Castanha de caju', group: 'Oleaginosas', kcal: 570, protein: 18.5, carbs: 29.1, fat: 46.3, portion: { label: 'unidade', grams: 3 } },
  { name: 'Amendoim torrado', group: 'Oleaginosas', kcal: 544, protein: 27.2, carbs: 20.3, fat: 43.9, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Amêndoa', group: 'Oleaginosas', kcal: 581, protein: 21.6, carbs: 19.5, fat: 47.3, portion: { label: 'unidade', grams: 1.2 } },
  { name: 'Nozes', group: 'Oleaginosas', kcal: 620, protein: 14.0, carbs: 18.4, fat: 59.4, portion: { label: 'unidade', grams: 4 } },
  { name: 'Pasta de amendoim integral', group: 'Oleaginosas', kcal: 588, protein: 25.0, carbs: 20.0, fat: 50.0, portion: { label: 'colher de sopa', grams: 20 } },
  { name: 'Azeite de oliva', group: 'Gorduras', kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0, portion: { label: 'colher de sopa', grams: 8 } },
  { name: 'Óleo de soja', group: 'Gorduras', kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0, portion: { label: 'colher de sopa', grams: 8 } },
  { name: 'Manteiga', group: 'Gorduras', kcal: 726, protein: 0.4, carbs: 0.1, fat: 82.4, portion: { label: 'ponta de faca', grams: 5 } },
  { name: 'Chia', group: 'Sementes', kcal: 486, protein: 16.5, carbs: 42.1, fat: 30.7, portion: { label: 'colher de sopa', grams: 12 } },
  { name: 'Linhaça', group: 'Sementes', kcal: 495, protein: 14.1, carbs: 43.3, fat: 32.3, portion: { label: 'colher de sopa', grams: 12 } },

  // ── Suplementos e bebidas ────────────────────────────────────────────────
  { name: 'Whey protein concentrado (pó)', group: 'Suplementos', kcal: 400, protein: 80.0, carbs: 8.0, fat: 5.0, portion: { label: 'scoop', grams: 30 } },
  { name: 'Albumina (pó)', group: 'Suplementos', kcal: 375, protein: 81.0, carbs: 4.0, fat: 0.5, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Creatina', group: 'Suplementos', kcal: 0, protein: 0.0, carbs: 0.0, fat: 0.0, portion: { label: 'colher de chá', grams: 5 } },
  { name: 'Suco de laranja natural', group: 'Bebidas', kcal: 37, protein: 0.6, carbs: 8.6, fat: 0.1, portion: { label: 'copo', grams: 200 } },
  { name: 'Água de coco', group: 'Bebidas', kcal: 22, protein: 0.0, carbs: 5.3, fat: 0.0, portion: { label: 'copo', grams: 200 } },
  { name: 'Café sem açúcar', group: 'Bebidas', kcal: 2, protein: 0.1, carbs: 0.3, fat: 0.0, portion: { label: 'xícara', grams: 50 } },
  { name: 'Leite de amêndoas sem açúcar', group: 'Bebidas', kcal: 15, protein: 0.5, carbs: 0.6, fat: 1.2, portion: { label: 'copo', grams: 200 } },

  // ── Outros ───────────────────────────────────────────────────────────────
  { name: 'Chocolate 70% cacau', group: 'Outros', kcal: 535, protein: 7.8, carbs: 45.9, fat: 35.4, portion: { label: 'quadradinho', grams: 6 } },
  { name: 'Mel', group: 'Outros', kcal: 309, protein: 0.0, carbs: 84.0, fat: 0.0, portion: { label: 'colher de sopa', grams: 15 } },
  { name: 'Açúcar refinado', group: 'Outros', kcal: 387, protein: 0.0, carbs: 99.5, fat: 0.0, portion: { label: 'colher de chá', grams: 5 } },
]

/** Remove acentos para a busca casar "acai" com "açaí". */
function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function searchFoods(query: string, limit = 12): FoodItem[] {
  const q = normalize(query)
  if (q.length < 2) return []

  const scored = FOODS
    .map(food => {
      const name = normalize(food.name)
      if (name.startsWith(q)) return { food, score: 0 }
      // casa também quando o termo é a segunda palavra ("integral", "cozido")
      if (name.split(/[\s(]+/).some(w => w.startsWith(q))) return { food, score: 1 }
      if (name.includes(q)) return { food, score: 2 }
      if (normalize(food.group).startsWith(q)) return { food, score: 3 }
      return null
    })
    .filter((x): x is { food: FoodItem; score: number } => x !== null)
    .sort((a, b) => a.score - b.score || a.food.name.localeCompare(b.food.name))

  return scored.slice(0, limit).map(s => s.food)
}
