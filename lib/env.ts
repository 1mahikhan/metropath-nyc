type Env = Record<string, string | undefined>;

// throws an error that names the missing variable, so it shows up clearly in the Vercel logs
export function requireEnv(name: string, env: Env = process.env): string {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set. Add it to .env locally, or in Vercel under Settings > Environment Variables.`);
  }
  return value;
}
