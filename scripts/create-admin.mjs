// Creates an admin account, or promotes an existing account to admin.
//
//   npm run create-admin -- --email you@example.com --name "Your Name"
//
// You are asked for the password (typing is hidden). For an existing account,
// press Enter at the prompt to keep its current password.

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

const email = arg("email")?.trim().toLowerCase();
const name = arg("name")?.trim();
if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
  console.error(
    'Usage: npm run create-admin -- --email you@example.com --name "Your Name"',
  );
  process.exit(1);
}

await connectDB();
const existing = await User.findOne({ email });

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
  if (name) existing.name = name;
  if (password) existing.passwordHash = await bcrypt.hash(password, 12);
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
  });
  console.log(`Admin account created for ${email}.`);
}
await mongoose.disconnect();
