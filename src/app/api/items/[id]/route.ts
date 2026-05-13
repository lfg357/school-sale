import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const item = await prisma.item.findUnique({
      where: {
        id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            school: true,
            bio: true,
            createdAt: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            favorites: true,
            comments: true,
          },
        },
      },
    })

    if (!item) {
      return NextResponse.json(
        { error: "商品不存在" },
        { status: 404 }
      )
    }

    await prisma.item.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    })

    return NextResponse.json({ item })
  } catch (error) {
    console.error("获取商品详情错误:", error)
    return NextResponse.json(
      { error: "获取商品详情失败" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const { id } = await params

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    const item = await prisma.item.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json(
        { error: "商品不存在" },
        { status: 404 }
      )
    }

    if (item.userId !== session.user.id) {
      return NextResponse.json(
        { error: "无权删除此商品" },
        { status: 403 }
      )
    }

    await prisma.item.delete({
      where: { id },
    })

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除商品错误:", error)
    return NextResponse.json(
      { error: "删除失败" },
      { status: 500 }
    )
  }
}
