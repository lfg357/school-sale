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

    const userId = session.user.id

    const [itemsCount, favoritesCount, messagesCount] = await Promise.all([
      prisma.item.count({
        where: { userId },
      }),
      prisma.favorite.count({
        where: { userId },
      }),
      prisma.message.count({
        where: {
          OR: [
            { senderId: userId },
            { receiverId: userId },
          ],
        },
      }),
    ])

    return NextResponse.json({
      stats: {
        itemsCount,
        favoritesCount,
        messagesCount,
      },
    })
  } catch (error) {
    console.error("获取统计错误:", error)
    return NextResponse.json(
      { error: "获取统计失败" },
      { status: 500 }
    )
  }
}
