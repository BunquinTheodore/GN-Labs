// Settings for tests that load the server modules. Import this first.
// Nothing here can reach a live service: the key is made up for each run.
import { generateKeyPairSync } from "node:crypto";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });

process.env.FIREBASE_ADMIN_PROJECT_ID = "demo-gn-labs";
process.env.FIREBASE_ADMIN_CLIENT_EMAIL = "test@demo-gn-labs.iam.gserviceaccount.com";
process.env.FIREBASE_ADMIN_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }) as string;
delete process.env.RESEND_API_KEY;

/** Address of the Firestore emulator, or undefined when none is running. */
export const emulator = process.env.FIRESTORE_EMULATOR_HOST;
