"use client"

import { useState, useEffect, use, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MapPin, 
  Clock, 
  Eye,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Check
} from "lucide-react"
import { getCampusName } from "@/lib/campus"

interface Item {
  id: string
  title: string
  description: string
  price: number
  originalPrice: number | null
  images: string
  condition: string
  status: string
  viewCount: number
  campus: string | null
  createdAt: string
  user: {
    id: string
    name: string
    avatar: string | null
    school: string | null
    bio: string | null
    createdAt: string
  }
  category: {
    name: string
  }
  _count: {
    favorites: number
    comments: number
  }
}

export default function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = use(params)
  const [item, setItem] = useState<Item | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [copied, setCopied] = useState(false)

  const fetchItem = useCallback(async () => {
    try {
      const response = await fetch(`/api/items/${id}`)
      const data = await response.json()
      if (data.item) {
        setItem(data.item)
      }
    } catch (error) {
      console.error("获取商品详情失败:", error)
    } finally {
      setLoading(false)
    }
  }, [id])

  const checkFavorite = useCallback(async () => {
    try {
      const response = await fetch(`/api/items/${id}/favorite`)
      const data = await response.json()
      setIsFavorite(data.isFavorite)
    } catch (error) {
      console.error("检查收藏状态失败:", error)
    }
  }, [id])

  useEffect(() => {
    fetchItem()
  }, [fetchItem])

  useEffect(() => {
    if (item && session) {
      checkFavorite()
    }
  }, [item, session, checkFavorite])

  const handleFavorite = async () => {
    if (!session) {
      router.push("/login")
      return
    }

    try {
      const response = await fetch(`/api/items/${id}/favorite`, {
        method: "POST",
      })
      const data = await response.json()
      if (response.ok) {
        setIsFavorite(data.isFavorite)
        if (item) {
          setItem({
            ...item,
            _count: {
              ...item._count,
              favorites: data.isFavorite 
                ? item._count.favorites + 1 
                : item._count.favorites - 1
            }
          })
        }
      }
    } catch (error) {
      console.error("收藏失败:", error)
    }
  }

  const handleDelete = async () => {
    if (!confirm("确定要删除这个商品吗？")) return

    try {
      const response = await fetch(`/api/items/${id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        router.push("/")
      }
    } catch (error) {
      console.error("删除失败:", error)
    }
  }

  const handleContactSeller = () => {
    if (!session) {
      router.push("/login")
      return
    }
    if (item) {
      router.push(`/messages/${item.user.id}`)
    }
  }

  const handleShare = async () => {
    const url = `${window.location.origin}/items/${id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const textArea = document.createElement("textarea")
      textArea.value = url
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatTimeAgo = (date: string) => {
    const now = new Date()
    const itemDate = new Date(date)
    const diff = now.getTime() - itemDate.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "刚刚"
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 30) return `${days}天前`
    return itemDate.toLocaleDateString("zh-CN")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 text-lg">商品不存在或已被删除</p>
          <Link href="/" className="text-orange-500 hover:underline mt-4 inline-block">
            返回首页
          </Link>
        </div>
      </div>
    )
  }

  const images = JSON.parse(item.images || "[]")
  const isOwner = session?.user?.id === item.user.id

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/" className="hover:text-orange-500">首页</Link>
          <span>/</span>
          <Link href={`/items?category=${item.category.name}`} className="hover:text-orange-500">
            {item.category.name}
          </Link>
          <span>/</span>
          <span className="text-gray-900">{item.title}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Images */}
          <div>
            <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
              {images.length > 0 ? (
                <Image
                  src={images[currentImageIndex]}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  暂无图片
                </div>
              )}
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white"
                    aria-label="上一张图片"
                  >
                    <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white"
                    aria-label="下一张图片"
                  >
                    <ChevronRight className="w-6 h-6" aria-hidden="true" />
                  </button>
                </>
              )}

              <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 text-white text-sm rounded">
                {currentImageIndex + 1} / {images.length}
              </span>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex space-x-2 mt-4 overflow-x-auto">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 ${
                      index === currentImageIndex
                        ? "border-orange-500"
                        : "border-transparent"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${item.title} ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
              <div className="flex space-x-2">
                <button
                  onClick={handleFavorite}
                  className={`p-2 rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${
                    isFavorite
                      ? "bg-red-50 text-red-500"
                      : "bg-gray-100 text-gray-600 hover:text-red-500"
                  }`}
                  aria-label={isFavorite ? "取消收藏" : "添加收藏"}
                  aria-pressed={isFavorite}
                >
                  <Heart className={`w-6 h-6 ${isFavorite ? "fill-current" : ""}`} aria-hidden="true" />
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 rounded-full bg-gray-100 text-gray-600 hover:text-orange-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label="分享商品链接"
                >
                  {copied ? (
                    <Check className="w-6 h-6 text-green-500" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-6 h-6" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Share Toast */}
            {copied && (
              <div className="fixed top-20 left-1/2 -translate-x-1/2 px-4 py-2 bg-gray-900 text-white rounded-lg shadow-lg z-50" role="status" aria-live="polite">
                链接已复制到剪贴板
              </div>
            )}

            <div className="flex items-baseline space-x-3 mb-6">
              <span className="text-3xl font-bold text-orange-500">
                ¥{item.price.toFixed(0)}
              </span>
              {item.originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  ¥{item.originalPrice.toFixed(0)}
                </span>
              )}
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded">
                {item.condition}
              </span>
              {item.campus && (
                <span className="px-2 py-1 bg-orange-50 text-orange-600 text-sm rounded flex items-center space-x-1">
                  <MapPin className="w-3 h-3" />
                  <span>{getCampusName(item.campus)}</span>
                </span>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center space-x-6 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>{item.viewCount} 浏览</span>
              </div>
              <div className="flex items-center space-x-1">
                <Heart className="w-4 h-4" />
                <span>{item._count.favorites} 收藏</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{formatTimeAgo(item.createdAt)}</span>
              </div>
            </div>

            {/* Seller */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-600 mb-3">卖家信息</h3>
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-14 h-14 rounded-full bg-orange-500 text-white flex items-center justify-center text-xl font-bold">
                  {item.user.avatar ? (
                    <Image
                      src={item.user.avatar}
                      alt={item.user.name}
                      width={56}
                      height={56}
                      className="rounded-full"
                    />
                  ) : (
                    item.user.name[0]
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.user.name}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{item.user.school || "未知学校"}</span>
                  </div>
                </div>
                <Link
                  href={`/user/${item.user.id}`}
                  className="px-4 py-2 border border-orange-500 text-orange-500 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  查看主页
                </Link>
              </div>
            </div>

            {/* Actions */}
            {isOwner ? (
              <div className="flex space-x-4">
                <Link
                  href={`/items/${item.id}/edit`}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                  <span>编辑商品</span>
                </Link>
                <button
                  onClick={handleDelete}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>删除商品</span>
                </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <button 
                  onClick={handleContactSeller}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>联系卖家</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">商品详情</h2>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-gray-600 whitespace-pre-wrap">
              {item.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
