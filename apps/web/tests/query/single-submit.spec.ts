import { expect, test } from "bun:test";

import { QueryClient, type UseMutateFunction } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

interface IProbeProps {
  mutate: UseMutateFunction<void, Error, string>;
  onReady: (submit: (value: string) => void) => void;
}

function Probe({ mutate, onReady }: IProbeProps) {
  onReady(useSingleSubmit(mutate, () => undefined));
  return null;
}

test("sends one request at a time and allows a new try after an error", () => {
  const sent: string[] = [];
  const settle: (() => void)[] = [];
  const submits: ((value: string) => void)[] = [];
  const context = { client: new QueryClient(), meta: undefined };
  renderToString(
    createElement(Probe, {
      mutate: (value, options) => {
        sent.push(value);
        settle.push(() =>
          options?.onSettled?.(undefined, new Error("offline"), value, undefined, context),
        );
      },
      onReady: (submit) => submits.push(submit),
    }),
  );

  submits[0]?.("first");
  submits[0]?.("second");
  settle[0]?.();
  submits[0]?.("third");

  expect(sent).toEqual(["first", "third"]);
});
