"use server";

import { requireAdmin, toActionError } from "@/lib/auth";
import { userService } from "@/services/user.service";

export async function getUsersAction(page = 1, pageSize = 10) {
  try {
    await requireAdmin();
    const users = await userService.getUsers(page, pageSize);
    return { success: true, data: users };
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    return {
      success: false,
      error: toActionError(error, "Error al obtener los usuarios"),
    };
  }
}
