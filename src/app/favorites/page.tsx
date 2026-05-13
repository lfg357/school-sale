"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Heart, MapPin, Trash2 } from "lucide-react"

interface FavoriteItem {
  id: string
  item: {
    id: string
    title: string
    price: number
    originalPrice: number | null
    images: string
    condition: string
    status: string
    user: {
      name: string
      school: string | null
    }
  }
  createdAt: string
}

export default function FavoritesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  const fetchFavorites = useCallback(async () => {
    try {
      const response = await fetch("/api/favorites")
      const data = await response.json()
      if (data.favorites) {
        setFavorites(data.favorites)
      }
    } catch (error) {
      console.error("获取收藏失败:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session) {
      fetchFavorites()
    }
  }, [session, fetchFavorites])

  const removeFavorite = async (itemId: string) => {
    try {
      const response = await fetch(`/api/items/${itemId}/favorite`, {
        method: "POST",
      })
      if (response.ok) {
        setFavorites((prev) => prev.filter((f) => f.item.id !== itemId))
      }
    } catch (error) {
      console.error("取消收藏失败:", error)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">我的收藏</h1>

        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">暂无收藏的商品</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              去逛逛
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {favorites.map((favorite) => {
              const images = JSON.parse(favorite.item.images || "[]")
              const firstImage = images[0] || "/placeholder-item.png"

              return (
                <div key={favorite.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group relative">
                  <Link href={`/items/${favorite.item.id}`}>
                    <div className="aspect-square relative overflow-hidden bg-gray-100">
                      <Image
                        src={firstImage}
                        alt={favorite.item.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {favorite.item.condition && (
                        <span className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded">
                          {favorite.item.condition}
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 text-sm">
                        {favorite.item.title}
                      </h3>
                      
                      <div className="flex items-baseline space-x-2 mb-2">
                        <span className="text-lg font-bold text-orange-500">
                          ¥{favorite.item.price.toFixed(0)}
                        </span>
                        {favorite.item.originalPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ¥{favorite.item.originalPrice.toFixed(0)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        <span>{favorite.item.user.school || "未知学校"}</span>
                      </div>
                    </div>
                  </Link>

                  <button
                    onClick={() => removeFavorite(favorite.item.id)}
                    className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
