import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

function parseSerial(circularNo) {
  const match = circularNo?.match(/ca-(\d+)/i);
  return match ? parseInt(match[1], 10) : 0;
}

export async function GET() {
  try {
    const { db } = await connectToDatabase();

    const circulars = await db
      .collection("circulars")
      .find({})
      .sort({ year: -1, circularNo: 1 })
      .toArray();

    const groupsMap = new Map();

    circulars.forEach((circular) => {
      const year = circular.year?.toString() || "Unknown";
      if (!groupsMap.has(year)) {
        groupsMap.set(year, { year, circulars: [] });
      }
      groupsMap.get(year).circulars.push({
        ...circular,
        _id: circular._id.toString(),
      });
    });

    const groups = Array.from(groupsMap.values())
      .sort((a, b) => parseInt(b.year, 10) - parseInt(a.year, 10))
      .map((group) => ({
        ...group,
        circulars: group.circulars.sort(
          (a, b) => parseSerial(a.circularNo) - parseSerial(b.circularNo)
        ),
      }));

    return NextResponse.json({ groups }, { status: 200 });
  } catch (error) {
    console.error("Failed to load grouped circulars:", error);
    return NextResponse.json(
      { message: "Failed to load grouped circulars." },
      { status: 500 }
    );
  }
}
