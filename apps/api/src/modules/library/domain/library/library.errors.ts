import type { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";

export class LibraryError extends Error {
  readonly reason: ELibraryErrors;

  constructor(reason: ELibraryErrors, options?: ErrorOptions) {
    super(reason, options);
    this.name = "LibraryError";
    this.reason = reason;
  }
}
