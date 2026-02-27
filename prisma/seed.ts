import bcrypt from "bcryptjs";
import { PostStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateSlug } from "@/lib/utils";

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@cms.local" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@cms.local",
      password: adminPassword,
      role: Role.ADMIN
    }
  });

  const category = await prisma.category.upsert({
    where: { slug: "general" },
    update: {},
    create: { name: "General", slug: "general" }
  });

  const tag = await prisma.tag.upsert({
    where: { slug: "welcome" },
    update: {},
    create: { name: "Welcome", slug: "welcome" }
  });

  await prisma.post.upsert({
    where: { slug: "hello-cms" },
    update: {},
    create: {
      title: "Hello CMS",
      slug: generateSlug("Hello CMS"),
      content: "<p>Production-ready CMS starter is live.</p>",
      status: PostStatus.PUBLISHED,
      metaTitle: "Hello CMS",
      metaDescription: "Starter post for the CMS",
      authorId: admin.id,
      categories: { connect: [{ id: category.id }] },
      tags: { connect: [{ id: tag.id }] }
    }
  });
}

main().finally(async () => prisma.$disconnect());
