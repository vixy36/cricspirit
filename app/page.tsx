import Image from "next/image";
import Link from "next/link";
import { PostStatus } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { status: PostStatus.PUBLISHED },
    orderBy: { createdAt: "desc" },
    include: { author: true, categories: true, tags: true }
  });

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-3xl font-bold">CricSpirit Blog</h1>
      <div className="grid gap-4">
        {posts.map((post) => (
          <Card key={post.id}>
            {post.featuredImage ? <Image src={post.featuredImage} alt={post.title} width={900} height={400} className="mb-3 h-48 w-full rounded object-cover" /> : null}
            <Link href={`/blog/${post.slug}`} className="text-xl font-semibold hover:underline">{post.title}</Link>
            <p className="mt-2 text-sm text-muted-foreground">By {post.author.name}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
