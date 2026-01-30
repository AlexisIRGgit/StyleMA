"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { User, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";

const roleLabels: Record<Role, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  SELLER: "Vendedor",
};

const roleBadgeVariant: Record<Role, "default" | "secondary" | "outline"> = {
  ADMIN: "default",
  MANAGER: "secondary",
  SELLER: "outline",
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "SELLER" as Role });
  const [error, setError] = useState("");
  const currentUser = getUser();
  const isAdmin = currentUser?.role === "ADMIN";

  async function loadUsers() {
    try {
      const data = await api.get<User[]>("/users");
      setUsers(data);
    } catch {}
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function openCreate() {
    setEditingUser(null);
    setForm({ name: "", email: "", password: "", role: "SELLER" });
    setError("");
    setOpen(true);
  }

  function openEdit(user: User) {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setError("");
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      if (editingUser) {
        const data: Record<string, string> = { name: form.name, email: form.email, role: form.role };
        if (form.password) data.password = form.password;
        await api.put(`/users/${editingUser.id}`, data);
      } else {
        await api.post("/auth/register", form);
      }
      setOpen(false);
      loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este usuario?")) return;
    try {
      await api.delete(`/users/${id}`);
      loadUsers();
    } catch {}
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Usuarios</h1>
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-7 text-xs" onClick={openCreate}>
                <Plus className="mr-1 h-3 w-3" />
                Nuevo Usuario
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle className="text-sm">
                  {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-2.5">
                {error && (
                  <div className="rounded-md bg-red-50 p-2 text-xs text-red-600 border border-red-200">
                    {error}
                  </div>
                )}
                <div className="space-y-1">
                  <Label className="text-xs">Nombre</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">
                    Contraseña{editingUser && " (vacío = sin cambio)"}
                  </Label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required={!editingUser}
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Rol</Label>
                  <Select
                    value={form.role}
                    onValueChange={(val) => setForm({ ...form, role: val as Role })}
                  >
                    <SelectTrigger className="h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN" className="text-xs">Administrador</SelectItem>
                      <SelectItem value="MANAGER" className="text-xs">Gerente</SelectItem>
                      <SelectItem value="SELLER" className="text-xs">Vendedor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full h-7 text-xs">
                  {editingUser ? "Guardar Cambios" : "Crear Usuario"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {users.map((user) => (
          <div key={user.id} className="rounded-lg border bg-white p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium">{user.name}</p>
              <Badge variant={roleBadgeVariant[user.role]} className="text-[10px] px-1.5 py-0">
                {roleLabels[user.role]}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">{user.email}</p>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">
                {new Date(user.createdAt).toLocaleDateString("es-MX")}
              </span>
              {isAdmin && (
                <div className="space-x-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEdit(user)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleDelete(user.id)} disabled={user.id === currentUser?.id}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-6">No hay usuarios registrados</p>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Nombre</TableHead>
              <TableHead className="text-xs">Email</TableHead>
              <TableHead className="text-xs">Rol</TableHead>
              <TableHead className="text-xs">Fecha</TableHead>
              {isAdmin && <TableHead className="text-xs text-right">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="text-xs font-medium py-1.5">{user.name}</TableCell>
                <TableCell className="text-xs py-1.5">{user.email}</TableCell>
                <TableCell className="py-1.5">
                  <Badge variant={roleBadgeVariant[user.role]} className="text-[10px] px-1.5 py-0">
                    {roleLabels[user.role]}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs py-1.5">
                  {new Date(user.createdAt).toLocaleDateString("es-MX")}
                </TableCell>
                {isAdmin && (
                  <TableCell className="text-right space-x-1 py-1.5">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEdit(user)}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleDelete(user.id)} disabled={user.id === currentUser?.id}>
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-xs text-muted-foreground py-6">
                  No hay usuarios registrados
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
