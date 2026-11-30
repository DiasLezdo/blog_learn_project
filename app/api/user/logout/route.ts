import { deleteSession } from "@/libs/session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest) {
  try {
    await deleteSession();
    return new Response(JSON.stringify({ message: "User Logout success." }), {
      status: 200,
    });
  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json({ error: "Internal Server Error." }, { status: 500 });
  }
}
