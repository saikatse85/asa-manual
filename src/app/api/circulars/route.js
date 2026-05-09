import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req) {
  try {
    const { db } = await connectToDatabase();
    
    // Parse query parameters
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const subMenu = searchParams.get("submenu");
    const limit = parseInt(searchParams.get("limit") || "50");

    let query = {};
    if (category) query.mainMenu = category;
    if (subMenu) query.subMenu = subMenu;

    const circulars = await db.collection("circulars").find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ circulars }, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch circulars:", error);
    return NextResponse.json(
      { message: "Failed to fetch circulars" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Admin") {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();
    const body = await req.json();

    const { circularNo, date, year, mainMenu, subMenu, topic, content } = body;
    const normalizedYear = year?.toString();
    const circularDate = date || new Date().toISOString().split("T")[0];
    const menu = mainMenu || "Operation";
    const section = subMenu || "General";
    const title = topic?.trim();
    const bodyContent = content?.trim();

    if (!normalizedYear || !title || !bodyContent) {
      return NextResponse.json(
        { message: "Year, title, and content are required." },
        { status: 400 }
      );
    }

    let resolvedCircularNo = circularNo?.trim();

    if (!resolvedCircularNo) {
      const latest = await db
        .collection("circulars")
        .find({ year: normalizedYear, circularNo: { $regex: `^ca-\\d{3}/${normalizedYear}$`, $options: "i" } })
        .sort({ circularNo: -1 })
        .limit(1)
        .toArray();

      const lastCircularNo = latest[0]?.circularNo || "";
      const match = lastCircularNo.match(/ca-(\d{3})\//i);
      const nextIndex = match ? parseInt(match[1], 10) + 1 : 1;
      resolvedCircularNo = `ca-${String(nextIndex).padStart(3, "0")}/${normalizedYear}`;
    }

    const existing = await db.collection("circulars").findOne({ circularNo: resolvedCircularNo });
    if (existing) {
      return NextResponse.json(
        { message: "A circular with this number already exists." },
        { status: 400 }
      );
    }

    const newCircular = {
      circularNo: resolvedCircularNo,
      date: circularDate,
      year: normalizedYear,
      mainMenu: menu,
      subMenu: section,
      topic: title,
      content: bodyContent,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("circulars").insertOne(newCircular);

    return NextResponse.json(
      {
        message: "Circular created successfully",
        circular: { ...newCircular, _id: result.insertedId },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create circular:", error);
    return NextResponse.json(
      { message: "Failed to create circular" },
      { status: 500 }
    );
  }
}
