"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { 
  User, 
  Package, 
  Heart, 
  MessageSquare, 
  Settings,
  MapPin,
  Calendar,
  ChevronRight
} from "lucide-react"

interface UserStats {
  itemsCount: number
  favoritesCount: number
  messagesCount: number
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<UserStats>({
    itemsCount: 0,
    favoritesCount: 0,
    messagesCount: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch("/api/profile/stats")
      const data = await response.json()
      if (data.stats) {
        setStats(data.stats)
      }
    } catch (error) {
      console.error("获取统计失败:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session) {
      fetchStats()
    }
  }, [session, fetchStats])

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)]"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const menuItems = [
    {
      icon: Package,
      label: "我的发布",
      href: "/my-items",
      count: stats.itemsCount,
    },
    {
      icon: Heart,
      label: "我的收藏",
      href: "/favorites",
      count: stats.favoritesCount,
    },
    {
      icon: MessageSquare,
      label: "我的消息",
      href: "/messages",
      count: stats.messagesCount,
    },
    {
      icon: Settings,
      label: "账号设置",
      href: "/settings",
    },
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Profile Card */}
        <div className="card p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-3xl font-bold">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || ""}
                  width={80}
                  height={80}
                  className="rounded-full"
                />
              ) : (
                session.user.name?.[0] || <User className="w-8 h-8" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{session.user.name}</h1>
              <p className="text-[var(--text-secondary)]">{session.user.email}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>未知学校</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>加入于 2024</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-[var(--primary)]">{stats.itemsCount}</p>
            <p className="text-sm text-[var(--text-secondary)]">发布</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-[var(--primary)]">{stats.favoritesCount}</p>
            <p className="text-sm text-[var(--text-secondary)]">收藏</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-[var(--primary)]">{stats.messagesCount}</p>
            <p className="text-sm text-[var(--text-secondary)]">消息</p>
          </div>
        </div>

        {/* Menu */}
        <div className="card overflow-hidden">
          {menuItems.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center justify-between p-4 hover:bg-[var(--muted)] transition-colors ${
                index !== menuItems.length - 1 ? "border-b border-[var(--border)]" : ""
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-medium">{item.label}</span>
              </div>
              <div className="flex items-center space-x-2">
                {item.count !== undefined && (
                  <span className="px-2 py-1 bg-[var(--muted)] text-[var(--text-secondary)] text-sm rounded-full">
                    {item.count}
                  </span>
                )}
                <ChevronRight className="w-5 h-5 text-[var(--text-muted)]" />
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-6">
          <Link
            href="/items/new"
            className="block w-full btn-primary py-4 text-center text-lg"
          >
            发布闲置
          </Link>
        </div>
      </div>
    </div>
  )
}
