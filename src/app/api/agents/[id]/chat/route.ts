import { NextResponse } from "next/server";
import { deployerFetch } from "@/lib/deployer-api";
import { errorMessage } from "@/lib/error-message";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await deployerFetch(`/agents/${id}/chat`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json(result);
  } catch (error: unknown) {
    return NextResponse.json({ error: errorMessage(error) }, { status: 500 });
  }
}
