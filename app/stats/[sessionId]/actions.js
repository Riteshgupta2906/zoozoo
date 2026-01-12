'use server';

import { redis } from "@/lib/redis";

/**
 * Fetch all active and historical sessions
 */
export async function getSessionList() {
  try {
    // 1. Get Active Sessions
    const activeSet = await redis.smembers("interview:active_sessions");
    
    // 2. Scan for Historical/All Sessions
    // We look for status keys: interview:{session_id}:status
    const statusKeys = await redis.keys("interview:*:status");
    const metricsKeys = await redis.keys("interview:*:metrics");
    
    const allSessions = new Set();
    
    // Helper to extract session ID
    const extractId = (key) => {
      const parts = key.split(":");
      if (parts.length >= 3) {
        return parts[1];
      }
      return null;
    };

    [...statusKeys, ...metricsKeys].forEach(key => {
      const id = extractId(key);
      if (id) allSessions.add(id);
    });

    // Merge active set
    activeSet.forEach(id => allSessions.add(id));

    // Convert to list and sort
    const allList = Array.from(allSessions).sort().reverse();
    
    return { sessions: allList, active: activeSet };
  } catch (error) {
    console.error("Error fetching session list:", error);
    return { sessions: [], active: [] };
  }
}

/**
 * Get status for a specific session
 */
export async function getSessionStatus(sessionId) {
  try {
    const status = await redis.get(`interview:${sessionId}:status`);
    return status || "UNKNOWN";
  } catch (error) {
    console.error("Error fetching session status:", error);
    return "ERROR";
  }
}

/**
 * Get current question index
 */
export async function getCurrentQuestionIndex(sessionId) {
  try {
    const idx = await redis.get(`interview:${sessionId}:current_question`);
    return idx ? parseInt(idx, 10) : 0;
  } catch (error) {
      console.error("Error fetching current question:", error);
      return 0;
  }
}

/**
 * Get usage stats
 */
export async function getSessionUsage(sessionId) {
  try {
    const usage = await redis.hgetall(`interview:${sessionId}:usage`);
    // Convert string values to numbers where appropriate
    const parsedUsage = {};
    for (const [key, value] of Object.entries(usage)) {
        if (key === 'updated_at') {
            parsedUsage[key] = value;
        } else if (key.includes('cost')) {
            parsedUsage[key] = parseFloat(value);
        } else {
            // Try formatting as int, fallback to original
            const n = parseInt(value, 10);
            parsedUsage[key] = isNaN(n) ? value : n;
        }
    }
    return parsedUsage;
  } catch (error) {
    console.error("Error fetching session usage:", error);
    return {};
  }
}

/**
 * Get transcript/scores
 */
export async function getSessionTranscript(sessionId) {
    try {
        const keys = await redis.keys(`interview:${sessionId}:scores:*`);
        const transcript = [];

        for (const key of keys) {
            const data = await redis.hgetall(key);
            const qid = key.split(":").pop();
            if (data && qid) {
                transcript.push({
                    questionId: qid,
                    score: data.score ? parseInt(data.score, 10) : 0,
                    explanation: data.explanation || ""
                });
            }
        }
        
        // Sort by question ID if they are numeric, or just string sort
        transcript.sort((a, b) => {
             const numA = parseInt(a.questionId, 10);
             const numB = parseInt(b.questionId, 10);
             if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
             return a.questionId.localeCompare(b.questionId);
        });

        return transcript;
    } catch (error) {
        console.error("Error fetching transcript:", error);
        return [];
    }
}

/**
 * Get metrics
 */
export async function getSessionMetrics(sessionId) {
    try {
        const rawMetrics = await redis.lrange(`interview:${sessionId}:metrics`, 0, -1);
        const metrics = rawMetrics.map(m => JSON.parse(m));
        return metrics;
    } catch (error) {
        console.error("Error fetching metrics:", error);
        return [];
    }
}

/**
 * Get session report
 */
export async function getSessionReport(sessionId) {
    try {
        const report = await redis.get(`interview:${sessionId}:report`);
        return report ? JSON.parse(report) : null;
    } catch (error) {
        console.error("Error fetching report:", error);
        return null;
    }
}
