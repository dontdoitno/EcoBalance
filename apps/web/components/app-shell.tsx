"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { dict } from "@/lib/dictionaries/ru";
import { api } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useSession();

  async function handleLogout() {
    await api.POST("/auth/logout");
    queryClient.setQueryData(["me"], null);
    router.push("/");
  }

  const links = [
    { href: "/dashboard", label: dict.nav.dashboard },
    { href: "/profile", label: dict.nav.profile },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-border bg-bg-raised">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:px-6 lg:flex lg:h-16 lg:justify-between">
          <div className="contents lg:flex lg:items-center lg:gap-8">
            <Link href="/" className="col-start-1 row-start-1 flex min-h-14 items-center gap-2 lg:min-h-0">
              <span className="flex h-7 w-7 items-center justify-center rounded-pill bg-accent text-sm font-medium text-accent-on">
                Э
              </span>
              <span className="text-[15px] font-medium text-text">{dict.nav.brand}</span>
            </Link>
            <nav aria-label="Личный кабинет" className="col-span-2 row-start-2 flex flex-wrap items-center gap-1 border-t border-border py-1 lg:border-0 lg:py-0">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-pill px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    (pathname?.startsWith(link.href) || (link.href === "/dashboard" && pathname?.startsWith("/calculations/")))
                      ? "bg-accent-soft text-accent-strong"
                      : "text-text-secondary hover:bg-bg-sunken hover:text-text"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="col-start-2 row-start-1 flex items-center justify-end gap-4">
            {user ? (
              <>
                <span className="hidden max-w-64 truncate font-mono text-sm text-text-faint lg:block">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="min-h-11 rounded-pill px-3 py-2 text-sm font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-sunken hover:text-text"
                >
                  {dict.nav.logout}
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
