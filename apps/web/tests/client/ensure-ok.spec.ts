import { describe, expect, test } from "bun:test";

import { ensureOk } from "@/api/client/client.helpers.ts";

describe("ensureOk", () => {
  test("returns the data of a successful response", async () => {
    const result = Promise.resolve({ data: { total: 3 }, error: null, status: 200 });

    expect(await ensureOk(result)).toEqual({ total: 3 });
  });

  test("throws the message and status that the API sent", async () => {
    const error = { status: 422, value: { message: "Invalid request" } };
    const result = Promise.resolve({ data: null, error, status: 422 });

    await expect(ensureOk(result)).rejects.toMatchObject({
      status: 422,
      message: "Invalid request",
    });
  });

  test("throws when the response has no data", async () => {
    const result = Promise.resolve({ data: null, error: null, status: 200 });

    await expect(ensureOk(result)).rejects.toMatchObject({ message: "Request failed" });
  });
});
