import { headers } from "next/headers";
import { userService } from "@/services/user.service";
import { Role } from "@/generated/prisma/client";
import { Webhook } from "svix";

import type { WebhookEvent } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SECRET");
    return new Response("Server configuration error", { status: 500 });
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing Svix headers", {
      status: 400,
    });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Invalid webhook signature", {
      status: 400,
    });
  }

  const { id } = evt.data;
  const eventType = evt.type;

  console.info(`[webhook] event=${eventType} id=${id}`);

  switch (eventType) {
    case "user.created":
    case "user.updated": {
      const { email_addresses, first_name, last_name, public_metadata } =
        evt.data;
      const email = email_addresses[0]?.email_address;
      const name = `${first_name} ${last_name}`.trim();
      const role = (public_metadata?.role as Role) || Role.USER;

      if (id && email) {
        await userService.syncUser(id, email, name, role);
        console.info(`[webhook] user synced: ${id}`);
      }
      break;
    }

    case "user.deleted": {
      if (id) {
        await userService
          .deleteUser(id)
          .then(() => console.info(`[webhook] user deleted: ${id}`))
          .catch((err) => console.error("[webhook] Error deleting user:", err));
      }
      break;
    }

    default: {
      console.info(`[webhook] unhandled event type: ${eventType}`);
    }
  }

  return new Response("", { status: 200 });
}
