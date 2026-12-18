const previewEnvironments = new Set(["preview", "staging"]);

export function isPreviewEnvironment(): boolean {
  const siteEnvironment = process.env.SITE_ENV?.toLowerCase();
  const vercelEnvironment = process.env.VERCEL_ENV?.toLowerCase();

  return (
    (siteEnvironment !== undefined && previewEnvironments.has(siteEnvironment)) ||
    vercelEnvironment === "preview"
  );
}

export function isIndexableEnvironment(): boolean {
  return process.env.NODE_ENV === "production" && !isPreviewEnvironment();
}
