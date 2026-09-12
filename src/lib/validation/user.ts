export function sanitizeName(name: string): string {
  return name.trim().slice(0, 50);
}
