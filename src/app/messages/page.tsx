"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { MessageSquare } from "lucide-react"

interface Conversation {
  user: {
    id: string
    name: string
    avatar: string | null
  }
  lastMessage: {
    id: string
    content: string
    createdAt: string
    isRead: boolean
  }
  unreadCount: number
}

export default function MessagesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  const fetchConversations = useCallback(async () => {
    try {
      const response = await fetch("/api/messages")
      const data = await response.json()
      if (data.conversations) {
        setConversations(data.conversations)
      }
    } catch (error) {
      console.error("获取消息列表失败:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session) {
      fetchConversations()
    }
  }, [session, fetchConversations])

  const formatTime = (date: string) => {
    const now = new Date()
    const msgDate = new Date(date)
    const diff = now.getTime() - msgDate.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "刚刚"
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return msgDate.toLocaleDateString("zh-CN")
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">我的消息</h1>

        {conversations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">暂无消息</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              去逛逛
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {conversations.map((conv, index) => (
              <Link
                key={conv.user.id}
                href={`/messages/${conv.user.id}`}
                className={`flex items-center space-x-4 p-4 hover:bg-gray-50 transition-colors ${
                  index !== conversations.length - 1 ? "border-b border-gray-200" : ""
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-orange-500 text-white flex items-center justify-center">
                    {conv.user.avatar ? (
                      <Image
                        src={conv.user.avatar}
                        alt={conv.user.name}
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                    ) : (
                      conv.user.name[0]
                    )}
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium text-gray-900">
                      {conv.user.name}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatTime(conv.lastMessage.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {conv.lastMessage.content}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
