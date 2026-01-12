import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const meetings = await prismadb.interview.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    //console.log(meetings);  
    return NextResponse.json(meetings);
  } catch (error) {
    console.log("[MEETINGS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
