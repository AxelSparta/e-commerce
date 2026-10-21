import { Role } from "@/generated/prisma/client";
import { userRepository } from "@/repositories/user.repository";

export class UserService {
  async syncUser(
    clerkId: string,
    email: string,
    name?: string,
    role: Role = Role.USER,
  ) {
    const existingUser = await userRepository.findByClerkId(clerkId);

    if (existingUser) {
      return userRepository.update(clerkId, { email, name, role });
    }

    return userRepository.create({ clerkId, email, name, role });
  }

  async getUserByClerkId(clerkId: string) {
    return userRepository.findByClerkId(clerkId);
  }

  async getUsers(page = 1, pageSize = 10) {
    return userRepository.findAll(page, pageSize);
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
