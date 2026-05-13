"use client"

import { useState, useEffect, use, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { MapPin, Clock, Heart, MessageCircle, User } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  avatar: string | null
  school: string | null
  bio: string | null
  createdAt: string
}

interface Item {
  id: string
  title: string
  price: number
  images: string
  condition: string
  createdAt: string
  _count: {
    favorites: number
  }
}

export default function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = use(params)
  const [user, setUser] = useState<User | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    try {
      const response = await fetch(`/api/users/${id}`)
      const data = await response.json()
      if (data.user) {
        setUser(data.user)
      }
    } catch (error) {
      console.error("获取用户信息失败:", error)
    }
  }, [id])

  const fetchUserItems = useCallback(async () => {
    try {
      const response = await fetch(`/api/users/${id}/items`)
      const data = await response.json()
      if (data.items) {
        setItems(data.items)
      }
    } catch (error) {
      console.error("获取用户商品失败:", error)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchUser()
    fetchUserItems()
  }, [fetchUser, fetchUserItems])

  const handleContact = () => {
    if (!session) {
      router.push("/login")
      return
    }
    router.push(`/messages/${id}`)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 text-lg">用户不存在</p>
          <Link href="/" className="text-orange-500 hover:underline mt-4 inline-block">
            返回首页
          </Link>
        </div>
      </div>
    )
  }

  const isCurrentUser = session?.user?.id === id

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-orange-500 text-white flex items-center justify-center text-3xl font-bold">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name}
                  width={96}
                  height={96}
                  className="rounded-full"
                />
              ) : (
                user.name[0]
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{user.name}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{user.school || "未知学校"}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>入驻于 {formatDate(user.createdAt)}</span>
                </div>
              </div>
              {user.bio && (
                <p className="mt-3 text-gray-600">{user.bio}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              {!isCurrentUser && (
                <button
                  onClick={handleContact}
                  className="flex items-center space-x-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>发消息</span>
                </button>
              )}
              {isCurrentUser && (
                <Link
                  href="/profile"
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  编辑资料
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-orange-500">{items.length}</p>
            <p className="text-sm text-gray-600">在售商品</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-blue-500">
              {items.reduce((sum, item) => sum + item._count.favorites, 0)}
            </p>
            <p className="text-sm text-gray-600">商品被收藏</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-green-500">
              ¥{items.reduce((sum, item) => sum + item.price, 0)}
            </p>
            <p className="text-sm text-gray-600">商品总价</p>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="max-w-4xl mx-auto px-4 pb-12">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {isCurrentUser ? "我的" : user.name + "的"}发布
        </h2>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">暂无发布商品</p>
            {isCurrentUser && (
              <Link
                href="/items/new"
                className="inline-block mt-4 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                发布闲置
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((item) => {
              const images = JSON.parse(item.images || "[]")
              const firstImage = images[0] || "/placeholder-item.png"

              return (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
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
                  <div className="p-3">
                    <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 text-sm">
                      {item.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-orange-500">
                        ¥{item.price.toFixed(0)}
                      </span>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Heart className="w-3 h-3" />
                        <span>{item._count.favorites}</span>
                      </div>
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
