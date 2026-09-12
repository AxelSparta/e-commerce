"use server";

import { auth } from "@clerk/nextjs/server";
import { userRepository } from "@/repositories/user.repository";

export async function getUsersAction(page = 1, pageSize = 10) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  return userRepository.findAll(page, pageSize);
}
