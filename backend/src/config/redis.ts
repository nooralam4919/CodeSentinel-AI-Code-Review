
import { Redis } from "ioredis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
    throw new Error("REDIS_URL is missing from environment variables");
}

const redis = new Redis(redisUrl, {
    connectTimeout: 10000,
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
        return Math.min(times * 1000, 5000);
    },
});

redis.on("connect", () => {
    console.log("Redis TCP connection established");
});

redis.on("ready", () => {
    console.log("Redis is ready");
});

redis.on("error", (error) => {
    console.error("Redis error:", error);
});

export default redis;
