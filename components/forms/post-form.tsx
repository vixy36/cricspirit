"use client";

import { PostStatus } from "@prisma/client";
import { useMemo, useTransition } from "react";
import toast from "react-hot-toast";
import { savePostAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateSlug } from "@/lib/utils";
import { RichTextEditor } from "./rich-text-editor";

type TaxonomyOption = { id: string; name: string };
type EditablePost = {
  id: string;
  title: string;
  slug: string;
  content: string;
  featuredImage: string | null;
  metaTitle: string;
  metaDescription: string;
  status: PostStatus;
  categories: TaxonomyOption[];
  tags: TaxonomyOption[];
};

export function PostForm({ post, categories, tags }: { post?: EditablePost; categories: TaxonomyOption[]; tags: TaxonomyOption[] }) {
  const [pending, startTransition] = useTransition();
  const selectedCategoryIds = useMemo(() => new Set(post?.categories.map((c) => c.id) ?? []), [post]);
  const selectedTagIds = useMemo(() => new Set(post?.tags.map((t) => t.id) ?? []), [post]);

  function action(formData: FormData) {
    if (!formData.get("slug")?.toString()) {
      const title = formData.get("title")?.toString() ?? "";
      formData.set("slug", generateSlug(title));
    }

    startTransition(async () => {
      const result = await savePostAction(formData);
      if (result.error) toast.error(result.error);
      else toast.success("Post saved");
    });
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" defaultValue={post?.id} />
      <Input name="title" defaultValue={post?.title} placeholder="Post title" required />
      <Input name="slug" defaultValue={post?.slug} placeholder="post-slug (auto-generated if blank)" />
      <RichTextEditor name="content" defaultValue={post?.content} />
      <Input name="featuredImage" defaultValue={post?.featuredImage ?? ""} placeholder="https://..." />
      <Input name="metaTitle" defaultValue={post?.metaTitle} placeholder="SEO meta title" required />
      <Input name="metaDescription" defaultValue={post?.metaDescription} placeholder="SEO meta description" required />
      <select name="status" defaultValue={post?.status ?? PostStatus.DRAFT} className="h-10 rounded-md border px-3">
        <option value={PostStatus.DRAFT}>Draft</option>
        <option value={PostStatus.PUBLISHED}>Published</option>
      </select>
      <div className="grid gap-2 md:grid-cols-2">
        <div>
          <p className="mb-1 text-sm font-medium">Categories</p>
          {categories.map((category) => (
            <label key={category.id} className="flex gap-2 text-sm">
              <input type="checkbox" name="categoryIds" value={category.id} defaultChecked={selectedCategoryIds.has(category.id)} />
              {category.name}
            </label>
          ))}
        </div>
        <div>
          <p className="mb-1 text-sm font-medium">Tags</p>
          {tags.map((tag) => (
            <label key={tag.id} className="flex gap-2 text-sm">
              <input type="checkbox" name="tagIds" value={tag.id} defaultChecked={selectedTagIds.has(tag.id)} />
              {tag.name}
            </label>
          ))}
        </div>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save Post"}</Button>
    </form>
  );
}
