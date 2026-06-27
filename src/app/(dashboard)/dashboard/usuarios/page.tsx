import { Users } from "lucide-react";

export default function UsuariosPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="size-6 text-muted-foreground" />
        <div>
          <h1 className="text-2xl font-bold">Usuarios</h1>
          <p className="text-sm text-muted-foreground">
            Listado de usuarios registrados
          </p>
        </div>
      </div>
    </div>
  );
}
