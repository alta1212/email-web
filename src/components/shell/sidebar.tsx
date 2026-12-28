"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCompose } from "@/components/compose/compose-provider";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { logoutAction } from "@/server/actions/auth";
import { NAV_ITEMS } from "./nav-items";

type SidebarProps = { name: string; isAdmin: boolean };

export function Sidebar({ name, isAdmin }: SidebarProps) {
  const { canSend, open: compose } = useCompose();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV_ITEMS.filter(
    ({ adminOnly, senderOnly }) =>
      isAdmin || (!adminOnly && (canSend || !senderOnly)),
  );

  return (
    <div className="flex flex-col gap-4 bg-mint px-3 py-4 desk:w-58 desk:flex-none desk:overflow-y-auto">
      <div className="flex min-h-11 items-center justify-between gap-2 px-2">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-menu"
          className="h-11 rounded-lg bg-white px-3.5 text-sm font-semibold desk:hidden"
        >
          {open ? "Đóng" : "Menu"}
        </button>
      </div>
      <div
        id="main-menu"
        className={`flex-col gap-4 desk:flex ${open ? "flex" : "hidden"}`}
      >
        {canSend && (
          <Button
            onClick={() => {
              setOpen(false);
              compose();
            }}
          >
            Soạn thư
          </Button>
        )}
        <nav aria-label="Menu chính" className="flex flex-col gap-1">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ${
                  active ? "bg-white font-semibold" : "font-medium"
                }`}
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#0B5D47"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-2 flex flex-col gap-2.5 border-t border-[#C6D3CB] px-3 pt-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">{name}</span>
            <span className="text-[13px] text-[#4A5751]">
              {isAdmin ? "Admin" : "User"}
            </span>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="min-h-11 text-sm font-semibold text-brand"
            >
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
