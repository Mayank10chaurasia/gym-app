import path from "path";
import __ihImport1 from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline";
import User from "../src/models/User.js";
import connectDB from "../src/config/db.js";
import {fileURLToPath as __ihFileURLToPath} from "node:url";
import {dirname as __ihDirname} from "node:path";
const __dirname=__ihDirname(__ihFileURLToPath(import.meta.url));
// server/scripts/createAdmin.js
// One‑time script to create the initial ADMIN account.
// Usage: cd server && npm run create-admin


__ihImport1.config({ path: path.resolve(__dirname, '..', '.env') });






(async () => {
  try {
    // Connect to DB
    await connectDB();
    // Check for existing admin
    const existing = await User.findOne({ role: 'ADMIN' });
    if (existing) {
      console.log('An admin account already exists – aborting.');
      process.exit(0);
    }

    // Helper to prompt for input (no echo for password)
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    const question = (q) => new Promise((res) => rl.question(q, res));
    const name = await question('Admin name: ');
    const email = await question('Admin email: ');

    // Hide password input
    process.stdin.setRawMode(true);
    process.stdout.write('Admin password (hidden): ');
    let password = '';
    for await (const chunk of process.stdin) {
      const char = chunk.toString();
      if (char === '\r' || char === '\n') {
        process.stdout.write('\n');
        break;
      }
      if (char === '\u0003') { // Ctrl‑C
        process.exit(1);
      }
      password += char;
    }
    process.stdin.setRawMode(false);
    rl.close();

    if (!password) {
      console.error('Password cannot be empty.');
      process.exit(1);
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 12);

    // Create admin user – emailVerified is set true only after trusted verification step.
    const admin = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashed,
      role: 'ADMIN',
      approvalStatus: 'APPROVED',
      emailVerified: true, // trusted setup assumes ownership has been confirmed.
    });
    await admin.save();
    console.log('Initial admin account created successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
})();
