import { NextRequest, NextResponse } from "next/server";
import { getPublicGallery } from "@/lib/data";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const all = await getPublicGallery();
  const items =
    category && category !== "ALL" ? all.filter((i) => i.category === category) : all;
  return NextResponse.json({ items });
}
