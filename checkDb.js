const mongoose = require("mongoose");
const fs = require("fs");
require("dotenv").config({ path: fs.existsSync(".env.local") ? ".env.local" : ".env" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Please define MONGODB_URI in .env.local");
  process.exit(1);
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  const db = mongoose.connection.db;
  const orders = await db.collection("orders").find({}).project({ orderId: 1 }).toArray();
  console.log(orders);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
