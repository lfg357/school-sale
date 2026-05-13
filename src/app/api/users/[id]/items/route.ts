import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const items = await prisma.item.findMany({
      where: {
        userId: id,
        status: "active",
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
    console.error("获取用户商品错误:", error)
    return NextResponse.json(
      { error: "获取用户商品失败" },
      { status: 500 }
    )
  }
}
