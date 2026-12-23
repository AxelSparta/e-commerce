import { userRepository } from "@/repositories/user.repository";

export class UserService {
  /**
   * Sincroniza email y nombre desde Clerk. El rol NO se sincroniza: la DB es
   * la única fuente de verdad (los usuarios nuevos nacen USER por default del
   * schema y un ADMIN se asigna en la tabla User). Antes, cada user.updated
   * pisaba el rol con public_metadata.role y degradaba a los admins.
   */
  async syncUser(clerkId: string, email: string, name?: string) {
    const existingUser = await userRepository.findByClerkId(clerkId);

    if (existingUser) {
      return userRepository.update(clerkId, { email, name });
    }

    return userRepository.create({ clerkId, email, name });
  }

  async getUserByClerkId(clerkId: string) {
    return userRepository.findByClerkId(clerkId);
  }

  async getUsers(page = 1, pageSize = 10, search?: string) {
    return userRepository.findAll(page, pageSize, search);
  }

  async getProfile(clerkId: string) {
    const user = await userRepository.getProfile(clerkId);
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  async updateUser(clerkId: string, data: { name?: string }) {
    return userRepository.update(clerkId, data);
  }

  async deleteUser(clerkId: string) {
    return userRepository.delete(clerkId);
  }
}

export const userService = new UserService();
