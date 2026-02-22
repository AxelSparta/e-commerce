import type { Address } from "@/generated/prisma/client";
import { addressRepository } from "@/repositories/address.repository";
import { userRepository } from "@/repositories/user.repository";

export class AddressService {
  async getAddresses(clerkId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) {
      throw new Error("User not found");
    }
    return addressRepository.findByUserId(user.id);
  }

  async addAddress(
    clerkId: string,
    data: Omit<Address, "id" | "userId" | "createdAt">,
  ) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) {
      throw new Error("User not found");
    }
    return addressRepository.create(user.id, data);
  }

  async updateAddress(
    clerkId: string,
    addressId: string,
    data: Partial<Omit<Address, "id" | "userId" | "createdAt">>,
  ) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) {
      throw new Error("User not found");
    }

    const address = await addressRepository.findById(addressId);
    if (!address) {
      throw new Error("Address not found");
    }

    if (address.userId !== user.id) {
      throw new Error("Unauthorized");
    }

    return addressRepository.update(addressId, data);
  }

  async deleteAddress(clerkId: string, addressId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) {
      throw new Error("User not found");
    }

    const address = await addressRepository.findById(addressId);
    if (!address) {
      throw new Error("Address not found");
    }

    if (address.userId !== user.id) {
      throw new Error("Unauthorized");
    }

    return addressRepository.delete(addressId);
  }
}

export const addressService = new AddressService();
