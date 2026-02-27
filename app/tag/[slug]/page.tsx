import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tag = await prisma.tag.findUnique({ where: { slug }, include: { posts: true } });
  if (!tag) notFound();

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Tag: {tag.name}</h1>
      {tag.posts.map((post) => (
        <Link key={post.id} href={`/blog/${post.slug}`} className="block py-2 hover:underline">{post.title}</Link>
      ))}
    </div>
  );
}
