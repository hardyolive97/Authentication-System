import express from "express";
import dotenv from "dotenv";
import conncetDB from "./config/db.js";
import { createClient } from "redis";
dotenv.config();
await conncetDB();
const app = express();
app.use(express.json());
import userRoutes from "./routes/user.js";
app.use("/api/v1", userRoutes);

console.log("PORT from env =", process.env.PORT);

const port = process.env.PORT || 8000;
const redisUrl = process.env.REDIS_URI;
if(!redisUrl){
  console.error("REDIS_URI is not defined in .env file");
  process.exit(1);
}
export const redisClient = createClient({
  url: redisUrl
});
redisClient.connect()
  .then(() => console.log("Connected to Redis"))
  .catch((err) => {
    console.error("Failed to connect to Redis", err);
    process.exit(1);
  });

app.get("/", (req, res) => {
  res.json({ message: "Backend is working!" });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});