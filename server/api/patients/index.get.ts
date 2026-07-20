import { prisma } from '~/server/utils/prisma'
import type { Prisma } from '@prisma/client'

const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const query = getQuery(event)

  const search = (query.search as string | undefined)?.trim()
  const goal = query.goal as string | undefined
  // `trash=1` lista os removidos (lixeira) em vez dos ativos.
  const trash = query.trash === '1' || query.trash === 'true'

  const page = Math.max(Number(query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(query.limit) || DEFAULT_LIMIT, 1), MAX_LIMIT)

  const where: Prisma.PatientWhereInput = {
    userId,
    deletedAt: trash ? { not: null } : null,
    ...(goal ? { goal } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  // Paginado no banco: antes a lista inteira era carregada a cada navegação,
  // inclusive pela sidebar, que só exibe 5 itens.
  const [items, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: { _count: { select: { diets: true, workouts: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.patient.count({ where }),
  ])

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  }
})
