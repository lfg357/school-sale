import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: session.user.id },
          { receiverId: session.user.id },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        item: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    type ConversationEntry = {
      user: { id: string; name: string; avatar: string | null }
      lastMessage: (typeof messages)[number]
      unreadCount: number
    }
    const conversations: Record<string, ConversationEntry> = {}
    messages.forEach((msg) => {
      const otherUser = msg.senderId === session.user.id ? msg.receiver : msg.sender
      const conversationKey = otherUser.id

      if (!conversations[conversationKey]) {
        conversations[conversationKey] = {
          user: otherUser,
          lastMessage: msg,
          unreadCount: 0,
        }
      }

      if (!msg.isRead && msg.receiverId === session.user.id) {
        conversations[conversationKey].unreadCount++
      }
    })

    return NextResponse.json({
      conversations: Object.values(conversations),
    })
  } catch (error) {
    console.error("获取消息列表错误:", error)
    return NextResponse.json(
      { error: "获取消息列表失败" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { receiverId, itemId, content } = body

    if (!receiverId || !content) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      )
    }

    const message = await prisma.message.create({
      data: {
        content,
        senderId: session.user.id,
        receiverId,
        itemId: itemId || null,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        item: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
          },
        },
      },
    })

    return NextResponse.json({ message })
  } catch (error) {
    console.error("发送消息错误:", error)
    return NextResponse.json(
      { error: "发送消息失败" },
      { status: 500 }
    )
  }
}
