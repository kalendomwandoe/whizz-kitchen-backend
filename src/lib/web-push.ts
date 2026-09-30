import webpush from "web-push";

const publicKey = process.env.WEB_PUSH_PUBLIC_KEY;
const privateKey = process.env.WEB_PUSH_PRIVATE_KEY;
const contactEmail = process.env.WEB_PUSH_CONTACT_EMAIL;

if (!publicKey) throw new Error("WEB_PUSH_PUBLIC_KEY is not set");
if (!privateKey) throw new Error("WEB_PUSH_PRIVATE_KEY is not set");
if (!contactEmail) throw new Error("WEB_PUSH_CONTACT_EMAIL is not set");

webpush.setVapidDetails(contactEmail, publicKey, privateKey);

export { webpush };