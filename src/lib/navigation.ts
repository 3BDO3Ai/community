export function localizedPath(locale: string, path: string) {
  if (path === "/") return `/${locale}`;
  return `/${locale}${path}`;
}