import type { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";

export class PlanError extends Error {
  readonly reason: EPlanErrors;

  constructor(reason: EPlanErrors, options?: ErrorOptions) {
    super(reason, options);
    this.name = "PlanError";
    this.reason = reason;
  }
}
