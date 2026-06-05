import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const hotelKey = searchParams.get("hotel_key");
  const chkOut = searchParams.get("chk_out");

  if (!hotelKey || !chkOut) {
    return NextResponse.json({ error: "hotel_key, chk_out required" }, { status: 400 });
  }

  try {
    const url = `https://data.xotelo.com/api/heatmap?hotel_key=${hotelKey}&chk_out=${chkOut}&currency=USD`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OtelKarsi/1.0)" },
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Xotelo heatmap error" }, { status: 500 });
  }
}
