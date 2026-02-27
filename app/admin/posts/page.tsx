import Link from "next/link";
import { deletePostAction } from "@/app/actions";
import { PostForm } from "@/components/forms/post-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function AdminPostsPage() {
  const [posts, categories, tags] = await Promise.all([
    prisma.post.findMany({ orderBy: { updatedAt: "desc" }, include: { categories: true, tags: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } })
  ]);

  const latestPost = posts[0];

  return (
    <div className="space-y-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">{latestPost ? `Edit: ${latestPost.title}` : "Create Post"}</h1>
        <PostForm post={latestPost} categories={categories} tags={tags} />
      </Card>
      <Card>
        <h2 className="mb-2 text-lg font-semibold">Existing Posts</h2>
        <div className="space-y-2">
          {posts.map((post) => (
            <div key={post.id} className="flex items-center justify-between border-b py-2 text-sm">
              <span>{post.title}</span>
              <div className="flex items-center gap-2">
                <Link className="hover:underline" href={`/blog/${post.slug}`}>View</Link>
                <form action={deletePostAction.bind(null, post.id)}>
                  <Button variant="outline" type="submit">Delete</Button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
