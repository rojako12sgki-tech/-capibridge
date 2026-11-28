export function generateId(prefix: string = ""): string {
  const random = crypto.getRandomValues(new Uint32Array(2));
  const hex = `${random[0].toString(16).padStart(8, "0")}${random[1].toString(16).padStart(8, "0")}`;
  return prefix ? `${prefix}_${hex}` : hex;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function isWithinOneDay(a: string, b: string): boolean {
  const diff = Math.abs(new Date(a).getTime() - new Date(b).getTime());
  return diff <= 24 * 60 * 60 * 1000;
}
