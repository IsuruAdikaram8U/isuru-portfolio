import { NextResponse, type NextRequest } from "next/server";

/**
 * Blocks direct-tab navigation ("Open image in new tab" / pasting direct image URLs)
 * and cross-site hotlinking for portfolio photos and certificates, while keeping
 * normal in-page image rendering and CV downloads (/cv/*) working seamlessly.
 */
export function proxy(request: NextRequest) {
  const dest = request.headers.get("sec-fetch-dest");
  const site = request.headers.get("sec-fetch-site");

  if (dest === "document" || site === "cross-site") {
    return new NextResponse("Direct access to portfolio media is disabled.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/images/:path*", "/certificates/:path*"],
};
