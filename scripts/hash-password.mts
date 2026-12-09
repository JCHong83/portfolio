// Prints the environment variables for the admin login.
// Usage: npm run admin:password   (then paste the output into .env.local / Vercel)
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { hashPassword } from "../src/server/auth/password";

// Hide typed characters.
let muted = false;
const output = new Writable({
  write(chunk, _enc, cb) {
    if (!muted) process.stdout.write(chunk);
    cb();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(question);
    muted = true;
    rl.question("", (answer) => {
      muted = false;
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const password = await ask("Admin password (12+ characters): ");
if (password.length < 12) {
  console.error("Too short: use at least 12 characters.");
  process.exit(1);
}
if ((await ask("Repeat it: ")) !== password) {
  console.error("The two passwords don't match.");
  process.exit(1);
}
rl.close();

console.log("\nAdd these to .env.local (and to Vercel → Settings → Environment Variables):\n");
console.log(`ADMIN_PASSWORD_HASH=${await hashPassword(password)}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
