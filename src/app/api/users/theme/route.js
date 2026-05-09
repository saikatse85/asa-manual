import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { themePreference } = await req.json();

    if (!themePreference || (themePreference !== "light" && themePreference !== "dark")) {
      return NextResponse.json(
        { message: "Invalid theme preference" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    await db.collection("users").updateOne(
      { userId: session.user.userId },
      { $set: { themePreference } }
    );

    return NextResponse.json(
      { message: "Theme preference updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to update theme preference:", error);
    return NextResponse.json(
      { message: "Failed to update theme preference" },
      { status: 500 }
    );
  }
}
