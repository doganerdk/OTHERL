import { NextRequest, NextResponse } from "next/server";

// Proxy endpoint: tarayıcı → Next.js → Xotelo
// Xotelo tarayıcıdan CORS'u blokluyor, server-side proxy gerekiyor
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const hotelKey = searchParams.get("hotel_key");
  const chkIn = searchParams.get("chk_in");
  const chkOut = searchParams.get("chk_out");

  if (!hotelKey || !chkIn || !chkOut) {
    return NextResponse.json({ error: "hotel_key, chk_in, chk_out required" }, { status: 400 });
  }

  try {
    const url = `https://data.xotelo.com/api/rates?hotel_key=${hotelKey}&chk_in=${chkIn}&chk_out=${chkOut}&currency=TRY`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OtelKarsi/1.0)" },
      next: { revalidate: 300 }, // 5 dk cache
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: "Xotelo API error", rates: [] }, { status: 500 });
  }
}
