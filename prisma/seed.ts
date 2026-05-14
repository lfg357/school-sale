import { PrismaClient } from '@prisma/client'
import testData from '../src/lib/testData'

const prisma = new PrismaClient()

async function main() {
  console.log('开始初始化数据库...')

  // 创建分类
  const categories = [
    { name: '电子产品', description: '手机、电脑、平板等', sortOrder: 1 },
    { name: '书籍教材', description: '教材、考研、考公等', sortOrder: 2 },
    { name: '生活用品', description: '家具、日用品等', sortOrder: 3 },
    { name: '服装鞋帽', description: '衣服、鞋子、帽子等', sortOrder: 4 },
    { name: '运动户外', description: '运动器材、户外装备等', sortOrder: 5 },
    { name: '美妆护肤', description: '化妆品、护肤品等', sortOrder: 6 },
    { name: '虚拟物品', description: '游戏账号、虚拟货币等', sortOrder: 7 },
    { name: '其他', description: '其他类别', sortOrder: 8 },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    })
  }
  console.log('分类创建完成')

  // 创建测试用户
  for (const userData of testData.users) {
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    })

    if (!existingUser) {
      await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: userData.password,
          school: userData.school,
        },
      })
    }
  }
  console.log('用户创建完成')

  // 创建测试商品
  const allCategories = await prisma.category.findMany()
  const categoryMap: Record<string, string> = {}
  allCategories.forEach((cat) => {
    categoryMap[cat.name] = cat.id
  })

  const users = await prisma.user.findMany()

  for (let i = 0; i < testData.items.length; i++) {
    const itemData = testData.items[i]
    const userId = users[i % users.length].id
    const categoryId = categoryMap[itemData.category] || allCategories[0].id

    const existingItem = await prisma.item.findFirst({
      where: { title: itemData.title, userId },
    })

    if (!existingItem) {
      await prisma.item.create({
        data: {
          title: itemData.title,
          description: itemData.description,
          price: itemData.price,
          originalPrice: itemData.originalPrice,
          condition: itemData.condition,
          images: JSON.stringify([
            `https://neeko-copilot.bytedance.net/api/text_to_image?prompt=${encodeURIComponent(
              itemData.title + ' product photo white background'
            )}&image_size=square`,
          ]),
          categoryId,
          userId,
          campus: (itemData as { campus?: string }).campus || null,
        },
      })
    }
  }
  console.log('商品创建完成')

  console.log('数据库初始化完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
