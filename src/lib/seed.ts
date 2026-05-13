import { prisma } from './prisma'

async function main() {
  // 创建商品分类
  const categories = [
    { name: '电子产品', icon: 'smartphone', description: '手机、电脑、平板等电子设备', sortOrder: 1 },
    { name: '书籍教材', icon: 'book', description: '教材、参考书、课外读物', sortOrder: 2 },
    { name: '生活用品', icon: 'home', description: '日用品、小家电、家具', sortOrder: 3 },
    { name: '服装鞋帽', icon: 'shirt', description: '衣服、鞋子、配饰', sortOrder: 4 },
    { name: '美妆护肤', icon: 'sparkles', description: '化妆品、护肤品', sortOrder: 5 },
    { name: '运动户外', icon: 'dumbbell', description: '运动器材、户外用品', sortOrder: 6 },
    { name: '零食食品', icon: 'cookie', description: '零食、饮料、特产', sortOrder: 7 },
    { name: '其他', icon: 'more-horizontal', description: '其他物品', sortOrder: 8 },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    })
  }

  console.log('分类数据初始化完成')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
