import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Role } from "@/generated/prisma/client";
import { userService } from "@/services/user.service";

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

// This is now the single source of truth for middleware logic.
// It combines the original Clerk setup with custom role-based access control.
export default clerkMiddleware(async (auth, req) => {
  // Las Server Actions se envían como POST a la URL de la página actual.
  // Un redirect acá rompe el cliente ("unexpected response"), así que se dejan
  // pasar: cada acción admin valida el rol con requireAdmin() y devuelve
  // { success: false, error: "No autorizado" }.
  const isServerAction =
    req.method === "POST" && req.headers.has("next-action");

  // Apply the dashboard route protection logic.
  if (isDashboardRoute(req) && !isServerAction) {
    const { userId } = await auth();

    // If no user is logged in, redirect to sign-in.
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }

    // El rol vive sólo en la DB (fuente de verdad única, ver userService.syncUser).
    const user = await userService.getUserByClerkId(userId);

    // If user is not an ADMIN, redirect them away from the dashboard.
    if (!user || user.role !== Role.ADMIN) {
      const homeUrl = new URL("/", req.url);
      return NextResponse.redirect(homeUrl);
    }
  }

  // Allow the request to proceed for all other cases.
  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
