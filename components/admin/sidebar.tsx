import Link from "next/link";

const links = [
  ["Overview", "/admin"],
  ["Posts", "/admin/posts"],
  ["Categories", "/admin/categories"],
  ["Tags", "/admin/tags"],
  ["Media", "/admin/media"],
  ["Users", "/admin/users"]
] as const;

export function AdminSidebar() {
  return (
    <aside className="w-56 border-r p-4">
      <h2 className="mb-4 text-lg font-semibold">CMS Panel</h2>
      <nav className="space-y-2">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="block rounded px-2 py-1 text-sm hover:bg-muted">
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
