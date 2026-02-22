import { NextResponse } from "next/server";
import { deployerFetch } from "@/lib/deployer-api";
import { errorMessage } from "@/lib/error-message";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const result = await deployerFetch(`/agents/${id}/start`, { method: "POST" });
    return NextResponse.json(result);
  } catch (error: unknown) {
    return NextResponse.json({ error: errorMessage(error) }, { status: 500 });
  }
}
