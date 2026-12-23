export function toTrapNote(daysLeft: number): string {
  if (daysLeft === 1) {
    return "Trap · 1 day left";
  }
  return `Trap · ${daysLeft} days left`;
}
