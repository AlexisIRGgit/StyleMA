"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCircle, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { User, PaginatedClients } from "@/types";

export default function DashboardPage() {
  const [userCount, setUserCount] = useState(0);
  const [clientCount, setClientCount] = useState(0);
  const [adminCount, setAdminCount] = useState(0);

  useEffect(() => {
    api.get<User[]>("/users").then((users) => {
      setUserCount(users.length);
      setAdminCount(users.filter((u) => u.role === "ADMIN").length);
    }).catch(() => {});

    api.get<PaginatedClients>("/clients?limit=1").then((data) => {
      setClientCount(data.total);
    }).catch(() => {});
  }, []);

  const stats = [
    { title: "Total Usuarios", value: userCount, icon: Users, color: "text-blue-600" },
    { title: "Total Clientes", value: clientCount, icon: UserCircle, color: "text-green-600" },
    { title: "Administradores", value: adminCount, icon: ShieldCheck, color: "text-purple-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
