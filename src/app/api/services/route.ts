import { NextResponse } from "next/server";
import { getPublicServices } from "@/lib/data";

export async function GET() {
  const services = await getPublicServices();
  return NextResponse.json({ services });
}
