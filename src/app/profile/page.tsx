import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { userService } from "@/services/user.service";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { AddressList } from "@/components/profile/AddressList";
import { Role } from "@/generated/prisma/client";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function ProfilePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await userService.getProfile(userId);

  if (!user) {
    // Handle case where user exists in Clerk but not in DB
    // This might happen if webhook failed
    // Ideally, we should sync here or redirect to an error page
    return (
      <div>
        Perfil de usuario no encontrado. Por favor, contacta al soporte.
      </div>
    );
  }

  const isAdmin = user.role === Role.ADMIN;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-muted/30 py-8 md:py-12">
      <div className="container max-w-3xl mx-auto px-4">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-center md:text-left space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">Mi Perfil</h1>
              <p className="text-muted-foreground">
                Administra la configuración y preferencias de tu cuenta.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 md:shrink-0 md:flex-nowrap">
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-border/50"
              >
                <Link href="/profile/orders">Mis Pedidos</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-border/50"
              >
                <Link href="/profile/favorites">Favoritos</Link>
              </Button>
              {isAdmin && (
                <Button
                  asChild
                  className="bg-principal hover:bg-principal/90 rounded-xl"
                >
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Panel de Control
                  </Link>
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-8">
            <ProfileForm
              initialData={{
                name: user.name,
                email: user.email,
                role: user.role,
              }}
            />

            <AddressList addresses={user.addresses} />
          </div>
        </div>
      </div>
    </main>
  );
}
