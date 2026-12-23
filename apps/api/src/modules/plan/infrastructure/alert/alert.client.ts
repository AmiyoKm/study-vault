import type { IAlertChannel } from "#api/modules/plan/domain/alert/alert.interfaces";
import { bindings } from "#api/shared/bindings/bindings.client";
import { logError } from "#api/shared/http/http.helpers";
import { ROUTES } from "#api/shared/routes/routes.constants";

export const emailChannel: IAlertChannel = {
  send: async ({ title, text }) => {
    if (!bindings.ALERT_RECIPIENT) {
      return false;
    }
    try {
      await bindings.EMAIL.send({
        to: bindings.ALERT_RECIPIENT,
        from: bindings.ALERT_SENDER,
        subject: title,
        text: `${text}\n\n${bindings.APP_ORIGIN}${ROUTES.PLAN_PAGE}`,
      });
      return true;
    } catch (error) {
      logError("email", error);
      return false;
    }
  },
};
