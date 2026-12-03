import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";

const WRANGLER_JSON_PATH = path.resolve(process.cwd(), "wrangler.json");
const ITERATIONS = 310000;
const KEY_LEN = 32;
const DIGEST = "sha256";
const VALID_ROLES = ["owner", "staf"];
const VALID_STATUS = ["aktif", "nonaktif"];

function stripJsonComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1");
}

async function getD1DatabaseName() {
  if (!existsSync(WRANGLER_JSON_PATH)) {
    throw new Error(`File wrangler.json tidak ditemukan di: ${WRANGLER_JSON_PATH}`);
  }

  const raw = await fs.readFile(WRANGLER_JSON_PATH, "utf8");
  const parsed = JSON.parse(stripJsonComments(raw));
  const d1List = Array.isArray(parsed.d1_databases) ? parsed.d1_databases : [];

  if (d1List.length === 0) {
    throw new Error("Konfigurasi 'd1_databases' tidak ditemukan di wrangler.json.");
  }

  const primaryDb =
    d1List.find((db) => db.binding === "DB") || d1List[0];

  if (!primaryDb?.database_name) {
    throw new Error("Properti 'database_name' tidak ditemukan pada d1_databases di wrangler.json.");
  }

  return primaryDb.database_name;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST);
  return `pbkdf2$${ITERATIONS}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

function escapeSql(value) {
  if (value === null || value === undefined || value === "") {
    return "NULL";
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function normalizeRole(input) {
  const clean = input.trim().toLowerCase();
  return clean === "staff" ? "staf" : clean;
}

function resolveWranglerRunner(dbName, target, tempFile) {
  const localWrangler = path.resolve(
    process.cwd(),
    "node_modules",
    ".bin",
    process.platform === "win32" ? "wrangler.cmd" : "wrangler"
  );

  if (existsSync(localWrangler)) {
    return {
      command: localWrangler,
      args: ["d1", "execute", dbName, target, "--file", tempFile],
    };
  }

  return {
    command: process.platform === "win32" ? "npx.cmd" : "npx",
    args: ["wrangler", "d1", "execute", dbName, target, "--file", tempFile],
  };
}

async function main() {
  const dbName = await getD1DatabaseName();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let tempFile = null;

  try {
    const rawTarget = (await rl.question("Target D1 (local / remote) [local]: "))
      .trim()
      .toLowerCase();
    const target = rawTarget === "remote" ? "--remote" : "--local";

    const rawRole = (await rl.question("Role (owner / staf) [staf]: ")).trim();
    const role = rawRole ? normalizeRole(rawRole) : "staf";
    if (!VALID_ROLES.includes(role)) {
      throw new Error("Role tidak valid. Pilih 'owner' atau 'staf'.");
    }

    const nama = (await rl.question("Nama lengkap: ")).trim();
    if (!nama) {
      throw new Error("Nama wajib diisi.");
    }

    const email = (await rl.question("Email: ")).trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Format email tidak valid.");
    }

    const noHp = (await rl.question("No. HP (opsional, Enter untuk skip): ")).trim();
    const avatarUrl = (
      await rl.question("Avatar URL (opsional, Enter untuk skip): ")
    ).trim();

    const rawStatus = (await rl.question("Status (aktif / nonaktif) [aktif]: "))
      .trim()
      .toLowerCase();
    const status = rawStatus || "aktif";
    if (!VALID_STATUS.includes(status)) {
      throw new Error("Status tidak valid. Pilih 'aktif' atau 'nonaktif'.");
    }

    const password = await rl.question(`Password ${role} (min. 10 karakter): `);
    if (password.length < 10) {
      throw new Error("Password minimal 10 karakter.");
    }

    const passwordHash = hashPassword(password);

    const sql =
      role === "owner"
        ? `
INSERT INTO users (nama, email, password, role, status, no_hp, avatar_url)
SELECT ${escapeSql(nama)}, ${escapeSql(email)}, ${escapeSql(passwordHash)}, 'owner', ${escapeSql(status)}, ${escapeSql(noHp)}, ${escapeSql(avatarUrl)}
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'owner');
`
        : `
INSERT INTO users (nama, email, password, role, status, no_hp, avatar_url)
VALUES (${escapeSql(nama)}, ${escapeSql(email)}, ${escapeSql(passwordHash)}, 'staf', ${escapeSql(status)}, ${escapeSql(noHp)}, ${escapeSql(avatarUrl)});
`;

    tempFile = path.join(os.tmpdir(), `d1-seed-${crypto.randomUUID()}.sql`);
    await fs.writeFile(tempFile, sql.trim() + "\n", "utf8");

    const { command, args } = resolveWranglerRunner(dbName, target, tempFile);
    console.log(`\nMenjalankan wrangler d1 execute untuk '${dbName}' (${target})...`);
    execFileSync(command, args, {
      stdio: "inherit",
      shell: process.platform === "win32",
    });

    console.log("\nSelesai! Detail user:");
    console.log({
      database: dbName,
      nama,
      email,
      role,
      status,
      no_hp: noHp || null,
      avatar_url: avatarUrl || null,
    });
  } finally {
    rl.close();
    if (tempFile) {
      await fs.rm(tempFile, { force: true }).catch(() => {});
    }
  }
}

main().catch((err) => {
  console.error("\nGagal:", err.message);
  process.exit(1);
});