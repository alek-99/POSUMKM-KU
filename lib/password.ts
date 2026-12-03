
const ITERATIONS = 310000;
const KEY_LENGTH = 256;

function toBase64(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    key,
    KEY_LENGTH
  );
}

export async function hashPassword(
  password: string
): Promise<string> {
  const salt = crypto.getRandomValues(
    new Uint8Array(16)
  );

  const derived = await deriveKey(password, salt);

  return [
    "pbkdf2",
    ITERATIONS,
    toBase64(salt),
    toBase64(new Uint8Array(derived)),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const [algorithm, iterations, saltValue, hashValue] =
      storedHash.split("$");

    if (
      algorithm !== "pbkdf2" ||
      !iterations ||
      !saltValue ||
      !hashValue
    ) {
      return false;
    }

    const rounds = Number(iterations);

    if (
      !Number.isSafeInteger(rounds) ||
      rounds < 100000 ||
      rounds > 1000000
    ) {
      return false;
    }

    const salt = fromBase64(saltValue);
    const expected = fromBase64(hashValue);

    if (salt.length !== 16 || expected.length !== 32) {
      return false;
    }

    const actual = await deriveKey(password, salt);

    const actualBytes = new Uint8Array(actual);

    let difference = 0;

    for (let i = 0; i < expected.length; i++) {
      difference |= actualBytes[i] ^ expected[i];
    }

    return difference === 0;
  } catch {
    return false;
  }
}
