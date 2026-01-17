var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// generateLicense.js
var import_fs = __toESM(require("fs"));
var import_crypto = __toESM(require("crypto"));
var import_readline = __toESM(require("readline"));
var privateKey = import_fs.default.readFileSync("private.pem", "utf8");
function ask(rl, question, placeholder = "") {
  return new Promise((resolve) => {
    rl.question(`${question} (${placeholder}): `, (answer) => {
      resolve(answer.trim());
    });
  });
}
function isValidDate(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}
function sanitizeName(name) {
  return name.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_-]/g, "");
}
async function main() {
  console.log("======================================");
  console.log("        LICENSE GENERATOR TOOL        ");
  console.log("======================================\n");
  const rl = import_readline.default.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  let fingerprint = "";
  while (!fingerprint) {
    fingerprint = await ask(rl, "Enter client fingerprint", "e.g. 8394abce1929");
    if (!fingerprint) console.log("\u274C Fingerprint cannot be empty!");
  }
  let expires = "";
  while (!isValidDate(expires)) {
    expires = await ask(rl, "Enter expiry date", "YYYY-MM-DD, e.g. 2026-12-31");
    if (!isValidDate(expires)) console.log("\u274C Invalid date format, please use YYYY-MM-DD");
  }
  let customer = "";
  while (!customer) {
    customer = await ask(rl, "Enter customer name", "e.g. Florintech College");
    if (!customer) console.log("\u274C Customer name cannot be empty!");
  }
  const payload = { fingerprint, expires, customer };
  const payloadString = JSON.stringify(payload);
  const signature = import_crypto.default.sign("sha256", Buffer.from(payloadString), { key: privateKey }).toString("base64");
  const license = { payload, signature };
  const safeCustomer = sanitizeName(customer);
  const filename = `${safeCustomer}_${expires}_license.json`;
  import_fs.default.writeFileSync(filename, JSON.stringify(license, null, 2));
  console.log(`
\u2705 License file created: ${filename}`);
  console.log("\nPress Enter to exit...");
  rl.close();
  process.stdin.resume();
}
main();
