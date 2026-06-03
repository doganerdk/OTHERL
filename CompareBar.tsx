import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const destination = searchParams.get("destination") || "Antalya";
  const checkin = searchParams.get("checkin") || "2025-07-10";
  const checkout = searchParams.get("checkout") || "2025-07-14";
  const adults = searchParams.get("adults") || "2";

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "RAPIDAPI_KEY not set", hotels: getMockHotels(destination) }, { status: 200 });
  }

  try {
    // Step 1: Search destination ID
    const destRes = await fetch(
      `https://booking-com15.p.rapidapi.com/api/v1/hotels/searchDestination?query=${encodeURIComponent(destination)}`,
      {
        headers: {
          "x-rapidapi-host": "booking-com15.p.rapidapi.com",
          "x-rapidapi-key": apiKey,
        },
      }
    );
    const destData = await destRes.json();
    const destId = destData?.data?.[0]?.dest_id;
    const destType = destData?.data?.[0]?.search_type || "city";

    if (!destId) {
      return NextResponse.json({ hotels: getMockHotels(destination) });
    }

    // Step 2: Search hotels
    const hotelRes = await fetch(
      `https://booking-com15.p.rapidapi.com/api/v1/hotels/searchHotels?dest_id=${destId}&search_type=${destType}&arrival_date=${checkin}&departure_date=${checkout}&adults=${adults}&room_qty=1&page_number=1&units=metric&temperature_unit=c&languagecode=tr&currency_code=TRY`,
      {
        headers: {
          "x-rapidapi-host": "booking-com15.p.rapidapi.com",
          "x-rapidapi-key": apiKey,
        },
      }
    );
    const hotelData = await hotelRes.json();
    const rawHotels = hotelData?.data?.hotels || [];

    const hotels = rawHotels.slice(0, 20).map((h: any) => ({
      id: h.hotel_id,
      name: h.property?.name || "Bilinmeyen Otel",
      city: h.property?.wishlistName || destination,
      stars: Math.round(h.property?.propertyClass || 3),
      price: Math.round(h.property?.priceBreakdown?.grossPrice?.value || 0),
      currency: h.property?.priceBreakdown?.grossPrice?.currency || "TRY",
      score: h.property?.reviewScore || 0,
      scoreWord: h.property?.reviewScoreWord || "",
      reviewCount: h.property?.reviewCount || 0,
      img: h.property?.photoUrls?.[0] || null,
      lat: h.property?.latitude,
      lng: h.property?.longitude,
      isPreferred: h.property?.isPreferredPlus || h.property?.isPreferred || false,
      checkin: h.property?.checkin?.fromTime || "",
      checkout: h.property?.checkout?.untilTime || "",
      tags: extractTags(h),
    }));

    return NextResponse.json({ hotels, source: "api" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ hotels: getMockHotels(destination), source: "mock" });
  }
}

function extractTags(h: any): string[] {
  const tags: string[] = [];
  if (h.property?.isPreferredPlus) tags.push("Öne Çıkan");
  if (h.property?.propertyClass >= 5) tags.push("Lüks");
  if (h.property?.reviewScore >= 9) tags.push("Mükemmel");
  if (h.property?.reviewScore >= 8) tags.push("Harika");
  return tags.slice(0, 3);
}

function getMockHotels(city: string) {
  return [
    { id: 1, name: "Rixos Premium Belek", city, stars: 5, price: 6800, currency: "TRY", score: 9.4, scoreWord: "Mükemmel", reviewCount: 3241, img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80", isPreferred: true, checkin: "15:00", checkout: "12:00", tags: ["Lüks", "Her Şey Dahil", "Öne Çıkan"] },
    { id: 2, name: "Regnum Carya Golf & Spa", city, stars: 5, price: 5200, currency: "TRY", score: 9.2, scoreWord: "Mükemmel", reviewCount: 1872, img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80", isPreferred: false, checkin: "14:00", checkout: "11:00", tags: ["Golf", "Spa", "Lüks"] },
    { id: 3, name: "Titanic Mardan Palace", city, stars: 5, price: 4900, currency: "TRY", score: 9.0, scoreWord: "Harika", reviewCount: 2543, img: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&q=80", isPreferred: true, checkin: "15:00", checkout: "12:00", tags: ["Plaj", "Havuz", "Her Şey Dahil"] },
    { id: 4, name: "Delphin Imperial Hotel", city, stars: 5, price: 3900, currency: "TRY", score: 8.8, scoreWord: "Harika", reviewCount: 1654, img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80", isPreferred: false, checkin: "14:00", checkout: "12:00", tags: ["Aquapark", "Aile Dostu"] },
    { id: 5, name: "Susesi Luxury Resort", city, stars: 5, price: 4400, currency: "TRY", score: 9.1, scoreWord: "Mükemmel", reviewCount: 987, img: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80", isPreferred: false, checkin: "15:00", checkout: "11:00", tags: ["Wellness", "Thalasso Spa"] },
    { id: 6, name: "Silence Beach Resort", city, stars: 4, price: 2200, currency: "TRY", score: 8.5, scoreWord: "Çok İyi", reviewCount: 743, img: "https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=600&q=80", isPreferred: false, checkin: "14:00", checkout: "11:00", tags: ["Yalnızca Yetişkin", "Romantik"] },
    { id: 7, name: "Cornelia Diamond Golf", city, stars: 5, price: 5800, currency: "TRY", score: 9.3, scoreWord: "Mükemmel", reviewCount: 2109, img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80", isPreferred: true, checkin: "15:00", checkout: "12:00", tags: ["Golf", "Lüks", "Spa"] },
    { id: 8, name: "TUI Magic Life Jacaranda", city, stars: 4, price: 2800, currency: "TRY", score: 8.2, scoreWord: "Çok İyi", reviewCount: 1320, img: "https://images.unsplash.com/photo-1615880484746-a134be9a6ecf?w=600&q=80", isPreferred: false, checkin: "14:00", checkout: "11:00", tags: ["Her Şey Dahil", "Aile Dostu"] },
  ];
}
