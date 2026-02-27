"use client";

import { useTransition } from "react";
import toast from "react-hot-toast";
import { saveTaxonomyAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TaxonomyForm({ type }: { type: "category" | "tag" }) {
  const [pending, startTransition] = useTransition();

  function action(formData: FormData) {
    startTransition(async () => {
      const result = await saveTaxonomyAction(type, formData);
      if (result.error) toast.error(result.error);
      else toast.success(`${type} saved`);
    });
  }

  return (
    <form action={action} className="mb-4 flex gap-2">
      <Input name="name" placeholder={`New ${type} name`} required />
      <Input name="slug" placeholder="optional-slug" />
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Add"}</Button>
    </form>
  );
}
