import { NextResponse } from "next/server";
import { deployerFetch } from "@/lib/deployer-api";
import { errorMessage } from "@/lib/error-message";

export async function GET() {
  try {
    const agents = await deployerFetch("/agents");
    return NextResponse.json(agents);
  } catch (error: unknown) {
    return NextResponse.json({ error: errorMessage(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = await deployerFetch("/agents", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json(payload);
  } catch (error: unknown) {
    return NextResponse.json({ error: errorMessage(error) }, { status: 500 });
  }
}
