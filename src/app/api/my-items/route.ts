import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "请先登录" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") || "active"

    const items = await prisma.item.findMany({
      where: {
        userId: session.user.id,
        status,
      },
      include: {
        _count: {
          select: {
            favorites: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json({ items })
  } catch (error) {
    console.error("获取我的商品错误:", error)
    return NextResponse.json(
      { error: "获取商品列表失败" },
      { status: 500 }
    )
  }
}
