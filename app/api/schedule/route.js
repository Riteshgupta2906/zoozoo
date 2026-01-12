
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userEmail, jobDescription, aiQuestionnaire, rating, transcript } = body;

    if (!userEmail || !jobDescription || !aiQuestionnaire) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

   // console.log(prismadb)
    const interview = await prismadb.interview.create({
      data: {
        id: crypto.randomUUID(),
        userEmail,
        jobDescription,
        aiQuestionnaire,
        rating: rating || undefined,
        transcript: transcript || undefined,
        sessionId: crypto.randomUUID(),
      },
    });

    return NextResponse.json(interview);
  } catch (error) {
    console.log("[SCHEDULE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
