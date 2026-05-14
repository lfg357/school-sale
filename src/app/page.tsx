import { prisma } from "@/lib/prisma"
import { formatTimeAgo } from "@/lib/utils"
import Link from "next/link"
import Image from "next/image"
import { MapPin, Clock, Heart } from "lucide-react"

interface PageProps {
  searchParams: Promise<{ campus?: string }>
}

async function getItems(campus?: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {
    status: "active",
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
    take: 20,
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

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams
  const items = await getItems(params.campus)
  const categories = await getCategories()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-400 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">校园闲市</h1>
            <p className="text-xl opacity-90">让闲置物品找到新主人</p>
            <div className="mt-8 flex justify-center space-x-4">
              <Link
                href="/items/new"
                className="bg-white text-orange-500 px-6 py-3 rounded-full font-medium hover:bg-gray-100 transition-colors"
              >
                发布闲置
              </Link>
              <Link
                href="/items"
                className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-full font-medium hover:bg-white hover:text-orange-500 transition-colors"
              >
                浏览商品
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex overflow-x-auto space-x-4 pb-4">
          <Link
            href={`/items${params.campus && params.campus !== "all" ? `?campus=${params.campus}` : ""}`}
            className="flex-shrink-0 px-6 py-3 bg-white rounded-full border border-gray-200 hover:border-orange-500 hover:text-orange-500 transition-colors whitespace-nowrap"
          >
            全部
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/items?category=${category.id}${params.campus && params.campus !== "all" ? `&campus=${params.campus}` : ""}`}
              className="flex-shrink-0 px-6 py-3 bg-white rounded-full border border-gray-200 hover:border-orange-500 hover:text-orange-500 transition-colors whitespace-nowrap"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <h2 className="text-2xl font-bold mb-6">最新发布</h2>
        
        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">暂无商品</p>
            <Link
              href="/items/new"
              className="inline-block mt-4 text-orange-500 hover:underline"
            >
              成为第一个发布者 →
            </Link>
          </div>
        ) : (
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
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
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
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{item.user.school || "未知学校"}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Heart className="w-3 h-3" aria-hidden="true" />
                        <span>{item._count.favorites}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 mt-2 text-xs text-gray-400">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      <span>{formatTimeAgo(item.createdAt)}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
