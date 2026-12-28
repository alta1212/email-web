import type { Route } from "next";

type NavItem = { href: Route; label: string; icon: string; adminOnly: boolean };

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/inbox",
    label: "Hộp thư",
    icon: "M3 6h18v12H3zM3.5 7l8.5 6 8.5-6",
    adminOnly: false,
  },
  {
    href: "/routers",
    label: "Email router",
    icon: "M4 6h5c5 0 3 12 8 12h3M4 18h5c1.5 0 2.4-1 3-2.5M13 8.5C13.6 7 14.5 6 16 6h4M17.5 3.5L20 6l-2.5 2.5M17.5 15.5L20 18l-2.5 2.5",
    adminOnly: true,
  },
  {
    href: "/domains",
    label: "Domain",
    icon: "M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    adminOnly: true,
  },
  {
    href: "/users",
    label: "Người dùng",
    icon: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6.2M18 14.5c2 .8 3 2.8 3 5.5",
    adminOnly: true,
  },
  {
    href: "/storage",
    label: "Lưu trữ R2",
    icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    adminOnly: true,
  },
  {
    href: "/settings",
    label: "Cài đặt",
    icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 100-4 2 2 0 000 4M9 19a2 2 0 100-4 2 2 0 000 4",
    adminOnly: false,
  },
];
