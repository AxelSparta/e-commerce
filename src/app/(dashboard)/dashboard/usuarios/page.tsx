import { connection } from "next/server";
import { userRepository } from "@/repositories/user.repository";
import { UsersTable } from "./UsersTable";

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await connection();

  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  const data = await userRepository.findAll(currentPage, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Usuarios</h1>
        <p className="text-sm text-muted-foreground">
          Listado de usuarios registrados
        </p>
      </div>

      <UsersTable
        users={data.users}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
      />
    </div>
  );
}
