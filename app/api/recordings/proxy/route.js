import { NextResponse } from "next/server";
import blobService from "@/lib/blobService";
import logger from "@/lib/logger";

const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || "meeting-recordings";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const blobName = await blobService.findRecordingBlob(CONTAINER_NAME, sessionId);

    if (!blobName) {
      return NextResponse.json(
        { error: "Recording not found" },
        { status: 404 }
      );
    }

    const blockBlobClient = blobService.getBlockBlobClient(CONTAINER_NAME, blobName);
    const downloadResponse = await blockBlobClient.download(0);

    if (!downloadResponse.readableStreamBody) {
         return NextResponse.json(
        { error: "Failed to download recording" },
        { status: 500 }
      );
    }
    
    // Create headers
    const headers = new Headers();
    headers.set("Content-Type", downloadResponse.contentType || "audio/ogg");
    if (downloadResponse.contentLength) {
        headers.set("Content-Length", downloadResponse.contentLength.toString());
    }
    headers.set("Cache-Control", "public, max-age=3600");

    // Return the stream
    return new NextResponse(downloadResponse.readableStreamBody, {
      headers,
    });

  } catch (error) {
    logger.error("Error streaming recording", { error: error.message });
    return NextResponse.json(
      { error: "Failed to stream recording" },
      { status: 500 }
    );
  }
}
