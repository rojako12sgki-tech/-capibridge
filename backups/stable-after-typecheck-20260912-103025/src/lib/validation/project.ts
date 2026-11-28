export function isValidProjectName(name: string): boolean {
  return name.trim().length >= 2 && name.trim().length <= 50;
}

export function isValidProjectDescription(
  description: string | null
): boolean {
  if (!description) return true;
  return description.length <= 500;
}
