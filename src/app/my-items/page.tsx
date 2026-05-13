"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Plus, Edit2, Trash2, Eye } from "lucide-react"

interface Item {
  id: string
  title: string
  price: number
  originalPrice: number | null
  images: string
  condition: string
  status: string
  viewCount: number
  createdAt: string
  _count: {
    favorites: number
  }
}

export default function MyItemsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"active" | "sold" | "offline">("active")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  const fetchItems = useCallback(async () => {
    try {
      const response = await fetch(`/api/my-items?status=${activeTab}`)
      const data = await response.json()
      if (data.items) {
        setItems(data.items)
      }
    } catch (error) {
      console.error("获取商品失败:", error)
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => {
    if (session) {
      fetchItems()
    }
  }, [session, fetchItems])

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这个商品吗？")) return

    try {
      const response = await fetch(`/api/items/${id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id))
      }
    } catch (error) {
      console.error("删除失败:", error)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/items/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (response.ok) {
        fetchItems()
      }
    } catch (error) {
      console.error("状态更新失败:", error)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)]"></div>
      </div>
    )
  }

  const tabs = [
    { key: "active", label: "出售中" },
    { key: "sold", label: "已售出" },
    { key: "offline", label: "已下架" },
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">我的发布</h1>
          <Link
            href="/items/new"
            className="flex items-center space-x-2 btn-primary"
          >
            <Plus className="w-4 h-4" />
            <span>发布闲置</span>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-6 border-b border-[var(--border)]">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-3 font-medium transition-colors relative ${
                activeTab === tab.key
                  ? "text-[var(--primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />
              )}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[var(--text-secondary)] text-lg mb-4">
              暂无{tabs.find((t) => t.key === activeTab)?.label}的商品
            </p>
            {activeTab === "active" && (
              <Link
                href="/items/new"
                className="inline-block px-6 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
              >
                发布第一个闲置
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const images = JSON.parse(item.images || "[]")
              const firstImage = images[0] || "/placeholder-item.png"

              return (
                <div key={item.id} className="card overflow-hidden">
                  <Link href={`/items/${item.id}`}>
                    <div className="aspect-video relative overflow-hidden bg-[var(--muted)]">
                      <Image
                        src={firstImage}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded">
                        {item.condition}
                      </span>
                    </div>
                  </Link>

                  <div className="p-4">
                    <Link href={`/items/${item.id}`}>
                      <h3 className="font-medium text-[var(--text-primary)] line-clamp-2 mb-2">
                        {item.title}
                      </h3>
                    </Link>

                    <div className="flex items-baseline space-x-2 mb-3">
                      <span className="text-xl font-bold text-[var(--primary)]">
                        ¥{item.price.toFixed(0)}
                      </span>
                      {item.originalPrice && (
                        <span className="text-sm text-[var(--text-muted)] line-through">
                          ¥{item.originalPrice.toFixed(0)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-[var(--text-secondary)] mb-4">
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{item.viewCount} 浏览</span>
                      </div>
                      <span>{item._count.favorites} 收藏</span>
                    </div>

                    <div className="flex space-x-2">
                      <Link
                        href={`/items/${item.id}/edit`}
                        className="flex-1 flex items-center justify-center space-x-1 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span>编辑</span>
                      </Link>
                      
                      {activeTab === "active" && (
                        <button
                          onClick={() => handleStatusChange(item.id, "offline")}
                          className="flex-1 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] transition-colors"
                        >
                          下架
                        </button>
                      )}
                      
                      {activeTab === "offline" && (
                        <button
                          onClick={() => handleStatusChange(item.id, "active")}
                          className="flex-1 py-2 border border-[var(--primary)] text-[var(--primary)] rounded-lg hover:bg-[var(--primary)] hover:text-white transition-colors"
                        >
                          重新上架
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
