export interface PushSubscription {
  id: string;
  adminId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: Date;
}

// Exact shape a browser's PushManager.subscribe() returns via
// .toJSON() — this is not something we design, it's dictated by
// the browser's Push API.
export interface SubscribeInput {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface UnsubscribeInput {
  endpoint: string;
}