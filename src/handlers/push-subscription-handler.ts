import { prisma } from "../constants/index.ts";
import { webpush } from "../lib/web-push.ts";
import { SubscribeInput } from "../types/push-subscription.ts";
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
// Reusable sender — this is what Order creation will call once it's
// built. Sends to every registered admin device, and quietly cleans
// up any subscription the push service reports as dead (expired or
// the browser revoked permission) rather than letting it fail
// silently forever on every future send.
// ─────────────────────────────────────────────────────────

export const sendPushToAllAdmins = async (title: string, body: string, url?: string) => {
  const subscriptions = await prisma.pushSubscription.findMany();

  const payload = JSON.stringify({ title, body, url });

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
      } catch (err: any) {
        // 404/410 means the browser's subscription is dead — the
        // endpoint no longer exists on the push service's side.
        // Any other status is a transient failure, not something to
        // act on by deleting a still-valid subscription.
        if (err.statusCode === 404 || err.statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        }
      }
    }),
  );
};