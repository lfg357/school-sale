import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { userId: otherUserId } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    if (!otherUserId) {
      return NextResponse.json(
        { error: "用户ID不存在" },
        { status: 400 }
      )
    }

    const currentUserId = session.user.id

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: currentUserId },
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
        createdAt: "asc",
      },
    })

    await prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    })

    const otherUser = await prisma.user.findUnique({
      where: { id: otherUserId },
      select: {
        id: true,
        name: true,
        avatar: true,
        school: true,
      },
    })

    return NextResponse.json({
      messages,
      otherUser,
    })
  } catch (error) {
    console.error("获取对话详情错误:", error)
    return NextResponse.json(
      { error: "获取对话详情失败" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { userId } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: "用户ID不存在" },
        { status: 400 }
      )
    }

    const body = await req.json()
    const { content, itemId } = body

    if (!content) {
      return NextResponse.json(
        { error: "消息内容不能为空" },
        { status: 400 }
      )
    }

    const message = await prisma.message.create({
      data: {
        content,
        senderId: session.user.id,
        receiverId: userId,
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
