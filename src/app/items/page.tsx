import { prisma } from "@/lib/prisma"
import { formatTimeAgo } from "@/lib/utils"
import Link from "next/link"
import Image from "next/image"
import { MapPin, Clock, Heart } from "lucide-react"

interface PageProps {
  searchParams: Promise<{ category?: string; search?: string; campus?: string }>
}

async function getItems(categoryId?: string, search?: string, campus?: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {
    status: "active",
  }

  if (categoryId) {
    where.categoryId = categoryId
  }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ]
  }

  if (campus && campus !== "all") {
    where.campus = campus
  }

  const items = await prisma.item.findMany({
    where,
    include: {
      user: {
        select: {
          name: true,
          school: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          favorites: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  })

  return items
}

async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      sortOrder: "asc",
    },
  })
  return categories
}

export default async function ItemsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const categoryId = params.category
  const search = params.search
  const campus = params.campus
  const items = await getItems(categoryId, search, campus)
  const categories = await getCategories()

  const currentCategory = categoryId 
    ? categories.find(c => c.id === categoryId)?.name 
    : "全部"

  const campusParam = campus && campus !== "all" ? `&campus=${campus}` : ""

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              {currentCategory}商品
            </h1>
            <Link
              href="/items/new"
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              发布闲置
            </Link>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex overflow-x-auto space-x-4 pb-4">
          <Link
            href={`/items${campusParam ? `?campus=${campus}` : ""}`}
            className={`flex-shrink-0 px-6 py-3 rounded-full border transition-colors whitespace-nowrap ${
              !categoryId
                ? "border-orange-500 bg-orange-500 text-white"
                : "border-gray-200 bg-white hover:border-orange-500 hover:text-orange-500"
            }`}
          >
            全部
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/items?category=${category.id}${campusParam}`}
              className={`flex-shrink-0 px-6 py-3 rounded-full border transition-colors whitespace-nowrap ${
                categoryId === category.id
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-gray-200 bg-white hover:border-orange-500 hover:text-orange-500"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg mb-4">
              {search ? "未找到相关商品" : "暂无商品"}
            </p>
            <Link
              href="/items/new"
              className="inline-block px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              发布第一个闲置
            </Link>
          </div>
        ) : (
          <>
            <p className="text-gray-600 mb-6">共找到 {items.length} 件商品</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {items.map((item) => {
                const images = JSON.parse(item.images || "[]")
                const firstImage = images[0] || "/placeholder-item.png"

                return (
                  <Link
                    key={item.id}
                    href={`/items/${item.id}`}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* Image */}
                    <div className="aspect-square relative overflow-hidden bg-gray-100">
                      <Image
                        src={firstImage}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                      {item.condition && (
                        <span className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded">
                          {item.condition}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-3">
                      <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 text-sm">
                        {item.title}
                      </h3>
                      
                      <div className="flex items-baseline space-x-2 mb-2">
                        <span className="text-lg font-bold text-orange-500">
                          ¥{item.price.toFixed(0)}
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ¥{item.originalPrice.toFixed(0)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{item.user.school || "未知学校"}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="w-3 h-3" />
                          <span>{item._count.favorites}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 mt-2 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(item.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
