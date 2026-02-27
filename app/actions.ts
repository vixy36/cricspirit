"use server";

import bcrypt from "bcryptjs";
import { PostStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canManagePost, getAuthSession } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/sanitize";
import { generateSlug } from "@/lib/utils";
import { postSchema, taxonomySchema, userSchema } from "@/lib/validators";

async function requireUser() {
  const session = await getAuthSession();
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function savePostAction(formData: FormData) {
  const user = await requireUser();

  try {
    const payload = postSchema.parse({
      id: formData.get("id")?.toString(),
      title: formData.get("title")?.toString(),
      slug: generateSlug(formData.get("slug")?.toString() || formData.get("title")?.toString() || ""),
      content: sanitizeHtml(formData.get("content")?.toString() || ""),
      featuredImage: formData.get("featuredImage")?.toString(),
      status: (formData.get("status")?.toString() as PostStatus) || PostStatus.DRAFT,
      metaTitle: formData.get("metaTitle")?.toString(),
      metaDescription: formData.get("metaDescription")?.toString(),
      categoryIds: formData.getAll("categoryIds").map(String),
      tagIds: formData.getAll("tagIds").map(String)
    });

    if (payload.id) {
      const existing = await prisma.post.findUnique({ where: { id: payload.id } });
      if (!existing) return { error: "Post not found" };
      if (!canManagePost(user.role, existing.authorId, user.id)) return { error: "Forbidden" };

      await prisma.post.update({
        where: { id: payload.id },
        data: {
          title: payload.title,
          slug: payload.slug,
          content: payload.content,
          featuredImage: payload.featuredImage || null,
          status: payload.status,
          metaTitle: payload.metaTitle,
          metaDescription: payload.metaDescription,
          categories: { set: payload.categoryIds.map((id) => ({ id })) },
          tags: { set: payload.tagIds.map((id) => ({ id })) }
        }
      });
    } else {
      await prisma.post.create({
        data: {
          title: payload.title,
          slug: payload.slug,
          content: payload.content,
          featuredImage: payload.featuredImage || null,
          status: payload.status,
          metaTitle: payload.metaTitle,
          metaDescription: payload.metaDescription,
          authorId: user.id,
          categories: { connect: payload.categoryIds.map((id) => ({ id })) },
          tags: { connect: payload.tagIds.map((id) => ({ id })) }
        }
      });
    }

    revalidatePath("/admin/posts");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("savePostAction", error);
    return { error: "Unable to save post" };
  }
}

export async function saveTaxonomyAction(type: "category" | "tag", formData: FormData) {
  const user = await requireUser();
  if (user.role === Role.AUTHOR) return { error: "Forbidden" };

  try {
    const payload = taxonomySchema.parse({
      id: formData.get("id")?.toString(),
      name: formData.get("name")?.toString(),
      slug: generateSlug(formData.get("slug")?.toString() || formData.get("name")?.toString() || "")
    });

    const model = type === "category" ? prisma.category : prisma.tag;
    if (payload.id) {
      await model.update({ where: { id: payload.id }, data: { name: payload.name, slug: payload.slug } });
    } else {
      await model.create({ data: { name: payload.name, slug: payload.slug } });
    }

    revalidatePath(`/admin/${type === "category" ? "categories" : "tags"}`);
    return { success: true };
  } catch (error) {
    console.error("saveTaxonomyAction", error);
    return { error: "Unable to save taxonomy" };
  }
}

export async function saveUserAction(formData: FormData) {
  const user = await requireUser();
  if (user.role !== Role.ADMIN) return { error: "Forbidden" };

  try {
    const payload = userSchema.parse({
      id: formData.get("id")?.toString(),
      name: formData.get("name")?.toString(),
      email: formData.get("email")?.toString(),
      password: formData.get("password")?.toString() || undefined,
      role: formData.get("role")?.toString()
    });

    const passwordHash = payload.password ? await bcrypt.hash(payload.password, 10) : undefined;

    if (payload.id) {
      await prisma.user.update({
        where: { id: payload.id },
        data: { name: payload.name, email: payload.email, role: payload.role, ...(passwordHash ? { password: passwordHash } : {}) }
      });
    } else {
      if (!passwordHash) return { error: "Password required" };
      await prisma.user.create({ data: { name: payload.name, email: payload.email, role: payload.role, password: passwordHash } });
    }
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("saveUserAction", error);
    return { error: "Unable to save user" };
  }
}

export async function uploadMediaAction(formData: FormData) {
  await requireUser();
  const file = formData.get("file") as File | null;
  if (!file) return { error: "File required" };

  try {
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const result = await cloudinary.uploader.upload(`data:${file.type};base64,${base64}`, { folder: "cms-media" });
    const media = await prisma.media.create({ data: { url: result.secure_url, type: file.type.startsWith("video") ? "VIDEO" : "IMAGE" } });
    revalidatePath("/admin/media");
    return { success: true, media };
  } catch (error) {
    console.error("uploadMediaAction", error);
    return { error: "Unable to upload media" };
  }
}


export async function deletePostAction(postId: string) {
  const user = await requireUser();
  try {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return { error: "Post not found" };
    if (!canManagePost(user.role, post.authorId, user.id)) return { error: "Forbidden" };
    await prisma.post.delete({ where: { id: postId } });
    revalidatePath("/admin/posts");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("deletePostAction", error);
    return { error: "Unable to delete post" };
  }
}

export async function deleteTaxonomyAction(type: "category" | "tag", id: string) {
  const user = await requireUser();
  if (user.role === Role.AUTHOR) return { error: "Forbidden" };

  try {
    if (type === "category") {
      await prisma.category.delete({ where: { id } });
      revalidatePath("/admin/categories");
    } else {
      await prisma.tag.delete({ where: { id } });
      revalidatePath("/admin/tags");
    }
    return { success: true };
  } catch (error) {
    console.error("deleteTaxonomyAction", error);
    return { error: "Unable to delete taxonomy" };
  }
}

export async function deleteUserAction(id: string) {
  const user = await requireUser();
  if (user.role !== Role.ADMIN) return { error: "Forbidden" };
  if (id === user.id) return { error: "Cannot delete your own account" };

  try {
    await prisma.user.delete({ where: { id } });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("deleteUserAction", error);
    return { error: "Unable to delete user" };
  }
}

export async function deleteMediaAction(id: string) {
  await requireUser();
  try {
    await prisma.media.delete({ where: { id } });
    revalidatePath("/admin/media");
    return { success: true };
  } catch (error) {
    console.error("deleteMediaAction", error);
    return { error: "Unable to delete media" };
  }
}
