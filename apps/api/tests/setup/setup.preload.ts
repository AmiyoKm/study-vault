import { afterAll } from "bun:test";

import {
  accessServer,
  emailServer,
  modelServer,
  workerServer,
} from "#api-tests/setup/setup.fixtures";

afterAll(async () => {
  await Promise.all([
    workerServer.close(),
    accessServer.stop(),
    modelServer.stop(),
    emailServer.stop(),
  ]);
});
