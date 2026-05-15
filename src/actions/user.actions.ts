"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { userService } from "@/services/user.service";
import { addressService } from "@/services/address.service";
import type { Address } from "@/generated/prisma/client";

export async function updateUserProfile(data: { name: string }) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("No autorizado");
  }

  try {
    await userService.updateUser(userId, { name: data.name });
    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar el perfil:", error);
    return { success: false, error: "Error al actualizar el perfil" };
  }
}

export async function addUserAddress(
  data: Omit<Address, "id" | "userId" | "createdAt">,
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("No autorizado");
  }

  try {
    await addressService.addAddress(userId, data);
    revalidatePath("/profile");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error) {
    console.error("Error al agregar la dirección:", error);
    return { success: false, error: "Error al agregar la dirección" };
  }
}

export async function updateUserAddress(
  addressId: string,
  data: Partial<Omit<Address, "id" | "userId" | "createdAt">>,
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("No autorizado");
  }

  try {
    await addressService.updateAddress(userId, addressId, data);
    revalidatePath("/profile");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar la dirección:", error);
    return { success: false, error: "Error al actualizar la dirección" };
  }
}

export async function deleteUserAddress(addressId: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("No autorizado");
  }

  try {
    await addressService.deleteAddress(userId, addressId);
    revalidatePath("/profile");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error) {
    console.error("Error al eliminar la dirección:", error);
    return { success: false, error: "Error al eliminar la dirección" };
  }
}
