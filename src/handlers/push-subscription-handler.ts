import { prisma } from "../constants/index.ts";
import { webpush } from "../lib/web-push.ts";
import { PushSubscription, SubscribeInput } from "../types/push-subscription.ts";
import { AppError } from "../utils/error-handler.ts";

// ─── Subscribe — one admin can have several (phone, laptop, etc.) ─────────

export const subscribe = async (adminId: string, data: SubscribeInput) => {
  // Re-subscribing with the same endpoint (e.g. browser refreshed the
  // subscription) updates the existing row rather than creating a
  // duplicate — endpoint is unique across the whole table.
  const existing = await prisma.pushSubscription.findUnique({
    where: { endpoint: data.endpoint },
  });

  if (existing) {
    return prisma.pushSubscription.update({
      where: { endpoint: data.endpoint },
      data: { adminId, p256dh: data.keys.p256dh, auth: data.keys.auth },
    });
  }

  return prisma.pushSubscription.create({
    data: {
      adminId,
      endpoint: data.endpoint,
      p256dh: data.keys.p256dh,
      auth: data.keys.auth,
    },
  });
};

// ─── List this admin's own subscriptions (e.g. "manage my devices") ───────

export const listMySubscriptions = async (adminId: string) => {
  return prisma.pushSubscription.findMany({ where: { adminId } });
};

// ─── Unsubscribe — matched by endpoint, not id, since that's what the ─────
// ─── browser's own PushManager naturally knows about itself. ──────────────

export const unsubscribe = async (adminId: string, endpoint: string) => {
  const subscription = await prisma.pushSubscription.findUnique({ where: { endpoint } });
  if (!subscription) throw new AppError("Subscription not found", 404);

  if (subscription.adminId !== adminId) {
    throw new AppError("You can only remove your own subscriptions", 403);
  }

  await prisma.pushSubscription.delete({ where: { endpoint } });
};

// ─────────────────────────────────────────────────────────
// Senders
// ─────────────────────────────────────────────────────────

interface PushMessage {
  title: string;
  body: string;
  /** A path on our own site, e.g. "/orders/abc123". Opened when the notification is tapped. */
  url?: string;
}

// Sends one message to a list of devices. Returns how many arrived, and quietly
// deletes any device the push service says no longer exists (expired, or the
// browser revoked permission), instead of failing silently on every future send.
const deliver = async (subscriptions: PushSubscription[], message: PushMessage) => {
  const payload = JSON.stringify(message);
  let delivered = 0;
  let removed = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
        );
        delivered += 1;
      } catch (err: any) {
        // 404/410 means the subscription is dead. Any other status is a
        // temporary failure, not a reason to delete a still-valid device.
        if (err.statusCode === 404 || err.statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
          removed += 1;
        }
      }
    }),
  );

  return { total: subscriptions.length, delivered, removed };
};

// Used by checkout: every device of every ACTIVE admin (owner and staff).
// To alert only the owner, change the filter to:  { admin: { isActive: true, role: "OWNER" } }
export const sendPushToAllAdmins = async (title: string, body: string, url?: string) => {
  const subscriptions = await prisma.pushSubscription.findMany({
    where: { admin: { isActive: true } },
  });
  return deliver(subscriptions, { title, body, url });
};

// "Send me a test": only the devices of the admin who asked.
export const sendTestPush = async (adminId: string) => {
  const subscriptions = await prisma.pushSubscription.findMany({ where: { adminId } });

  if (subscriptions.length === 0) {
    throw new AppError("This account has no devices subscribed to order alerts yet", 400);
  }

  return deliver(subscriptions, {
    title: "Test notification",
    body: "Order alerts are working on this device.",
    url: "/orders",
  });
};

// The browser needs our PUBLIC key to subscribe. Serving it from here means the
// dashboard can never end up with a key that doesn't match the server's.
export const getPublicKey = () => process.env.WEB_PUSH_PUBLIC_KEY as string;