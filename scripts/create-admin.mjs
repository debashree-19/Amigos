// Admin accounts are managed only here (or by editing role in the database),
// never in the admin panel.
//
//   npm run create-admin -- --email you@example.com --name "Your Name"
//       Creates an admin, or makes an existing account an admin. You are asked
//       for the password (typing is hidden); for an existing account, press
//       Enter to keep its current password.
//   npm run create-admin -- --list
//       Lists the admin accounts.
//   npm run create-admin -- --remove --email them@example.com
//       Makes an admin a customer again. Their admin access ends at once.
//
// Admins made here count as having a verified email.

import readline from "node:readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import User from "../src/models/User.js";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    rl.stdoutMuted = false;
    rl._writeToOutput = (s) => {
      if (!rl.stdoutMuted) rl.output.write(s);
      else if (s.includes("\n")) rl.output.write("\n");
      else rl.output.write("*");
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
    rl.stdoutMuted = true;
  });
}

const flag = (name) => process.argv.includes(`--${name}`);
const email = arg("email")?.trim().toLowerCase();
const name = arg("name")?.trim();

await connectDB();

if (flag("list")) {
  const admins = await User.find({ role: "admin" })
    .sort({ createdAt: 1 })
    .select("name email isBlocked")
    .lean();
  if (!admins.length) console.log("No admin accounts.");
  for (const a of admins)
    console.log(`${a.email}  ${a.name}${a.isBlocked ? "  (blocked)" : ""}`);
  await mongoose.disconnect();
  process.exit(0);
}

if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
  console.error(
    [
      'Usage: npm run create-admin -- --email you@example.com --name "Your Name"',
      "       npm run create-admin -- --list",
      "       npm run create-admin -- --remove --email them@example.com",
    ].join("\n"),
  );
  process.exit(1);
}

const existing = await User.findOne({ email });

if (flag("remove")) {
  if (existing?.role !== "admin") {
    console.error(`${email} is not an admin.`);
    process.exit(1);
  }
  if ((await User.countDocuments({ role: "admin" })) === 1) {
    console.error("This is the only admin. Add another admin first.");
    process.exit(1);
  }
  existing.role = "user";
  await existing.save();
  console.log(`${email} is now a customer. Their admin access has ended.`);
  await mongoose.disconnect();
  process.exit(0);
}

const password = await askHidden(
  existing
    ? "New password (Enter to keep current): "
    : "Password (min 8 characters): ",
);
if (!existing || password) {
  if (password.length < 8 || password.length > 72) {
    console.error("Password must be 8 to 72 characters.");
    process.exit(1);
  }
  const confirm = await askHidden("Confirm password: ");
  if (confirm !== password) {
    console.error("Passwords do not match.");
    process.exit(1);
  }
}

if (existing) {
  existing.role = "admin";
  existing.isBlocked = false;
  existing.emailVerified ??= new Date();
  if (name) existing.name = name;
  if (password) {
    existing.passwordHash = await bcrypt.hash(password, 12);
    existing.passwordChangedAt = new Date();
  }
  await existing.save();
  console.log(
    `${email} is now an admin${password ? " (password updated)" : ""}.`,
  );
} else {
  if (!name) {
    console.error(
      '--name is required for a new account, e.g. --name "Your Name"',
    );
    process.exit(1);
  }
  await User.create({
    name,
    email,
    role: "admin",
    passwordHash: await bcrypt.hash(password, 12),
    emailVerified: new Date(),
  });
  console.log(`Admin account created for ${email}.`);
}
await mongoose.disconnect();
