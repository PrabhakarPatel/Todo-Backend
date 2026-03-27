const { createClient } = require("redis");

const redisClient = createClient({
  socket: {
    host: "127.0.0.1",
    port: 6379,
  },
});

redisClient.on("error", (err) => {
  console.log("redis client Error", err);
});

(async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error("Redis connection failed", error);
  }
})();
module.exports = redisClient;
