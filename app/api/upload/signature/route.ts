import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getImageKit, getImageKitConfig } from "@/lib/imagekit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getImageKitConfig();
  if (!config) {
    return NextResponse.json(
      { error: "ImageKit is not configured in .env.local" },
      { status: 503 }
    );
  }

  try {
    const imagekit = getImageKit();
    // Each ImageKit token is single-use; force no-store so browsers never reuse cached tokens.
    const authParams = imagekit.getAuthenticationParameters();

    return NextResponse.json(
      {
        ...authParams,
        publicKey: config.publicKey,
        urlEndpoint: config.urlEndpoint,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          Pragma: "no-cache",
        },
      }
    );
  } catch (error) {
    console.error("ImageKit auth signature error:", error);
    return NextResponse.json(
      { error: "Failed to generate ImageKit authentication parameters" },
      { status: 500 }
    );
  }
}
