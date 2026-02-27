import { deleteTaxonomyAction } from "@/app/actions";
import { TaxonomyForm } from "@/components/forms/taxonomy-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function TagsPage() {
  const tags = await prisma.tag.findMany({ orderBy: { name: "asc" } });

  return (
    <Card>
      <h1 className="mb-4 text-xl font-semibold">Tags</h1>
      <TaxonomyForm type="tag" />
      {tags.map((item) => (
        <div key={item.id} className="flex items-center justify-between border-b py-2 text-sm">
          <span>{item.name} <span className="text-muted-foreground">({item.slug})</span></span>
          <form action={deleteTaxonomyAction.bind(null, "tag", item.id)}>
            <Button variant="outline" type="submit">Delete</Button>
          </form>
        </div>
      ))}
    </Card>
  );
}
