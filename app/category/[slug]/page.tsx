import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug }, include: { posts: true } });
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Category: {category.name}</h1>
      {category.posts.map((post) => (
        <Link key={post.id} href={`/blog/${post.slug}`} className="block py-2 hover:underline">{post.title}</Link>
      ))}
    </div>
  );
}
