import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run promote-admin -- you@example.com");
  process.exit(1);
}

await connectDB();

const user = await User.findOneAndUpdate(
  { email },
  { role: "admin" },
  { new: true },
);
console.log(
  user
    ? `${user.email} is now a platform admin`
    : `No user found with email ${email}`,
);

await disconnectDB();
