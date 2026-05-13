import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(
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

    const { status: newStatus } = await req.json()

    if (!["active", "sold", "offline"].includes(newStatus)) {
      return NextResponse.json(
        { error: "无效的状态" },
        { status: 400 }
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
        { error: "无权修改此商品" },
        { status: 403 }
      )
    }

    const updatedItem = await prisma.item.update({
      where: { id },
      data: { status: newStatus },
    })

    return NextResponse.json({ item: updatedItem })
  } catch (error) {
    console.error("更新商品状态错误:", error)
    return NextResponse.json(
      { error: "更新失败" },
      { status: 500 }
    )
  }
}
