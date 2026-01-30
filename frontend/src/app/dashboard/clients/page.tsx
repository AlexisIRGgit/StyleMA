"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { Client, PaginatedClients } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [error, setError] = useState("");

  const loadClients = useCallback(async () => {
    try {
      const data = await api.get<PaginatedClients>(
        `/clients?page=${page}&limit=10&search=${encodeURIComponent(search)}`
      );
      setClients(data.clients);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch {}
  }, [page, search]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  function openCreate() {
    setEditingClient(null);
    setForm({ name: "", email: "", phone: "", address: "" });
    setError("");
    setOpen(true);
  }

  function openEdit(client: Client) {
    setEditingClient(client);
    setForm({
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
    });
    setError("");
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      if (editingClient) {
        await api.put(`/clients/${editingClient.id}`, form);
      } else {
        await api.post("/clients", form);
      }
      setOpen(false);
      loadClients();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este cliente?")) return;
    try {
      await api.delete(`/clients/${id}`);
      loadClients();
    } catch {}
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadClients();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Clientes</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-7 text-xs" onClick={openCreate}>
              <Plus className="mr-1 h-3 w-3" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-sm">
                {editingClient ? "Editar Cliente" : "Nuevo Cliente"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-2.5">
              {error && (
                <div className="rounded-md bg-red-50 p-2 text-xs text-red-600 border border-red-200">
                  {error}
                </div>
              )}
              <div className="space-y-1">
                <Label className="text-xs">Nombre *</Label>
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
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Teléfono</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Dirección</Label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-7 text-xs"
                />
              </div>
              <Button type="submit" className="w-full h-7 text-xs">
                {editingClient ? "Guardar Cambios" : "Crear Cliente"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <form onSubmit={handleSearch} className="flex gap-1.5 max-w-xs">
        <Input
          placeholder="Buscar clientes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-7 text-xs"
        />
        <Button type="submit" variant="secondary" size="sm" className="h-7 w-7 p-0">
          <Search className="h-3 w-3" />
        </Button>
      </form>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {clients.map((client) => (
          <div key={client.id} className="rounded-lg border bg-white p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium">{client.name}</p>
              <div className="space-x-1">
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEdit(client)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleDelete(client.id)}>
                  <Trash2 className="h-3 w-3 text-red-500" />
                </Button>
              </div>
            </div>
            {client.email && <p className="text-[11px] text-muted-foreground">{client.email}</p>}
            <div className="flex gap-3 text-[10px] text-muted-foreground">
              {client.phone && <span>{client.phone}</span>}
              {client.address && <span>{client.address}</span>}
            </div>
            <p className="text-[10px] text-muted-foreground">
              {new Date(client.createdAt).toLocaleDateString("es-MX")}
            </p>
          </div>
        ))}
        {clients.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-6">No hay clientes registrados</p>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Nombre</TableHead>
              <TableHead className="text-xs">Email</TableHead>
              <TableHead className="text-xs">Teléfono</TableHead>
              <TableHead className="text-xs">Dirección</TableHead>
              <TableHead className="text-xs">Fecha</TableHead>
              <TableHead className="text-xs text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="text-xs font-medium py-1.5">{client.name}</TableCell>
                <TableCell className="text-xs py-1.5">{client.email || "-"}</TableCell>
                <TableCell className="text-xs py-1.5">{client.phone || "-"}</TableCell>
                <TableCell className="text-xs py-1.5">{client.address || "-"}</TableCell>
                <TableCell className="text-xs py-1.5">
                  {new Date(client.createdAt).toLocaleDateString("es-MX")}
                </TableCell>
                <TableCell className="text-right space-x-1 py-1.5">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEdit(client)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => handleDelete(client.id)}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {clients.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-xs text-muted-foreground py-6">
                  No hay clientes registrados
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground">
            {total} cliente{total !== 1 ? "s" : ""} en total
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-6 w-6 p-0"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <span className="text-[11px]">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-6 w-6 p-0"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
