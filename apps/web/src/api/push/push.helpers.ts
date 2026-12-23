import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { PUSH_WORKER_PATH } from "@/api/push/push.constants.ts";
import { EPushErrors } from "@/api/push/push.enums.ts";

async function saveSubscription(subscription: PushSubscription): Promise<void> {
  const { endpoint, keys } = subscription.toJSON();
  await ensureDone(
    api["push-subscriptions"].post({
      endpoint: endpoint ?? "",
      keys: { p256dh: keys?.["p256dh"] ?? "", auth: keys?.["auth"] ?? "" },
    }),
  );
}

export async function canSubscribe(): Promise<boolean> {
  if (!("serviceWorker" in navigator && "PushManager" in globalThis)) {
    return false;
  }
  if (Notification.permission === "denied") {
    return false;
  }
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  return !subscription;
}

export async function subscribe(publicKey: string): Promise<void> {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error(EPushErrors.NOT_ALLOWED);
  }
  await navigator.serviceWorker.register(PUSH_WORKER_PATH);
  const { pushManager } = await navigator.serviceWorker.ready;
  const subscription = await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  });
  try {
    await saveSubscription(subscription);
  } catch (error) {
    await subscription.unsubscribe();
    throw error;
  }
}
