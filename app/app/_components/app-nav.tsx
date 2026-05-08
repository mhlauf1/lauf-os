"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/app", label: "Projects" },
  { href: "/app/contacts", label: "Contacts" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-0 px-4">
      {tabs.map((tab) => {
        const active =
          tab.href === "/app"
            ? pathname === "/app"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`border-b-2 px-4 pb-2 text-sm font-medium transition-colors ${
              active
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
