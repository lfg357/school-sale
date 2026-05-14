import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import testData from "@/lib/testData";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    const createdUsers: Array<{ id: string; name: string; email: string }> = [];
    for (const userData of testData.users) {
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = await prisma.user.create({
          data: {
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
            school: userData.school,
          },
        });
        createdUsers.push(user);
      } else {
        createdUsers.push(existingUser);
      }
    }

    // 获取分类ID映射
    const categories = await prisma.category.findMany();
    const categoryMap: Record<string, string> = {};
    categories.forEach((cat) => {
      categoryMap[cat.name] = cat.id;
    });

    // 如果没有分类，先创建默认分类
    if (categories.length === 0) {
      const defaultCategories = [
        { name: "电子产品", description: "手机、电脑、平板等", sortOrder: 1 },
        { name: "书籍教材", description: "教材、考研、考公等", sortOrder: 2 },
        { name: "生活用品", description: "日用品、收纳、清洁等", sortOrder: 3 },
        { name: "服饰鞋包", description: "衣服、鞋子、包包等", sortOrder: 4 },
        { name: "美妆护肤", description: "化妆品、护肤品等", sortOrder: 5 },
        { name: "运动健身", description: "运动装备、健身器材等", sortOrder: 6 },
        { name: "票券卡类", description: "优惠券、会员卡等", sortOrder: 7 },
        { name: "其他", description: "其他二手物品", sortOrder: 8 },
      ];

      for (const cat of defaultCategories) {
        const created = await prisma.category.create({ data: cat });
        categoryMap[cat.name] = created.id;
      }
    }

    // 创建测试商品，分配给不同用户
    const createdItems = [];
    const defaultCategoryId = Object.values(categoryMap)[0];
    
    for (let i = 0; i < testData.items.length; i++) {
      const itemData = testData.items[i];
      const userId = createdUsers[i % createdUsers.length].id;
      const categoryId = categoryMap[itemData.category] || defaultCategoryId;

      if (!categoryId) {
        console.error("没有可用的分类，商品创建失败:", itemData.title);
        continue;
      }

      // 检查是否已存在
      const existingItem = await prisma.item.findFirst({
        where: { title: itemData.title, userId },
      });

      if (!existingItem) {
        const item = await prisma.item.create({
          data: {
            title: itemData.title,
            description: itemData.description,
            price: itemData.price,
            originalPrice: itemData.originalPrice,
            condition: itemData.condition,
            images: JSON.stringify([
              `https://neeko-copilot.bytedance.net/api/text_to_image?prompt=${encodeURIComponent(
                itemData.title + " product photo white background"
              )}&image_size=square`,
            ]),
            categoryId,
            userId,
            campus: (itemData as { campus?: string }).campus || null,
          },
        });
        createdItems.push(item);
      }
    }

    return NextResponse.json({
      message: "测试数据初始化成功",
      usersCreated: createdUsers.length,
      itemsCreated: createdItems.length,
      users: createdUsers.map((u) => ({ id: u.id, name: u.name, email: u.email })),
    });
  } catch (error) {
    console.error("初始化测试数据失败:", error);
    return NextResponse.json(
      { error: "初始化测试数据失败" },
      { status: 500 }
    );
  }
}
