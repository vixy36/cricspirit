"use client";

import { useTransition } from "react";
import toast from "react-hot-toast";
import { uploadMediaAction } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function MediaUploadForm() {
  const [pending, startTransition] = useTransition();

  function action(formData: FormData) {
    startTransition(async () => {
      const result = await uploadMediaAction(formData);
      if (result.error) toast.error(result.error);
      else toast.success("Uploaded");
    });
  }

  return (
    <form action={action} className="mb-4 flex items-center gap-2">
      <input type="file" name="file" accept="image/*,video/*" required />
      <Button type="submit" disabled={pending}>{pending ? "Uploading..." : "Upload"}</Button>
    </form>
  );
}
