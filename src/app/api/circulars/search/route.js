import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET(req) {
  try {
    const { db } = await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");

    if (!q) {
      return NextResponse.json({ circulars: [] }, { status: 200 });
    }

    const isNumeric = /^\d+$/.test(q);
    const yearQuery = isNumeric ? Number(`20${q}`) : null;

    const searchRegex = new RegExp(q, "i");

    const query = {
      $or: [
        ...(yearQuery ? [{ year: yearQuery }] : []),
        { circularNo: searchRegex },
        { date: searchRegex },
        { topic: searchRegex },
        { content: searchRegex },
        { mainMenu: searchRegex },
        { subMenu: searchRegex },
      ],
    };

    const circulars = await db.collection("circulars").find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({ circulars }, { status: 200 });
  } catch (error) {
    console.error("Failed to search circulars:", error);
    return NextResponse.json(
      { message: "Failed to perform search" },
      { status: 500 }
    );
  }
}
