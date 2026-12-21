// Génère les clés secrètes à coller dans l'hébergeur : npm run cles
import { randomBytes } from "node:crypto";
import { generateVAPIDKeys } from "web-push";

const vapid = generateVAPIDKeys();
console.log("\nCopiez ces 3 lignes dans les variables d'environnement de l'hébergeur :\n");
console.log(`ADMIN_SECRET=${randomBytes(32).toString("base64url")}`);
console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${vapid.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${vapid.privateKey}`);
console.log("\nNe les partagez pas et ne les mettez pas dans le code.\n");
