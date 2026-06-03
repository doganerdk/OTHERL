import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const hotelId = searchParams.get("hotel_id");
  const checkin = searchParams.get("checkin") || "2025-07-10";
  const checkout = searchParams.get("checkout") || "2025-07-14";

  if (!hotelId) return NextResponse.json({ error: "hotel_id required" }, { status: 400 });

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    return NextResponse.json({ details: getMockDetails(hotelId) });
  }

  try {
    const res = await fetch(
      `https://booking-com15.p.rapidapi.com/api/v1/hotels/getHotelDetails?hotel_id=${hotelId}&arrival_date=${checkin}&departure_date=${checkout}&adults=2&room_qty=1&languagecode=tr&currency_code=TRY`,
      {
        headers: {
          "x-rapidapi-host": "booking-com15.p.rapidapi.com",
          "x-rapidapi-key": apiKey,
        },
      }
    );
    const data = await res.json();
    const d = data?.data;

    return NextResponse.json({
      details: {
        description: d?.hotel_description || "",
        facilities: (d?.facilities_block?.facilities || []).slice(0, 12).map((f: any) => f.name),
        reviewScores: {
          staff: d?.review_score_breakdown?.Staff?.score || 0,
          facilities: d?.review_score_breakdown?.Facilities?.score || 0,
          cleanliness: d?.review_score_breakdown?.Cleanliness?.score || 0,
          comfort: d?.review_score_breakdown?.Comfort?.score || 0,
          valueForMoney: d?.review_score_breakdown?.["Value for money"]?.score || 0,
          location: d?.review_score_breakdown?.Location?.score || 0,
        },
        photos: (d?.rooms?.[Object.keys(d?.rooms || {})[0]]?.photos || []).slice(0, 6).map((p: any) => p.url_original),
        checkin: d?.checkin || {},
        checkout: d?.checkout || {},
      }
    });
  } catch {
    return NextResponse.json({ details: getMockDetails(hotelId) });
  }
}

function getMockDetails(id: string) {
  return {
    description: "Antalya'nın en güzel kıyısında konumlanan bu muhteşem otel, Akdeniz'in masmavi sularına ve Toros Dağları'nın büyüleyici manzarasına sahip. Ultra her şey dahil konseptiyle sunulan dünya standartlarında hizmet ve konfor sizi bekliyor.",
    facilities: ["Açık Havuz", "Kapalı Havuz", "Spa & Wellness", "Fitness Merkezi", "Ücretsiz Wi-Fi", "Restoran", "Bar", "Plaj Erişimi", "Otopark", "Çocuk Kulübü", "Animasyon", "24 Saat Resepsiyon"],
    reviewScores: { staff: 9.2, facilities: 9.0, cleanliness: 9.4, comfort: 9.1, valueForMoney: 8.8, location: 9.5 },
    photos: [],
    checkin: { from: "14:00" },
    checkout: { until: "12:00" },
  };
}
