"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RichTextEditor({ name, defaultValue = "" }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => document.execCommand("bold")}>Bold</Button>
        <Button type="button" variant="outline" onClick={() => document.execCommand("italic")}>Italic</Button>
      </div>
      <div
        className="min-h-40 rounded-md border p-3"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => setValue(e.currentTarget.innerHTML)}
        dangerouslySetInnerHTML={{ __html: defaultValue }}
      />
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
