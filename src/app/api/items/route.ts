import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createItemSchema = z.object({
  title: z.string().min(2, "标题至少2个字符").max(100, "标题最多100个字符"),
  description: z.string().max(2000, "描述最多2000个字符").optional().or(z.literal("")),
  price: z.number().positive("价格必须大于0"),
  originalPrice: z.number().positive("原价必须大于0").optional(),
  categoryId: z.string().min(1, "请选择分类"),
  condition: z.string().min(1, "请选择新旧程度"),
  images: z.array(z.string()).min(1, "至少上传一张图片").max(9, "最多上传9张图片"),
  campus: z.string().optional(),
})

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

    const processedData = {
      title: body.title,
      description: body.description || "",
      price: typeof body.price === "string" ? parseFloat(body.price) : body.price,
      originalPrice: (body.originalPrice != null && body.originalPrice !== "") 
        ? (typeof body.originalPrice === "string" ? parseFloat(body.originalPrice) : body.originalPrice)
        : undefined,
      categoryId: body.categoryId,
      condition: body.condition,
      images: body.images,
      campus: body.campus,
    }

    console.log("[API/items] 预处理后的数据:", processedData)

    // 验证输入数据
    const result = createItemSchema.safeParse(processedData)
    if (!result.success) {
      const errorMessages = result.error.issues.map(issue => issue.message)
      const errorMessage = errorMessages.length > 0 ? errorMessages.join("；") : "输入数据验证失败"
      return NextResponse.json(
        { error: errorMessage, errors: errorMessages },
        { status: 400 }
      )
    }

    const { title, description, price, originalPrice, categoryId, condition, images, campus } = result.data

    const item = await prisma.item.create({
      data: {
        title,
        description: description ?? "",
        price,
        originalPrice,
        categoryId,
        condition,
        images: JSON.stringify(images),
        userId: session.user.id,
        status: "active",
        campus: campus || null,
      },
      include: {
        category: {
          select: {
            name: true,
          },
        },
        user: {
          select: {
            name: true,
            school: true,
          },
        },
      },
    })

    return NextResponse.json(
      { 
        message: "发布成功",
        item,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("[API/items] 发布商品错误:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: "发布失败，请稍后重试" },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const categoryId = searchParams.get("category")
    const search = searchParams.get("search")
    const campus = searchParams.get("campus")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {
      status: "active",
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ]
    }

    if (campus && campus !== "all") {
      where.campus = campus
    }

    const skip = (page - 1) * limit

    const [items, total] = await Promise.all([
      prisma.item.findMany({
        where,
        include: {
          user: {
            select: {
              name: true,
              school: true,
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
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.item.count({ where }),
    ])

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("获取商品列表错误:", error)
    return NextResponse.json(
      { error: "获取商品列表失败" },
      { status: 500 }
    )
  }
}
