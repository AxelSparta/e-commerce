import { connection } from "next/server";
import { userService } from "@/services/user.service";
import { SearchForm } from "@/components/dashboard/SearchForm";
import { UsersTable } from "./UsersTable";

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  await connection();

  const { page, q } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  const data = await userService.getUsers(
    currentPage,
    10,
    q?.trim() || undefined,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Usuarios</h1>
        <p className="text-sm text-muted-foreground">
          Listado de usuarios registrados
        </p>
      </div>

      <SearchForm
        action="/dashboard/usuarios"
        placeholder="Buscar por nombre o email"
        defaultValue={q}
      />

      <UsersTable
        users={data.users}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
      />
    </div>
  );
}
