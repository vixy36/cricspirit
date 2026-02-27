"use client";

import { Role } from "@prisma/client";
import { useTransition } from "react";
import toast from "react-hot-toast";
import { saveUserAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function UserForm() {
  const [pending, startTransition] = useTransition();

  function action(formData: FormData) {
    startTransition(async () => {
      const result = await saveUserAction(formData);
      if (result.error) toast.error(result.error);
      else toast.success("User saved");
    });
  }

  return (
    <form action={action} className="mb-4 grid gap-2 md:grid-cols-4">
      <Input name="name" placeholder="Name" required />
      <Input name="email" type="email" placeholder="Email" required />
      <Input name="password" type="password" placeholder="Password" required />
      <select name="role" defaultValue={Role.AUTHOR} className="h-10 rounded-md border px-3">
        <option value={Role.ADMIN}>Admin</option>
        <option value={Role.EDITOR}>Editor</option>
        <option value={Role.AUTHOR}>Author</option>
      </select>
      <Button type="submit" disabled={pending} className="md:col-span-4 md:w-40">Create User</Button>
    </form>
  );
}
