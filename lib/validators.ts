import { PostStatus, Role } from "@prisma/client";
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const postSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3),
  slug: z.string().min(3),
  content: z.string().min(10),
  featuredImage: z.string().url().optional().or(z.literal("")),
  status: z.nativeEnum(PostStatus),
  metaTitle: z.string().min(3).max(100),
  metaDescription: z.string().min(10).max(160),
  categoryIds: z.array(z.string()).default([]),
  tagIds: z.array(z.string()).default([])
});

export const taxonomySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  slug: z.string().min(2)
});

export const userSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).optional(),
  role: z.nativeEnum(Role)
});
