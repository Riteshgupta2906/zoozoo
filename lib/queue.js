import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

console.log(REDIS_URL)
// Create Redis client for publishing
export const redisPublisher = new Redis(REDIS_URL);

redisPublisher.on("error", (error) => {
  console.error("Redis Publisher error:", error);
});

redisPublisher.on("connect", () => {
  console.log("Redis Publisher connected");
});

// Function to publish interview start event
export async function publishInterviewStart(sessionId) {
 // console.log(redisPublisher)
  const message = {
    sessionId,
    timestamp: new Date().toISOString(),
  };
  const key = `interview:${sessionId}`;
  const maxRetries = 3;
  let verified = false;

  for (let i = 0; i < maxRetries; i++) {
    try {
      await redisPublisher.set(key, JSON.stringify(message));
      // Check if key exists
      const exists = await redisPublisher.exists(key);
      if (exists) {
        verified = true;
        break;
      }
      console.warn(`Redis key ${key} not found after write, retrying... (${i + 1}/${maxRetries})`);
    } catch (err) {
      console.error(`Attempt ${i + 1} failed to set key in Redis:`, err);
    }
  }

  if (!verified) {
    const errorMsg = `Failed to ensure Redis key persistence for session ${sessionId} after ${maxRetries} attempts`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }

  try {
    await redisPublisher.publish("interview:start", JSON.stringify(message));
    console.log(`Published interview start for session: ${sessionId}`);
  } catch (error) {
    console.error("Failed to publish to Redis:", error);
    throw error;
  }
}

// Graceful shutdown
process.on("SIGTERM", () => {
  redisPublisher.quit();
});
