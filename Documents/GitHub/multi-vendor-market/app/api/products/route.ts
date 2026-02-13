import { NextResponse } from "next/server";

export async function GET() {
  const products = [
    { id: 1, title: "Wireless Headphones", price: 49.99, seller: "TechStore", rating: 4.5 },
    { id: 2, title: "Smart Watch", price: 89.99, seller: "WearTech", rating: 4.8 },
    { id: 3, title: "Phone Charger", price: 15.99, seller: "ElectroHub", rating: 4.2 },
    { id: 4, title: "Bluetooth Speaker", price: 39.99, seller: "AudioPro", rating: 4.6 },
    { id: 5, title: "USB-C Cable", price: 9.99, seller: "CableMaster", rating: 4.4 },
    { id: 6, title: "Screen Protector", price: 5.99, seller: "ProtectionCo", rating: 4.3 },
  ];

  return NextResponse.json({
    success: true,
    data: products,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.title || !body.price) {
      return NextResponse.json(
        { error: "Title and price required" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product created",
      product: {
        id: Math.floor(Math.random() * 1000),
        ...body,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400 }
    );
  }
}
