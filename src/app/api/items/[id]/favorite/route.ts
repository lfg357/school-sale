import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id: itemId } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    const item = await prisma.item.findUnique({
      where: { id: itemId },
    })

    if (!item) {
      return NextResponse.json(
        { error: "商品不存在" },
        { status: 404 }
      )
    }

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_itemId: {
          userId,
          itemId,
        },
      },
    })

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: {
          userId_itemId: {
            userId,
            itemId,
          },
        },
      })
      return NextResponse.json({ isFavorite: false })
    } else {
      await prisma.favorite.create({
        data: {
          userId,
          itemId,
        },
      })
      return NextResponse.json({ isFavorite: true })
    }
  } catch (error) {
    console.error("收藏操作错误:", error)
    return NextResponse.json(
      { error: "操作失败" },
      { status: 500 }
    )
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id: itemId } = await params

    if (!session?.user?.id) {
      return NextResponse.json({ isFavorite: false })
    }

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_itemId: {
          userId: session.user.id,
          itemId,
        },
      },
    })

    return NextResponse.json({ isFavorite: !!favorite })
  } catch (error) {
    console.error("获取收藏状态错误:", error)
    return NextResponse.json({ isFavorite: false })
  }
}
