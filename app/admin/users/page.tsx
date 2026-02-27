import { Role } from "@prisma/client";
import { deleteUserAction } from "@/app/actions";
import { UserForm } from "@/components/forms/user-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function UsersPage() {
  const session = await getAuthSession();
  if (session?.user.role !== Role.ADMIN) {
    return <Card>Only administrators can view user management.</Card>;
  }

  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <Card>
      <h1 className="mb-4 text-xl font-semibold">Users</h1>
      <UserForm />
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between border-b py-2 text-sm">
          <span>{user.name} - {user.email} - {user.role}</span>
          <form action={deleteUserAction.bind(null, user.id)}>
            <Button variant="outline" type="submit" disabled={user.id === session.user.id}>Delete</Button>
          </form>
        </div>
      ))}
    </Card>
  );
}
