// app/api/test/route.ts
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// ✅ GET method -> fetch users
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("worksuperfast"); // 👈 apna DB name check karo
    const users = await db.collection("users").find({}).toArray();

    return NextResponse.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("GET /api/test error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}

// ✅ POST method -> insert user
export async function POST(req: Request) {
  try {
    const client = await clientPromise;
    const db = client.db("worksuperfast");
    const body = await req.json();

    if (!body.name || !body.email) {
      return NextResponse.json({ success: false, message: "Name and Email required" }, { status: 400 });
    }

    const result = await db.collection("users").insertOne({
      ...body,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, insertedId: result.insertedId });
  } catch (error) {
    console.error("POST /api/test error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
