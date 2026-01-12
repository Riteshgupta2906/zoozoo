'use server';

import { redis } from "@/lib/redis";

/**
 * Check if a session exists in Redis (has status or metrics)
 */
export async function checkSessionExists(sessionId) {
  try {
    const status = await redis.exists(`interview:${sessionId}:status`);
    const metrics = await redis.exists(`interview:${sessionId}:metrics`);
    return status === 1 || metrics === 1;
  } catch (error) {
    console.error("Error checking session existence:", error);
    return false;
  }
}

/**
 * Bulk check sessions
 */
export async function checkSessionsBatch(sessionIds) {
    const results = {};
    for (const id of sessionIds) {
        results[id] = await checkSessionExists(id);
    }
    return results;
}
