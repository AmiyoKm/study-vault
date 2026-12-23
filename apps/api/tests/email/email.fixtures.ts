import type { IEmail, IEmailHold } from "#api-tests/email/email.interfaces";

const emails: IEmail[] = [];
const statuses: number[] = [];
const holds: IEmailHold[] = [];

export async function receiveEmail(request: Request): Promise<Response> {
  const email: IEmail = JSON.parse(await request.text());
  const status = statuses.shift() ?? 200;
  if (status === 200) {
    emails.push(email);
  }
  const hold = holds.shift();
  hold?.received.resolve();
  await hold?.released.promise;
  return new Response(null, { status });
}

export function holdNextEmail(): IEmailHold {
  const hold: IEmailHold = {
    received: Promise.withResolvers(),
    released: Promise.withResolvers(),
  };
  holds.push(hold);
  return hold;
}

export function scriptEmail(...next: number[]): IEmail[] {
  statuses.splice(0, statuses.length, ...next);
  emails.length = 0;
  return emails;
}
