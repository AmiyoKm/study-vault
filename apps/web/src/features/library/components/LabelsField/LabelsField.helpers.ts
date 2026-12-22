function toLabel(text: string): string {
  return text.replaceAll(",", "").trim().toLowerCase();
}

export function withNewLabel(options: string[], text: string): string[] {
  const label = toLabel(text);
  if (label === "" || options.includes(label)) {
    return options;
  }
  return [...options, label];
}
