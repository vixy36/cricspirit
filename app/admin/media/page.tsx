import Image from "next/image";
import { deleteMediaAction } from "@/app/actions";
import { MediaUploadForm } from "@/components/forms/media-upload-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function MediaPage() {
  const media = await prisma.media.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <Card>
      <h1 className="mb-4 text-xl font-semibold">Media Manager</h1>
      <MediaUploadForm />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {media.map((item) => (
          <div key={item.id} className="rounded border p-2">
            <Image src={item.url} alt={item.id} width={200} height={120} className="h-24 w-full rounded object-cover" />
            <form className="mt-2" action={deleteMediaAction.bind(null, item.id)}>
              <Button variant="outline" type="submit" className="w-full">Delete</Button>
            </form>
          </div>
        ))}
      </div>
    </Card>
  );
}
