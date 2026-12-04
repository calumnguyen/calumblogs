export function authSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret?.trim()) return secret;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is required");
  return process.env.ADMIN_WRITE_PASSWORD ?? "memento-mori-dev-secret";
}
