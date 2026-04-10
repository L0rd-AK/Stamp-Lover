import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Protected routes are guarded in the server layout via auth().
  // Keep edge middleware pass-through to avoid JWT decode mismatches across runtimes.
  return NextResponse.next();
}

export const config = {
  matcher: ["/create/:path*", "/profile/:path*"],
};
