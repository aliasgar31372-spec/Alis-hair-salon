import { NextResponse } from "next/server";
import { getPublicBarbers } from "@/lib/data";

export async function GET() {
  const barbers = await getPublicBarbers();
  return NextResponse.json({ barbers });
}
