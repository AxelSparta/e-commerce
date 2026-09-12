"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, ShoppingBag, MapPin, MessageSquare } from "lucide-react";

interface UserRow {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: "USER" | "ADMIN";
  createdAt: Date;
  _count: { orders: number; addresses: number; reviews: number };
}

interface UsersTableProps {
  users: UserRow[];
  total: number;
  page: number;
  totalPages: number;
}

export function UsersTable({
  users,
  total,
  page,
  totalPages,
}: UsersTableProps) {
  const router = useRouter();

  function handlePageChange(p: number) {
    const sp = new URLSearchParams();
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    router.push(`/dashboard/usuarios${qs ? `?${qs}` : ""}`);
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">{total} usuarios</p>

      <div className="border rounded-lg overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b">
              <th className="text-left px-4 py-3 font-medium">Usuario</th>
              <th className="text-left px-4 py-3 font-medium">Email</th>
              <th className="text-center px-4 py-3 font-medium">Rol</th>
              <th className="text-center px-4 py-3 font-medium">Órdenes</th>
              <th className="text-center px-4 py-3 font-medium">Direcciones</th>
              <th className="text-center px-4 py-3 font-medium">Reviews</th>
              <th className="text-left px-4 py-3 font-medium">Registro</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium">{user.name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {user.clerkId.slice(0, 12)}...
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Mail className="size-3.5 text-muted-foreground" />
                      <span className="text-sm">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge
                      variant={user.role === "ADMIN" ? "default" : "secondary"}
                      className="text-xs rounded-full"
                    >
                      {user.role === "ADMIN" ? "Admin" : "Usuario"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <ShoppingBag className="size-3.5" />
                      {user._count.orders}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {user._count.addresses}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <MessageSquare className="size-3.5" />
                      {user._count.reviews}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Button
                key={pageNum}
                variant={pageNum === page ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(pageNum)}
                className="min-w-9"
              >
                {pageNum}
              </Button>
            ),
          )}
        </div>
      )}
    </>
  );
}
