"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/", label: "Overview" },
  { href: "/students", label: "Students" },
  { href: "/parents", label: "Parents" },
  { href: "/advisors", label: "Advisors" },
  { href: "/courses", label: "Courses" },
  { href: "/preferences", label: "Preferences" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex h-screen w-56 flex-col border-r border-cyan-100 bg-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <Image
          src="/university_logo.png"
          alt="University logo"
          width={32}
          height={32}
          className="h-8 w-8 object-contain"
        />
        <div>
          <p className="text-sm font-semibold text-gray-900">Academic Advisor</p>
          <p className="text-xs text-gray-500">Admin Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map((link) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                active
                  ? "bg-cyan-600 text-white"
                  : "text-gray-700 hover:bg-cyan-50"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cyan-100 p-3">
        <button
          onClick={handleSignOut}
          className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-cyan-50"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
