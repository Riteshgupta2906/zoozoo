import { NextResponse } from "next/server";
import blobService from "@/lib/blobService";
import logger from "@/lib/logger";

const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || "meeting-recordings";

export async function POST(request) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const blobName = await blobService.findRecordingBlob(CONTAINER_NAME, sessionId);

    if (!blobName) {
       logger.warn(`Recording not found for session: ${sessionId}`, { sessionId });
       return NextResponse.json(
        { error: "Recording not found" },
        { status: 404 }
      );
    }

    // Return the local proxy URL
    // We can construct this relatively or absolute. Relative is safer for client consumption.
    const proxyUrl = `/api/recordings/proxy?sessionId=${sessionId}`;

    return NextResponse.json({ url: proxyUrl });
  } catch (error) {
    logger.error("Error generating recording SAS URL", { error: error.message });
    return NextResponse.json(
      { error: "Failed to generate recording URL" },
      { status: 500 }
    );
  }
}
