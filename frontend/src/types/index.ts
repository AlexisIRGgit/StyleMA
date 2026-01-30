export type Role = "ADMIN" | "MANAGER" | "SELLER";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface PaginatedClients {
  clients: Client[];
  total: number;
  page: number;
  totalPages: number;
}
