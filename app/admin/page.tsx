import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [postCount, userCount] = await Promise.all([prisma.post.count(), prisma.user.count()]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h2 className="text-sm text-muted-foreground">Posts</h2>
        <p className="text-3xl font-bold">{postCount}</p>
      </Card>
      <Card>
        <h2 className="text-sm text-muted-foreground">Users</h2>
        <p className="text-3xl font-bold">{userCount}</p>
      </Card>
    </div>
  );
}
