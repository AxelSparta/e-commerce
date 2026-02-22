import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { userRepository } from "./repositories/user.repository";
import { Role } from "./generated/prisma/client";

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

// This is now the single source of truth for middleware logic.
// It combines the original Clerk setup with custom role-based access control.
export default clerkMiddleware(async (auth, req) => {
  // Apply the dashboard route protection logic.
  if (isDashboardRoute(req)) {
    const { userId } = await auth();

    // If no user is logged in, redirect to sign-in.
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }

    // Fetch user from DB to check their role.
    const user = await userRepository.findByClerkId(userId);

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
