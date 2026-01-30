"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, UserCircle, LogOut, Menu, X } from "lucide-react";
import { logout, getUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Usuarios", href: "/dashboard/users", icon: Users },
  { name: "Clientes", href: "/dashboard/clients", icon: UserCircle },
];

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  SELLER: "Vendedor",
};

export function Sidebar() {
  const pathname = usePathname();
  const user = getUser();
  const [open, setOpen] = useState(false);

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between h-11 px-3">
        <h1 className="text-sm font-bold">StyleMA</h1>
        <button className="md:hidden text-white" onClick={() => setOpen(false)}>
          <X className="h-4 w-4" />
        </button>
      </div>
      <Separator className="bg-slate-700" />
      <nav className="flex-1 px-2 py-2 space-y-0.5">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <Separator className="bg-slate-700" />
      <div className="p-2.5 space-y-2">
        {user && (
          <div className="space-y-0.5">
            <p className="text-xs font-medium truncate">{user.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {roleLabels[user.role] || user.role}
            </Badge>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800 text-xs h-7"
          onClick={logout}
        >
          <LogOut className="mr-1.5 h-3 w-3" />
          Cerrar Sesión
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center h-10 px-3 bg-slate-900 text-white">
        <button onClick={() => setOpen(true)}>
          <Menu className="h-4 w-4" />
        </button>
        <span className="ml-2 text-sm font-bold">StyleMA</span>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`md:hidden fixed top-0 left-0 z-50 flex h-screen w-52 flex-col bg-slate-900 text-white transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex h-screen w-48 flex-col bg-slate-900 text-white sticky top-0">
        {sidebarContent}
      </aside>
    </>
  );
}
