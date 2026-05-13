"use client"

import { useState, useEffect, useRef, use, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, Send } from "lucide-react"

interface Message {
  id: string
  content: string
  createdAt: string
  isRead: boolean
  sender: {
    id: string
    name: string
    avatar: string | null
  }
  receiver: {
    id: string
    name: string
    avatar: string | null
  }
  item?: {
    id: string
    title: string
    images: string
    price: number
  } | null
}

interface OtherUser {
  id: string
  name: string
  avatar: string | null
  school: string | null
}

export default function ConversationPage({ params }: { params: Promise<{ userId: string }> }) {
  const resolvedParams = use(params)
  const { data: session, status } = useSession()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([])
  const [otherUser, setOtherUser] = useState<OtherUser | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  const fetchConversation = useCallback(async () => {
    try {
      const response = await fetch(`/api/messages/${resolvedParams.userId}`)
      const data = await response.json()
      if (data.messages) {
        setMessages(data.messages)
        setOtherUser(data.otherUser)
      }
    } catch (error) {
      console.error("获取对话失败:", error)
    } finally {
      setLoading(false)
    }
  }, [resolvedParams.userId])

  useEffect(() => {
    if (session && resolvedParams.userId) {
      fetchConversation()
    }
  }, [session, resolvedParams.userId, fetchConversation])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    console.log("开始发送消息...")
    setSending(true)
    try {
      const response = await fetch(`/api/messages/${resolvedParams.userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newMessage.trim(),
        }),
      })

      console.log("API响应状态:", response.status)
      const data = await response.json()
      console.log("API返回数据:", data)

      if (data.message) {
        setMessages([...messages, data.message])
        setNewMessage("")
      } else if (data.error) {
        alert(data.error || "发送失败")
      }
    } catch (error) {
      console.error("发送消息失败:", error)
      alert("发送消息失败，请重试")
    } finally {
      setSending(false)
    }
  }

  const formatTime = (date: string) => {
    const msgDate = new Date(date)
    return msgDate.toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!session || !otherUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center">
                {otherUser.avatar ? (
                  <Image
                    src={otherUser.avatar}
                    alt={otherUser.name}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                ) : (
                  otherUser.name[0]
                )}
              </div>
              <div>
                <h2 className="font-medium text-gray-900">{otherUser.name}</h2>
                <p className="text-xs text-gray-500">{otherUser.school || "校园用户"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
          {messages.map((message) => {
            const isMe = message.sender.id === session.user.id

            return (
              <div
                key={message.id}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-xs lg:max-w-md ${isMe ? "order-2" : "order-1"}`}>
                  <div
                    className={`px-4 py-2 rounded-2xl ${
                      isMe
                        ? "bg-orange-500 text-white rounded-br-md"
                        : "bg-white border border-gray-200 text-gray-900 rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                  <p
                    className={`text-xs text-gray-400 mt-1 ${
                      isMe ? "text-right" : "text-left"
                    }`}
                  >
                    {formatTime(message.createdAt)}
                  </p>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <form onSubmit={sendMessage} className="flex items-center space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="输入消息..."
              className="flex-1 px-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              className="p-2.5 bg-orange-500 text-white rounded-full hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
            >
              {sending ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
