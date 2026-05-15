"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { updateUserProfile } from "@/actions/user.actions";
import { useState } from "react";

const profileSchema = z.object({
  name: z.string().min(2, {
    message: "El nombre debe tener al menos 2 caracteres.",
  }),
});

interface ProfileFormProps {
  initialData: {
    name?: string | null;
    email: string;
    role?: string;
  };
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData.name || "",
    },
  });

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    setIsLoading(true);
    try {
      const result = await updateUserProfile(values);
      if (result.success) {
        toast.success("Perfil actualizado con éxito");
      } else {
        toast.error(result.error || "Algo salió mal");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Error al actualizar el perfil");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border-none sm:border shadow-none sm:shadow-sm">
      <CardHeader className="px-0 sm:px-6">
        <CardTitle>Información del Perfil</CardTitle>
        <CardDescription>
          Actualiza la información de tu cuenta.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 sm:px-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 max-w-md"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre a mostrar</FormLabel>
                  <FormControl>
                    <Input placeholder="Tu nombre" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-col gap-2">
              <FormLabel>Correo Electrónico</FormLabel>
              <Input
                value={initialData.email}
                disabled
                className="bg-muted/50"
              />
              <p className="text-xs text-muted-foreground">
                El correo electrónico no se puede cambiar directamente.
              </p>
            </div>
            {initialData.role && (
              <div className="flex flex-col gap-2">
                <FormLabel>Rol de Usuario</FormLabel>
                <div className="flex items-center">
                  <span
                    className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                      initialData.role === "ADMIN"
                        ? "bg-principal/10 text-principal border border-principal/20"
                        : "bg-muted text-muted-foreground border"
                    }`}
                  >
                    {initialData.role === "ADMIN" ? "Administrador" : "Usuario"}
                  </span>
                </div>
              </div>
            )}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-8 bg-principal hover:bg-principal/90"
            >
              {isLoading ? "Guardando..." : "Guardar cambios"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
