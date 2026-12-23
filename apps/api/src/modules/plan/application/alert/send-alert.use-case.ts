import type { IAlert } from "#api/modules/plan/domain/alert/alert.interfaces";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";

export async function sendAlert(
  { channels }: Pick<IPlan, "channels">,
  alert: IAlert,
): Promise<boolean> {
  const results = await Promise.all(channels.map(({ send }) => send(alert)));
  return results.includes(true);
}
