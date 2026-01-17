// generateLicenseSafe.js
import fs from "fs";
import crypto from "crypto";
import readline from "readline";

// Read private key
const privateKey = fs.readFileSync("private.pem", "utf8");

// Utility for asking questions
function ask(rl, question, placeholder = "") {
  return new Promise((resolve) => {
    rl.question(`${question} (${placeholder}): `, (answer) => {
      resolve(answer.trim());
    });
  });
}

// Validate date format YYYY-MM-DD
function isValidDate(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

// Sanitize customer name for filename
function sanitizeName(name) {
  return name.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_-]/g, "");
}

async function main() {
  console.log("======================================");
  console.log("        LICENSE GENERATOR TOOL        ");
  console.log("======================================\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  // -----------------------
  // Ask for fingerprint
  // -----------------------
  let fingerprint = "";
  while (!fingerprint) {
    fingerprint = await ask(
      rl,
      "Enter client fingerprint",
      "e.g. 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
    );
    if (!fingerprint) console.log("❌ Fingerprint cannot be empty!");
  }

  // Validate SHA256 fingerprint
  if (!/^([a-f0-9]{64})$/.test(fingerprint)) {
    console.log("❌ Invalid fingerprint. Must be a 64-character SHA256 hash.");
    process.exit(1);
  }

  // -----------------------
  // Ask for expiry date
  // -----------------------
  let expires = "";
  while (!isValidDate(expires)) {
    expires = await ask(
      rl,
      "Enter expiry date",
      "YYYY-MM-DD, e.g. 2026-12-31"
    );
    if (!isValidDate(expires))
      console.log("❌ Invalid date format, please use YYYY-MM-DD");
  }

  // -----------------------
  // Ask for customer name
  // -----------------------
  let customer = "";
  while (!customer) {
    customer = await ask(rl, "Enter customer name", "e.g. Florintech College");
    if (!customer) console.log("❌ Customer name cannot be empty!");
  }

  // -----------------------
  // Canonicalized payload
  // -----------------------
  const payload = {
    customer,    // fixed order: customer → expires → fingerprint
    expires,
    fingerprint,
  };
  const payloadString = JSON.stringify(payload);

  // -----------------------
  // Sign payload
  // -----------------------
  const signature = crypto
    .sign("sha256", Buffer.from(payloadString), { key: privateKey })
    .toString("base64");

  const license = { payload, signature };

  // -----------------------
  // Save license file
  // -----------------------
  const safeCustomer = sanitizeName(customer);
  const filename = `${safeCustomer}_${expires}_license.json`;
  fs.writeFileSync(filename, JSON.stringify(license, null, 2));

  console.log(`\n✅ License file created: ${filename}`);
  console.log("\nPress Enter to exit...");
  rl.close();
  process.stdin.resume();
}

main();
