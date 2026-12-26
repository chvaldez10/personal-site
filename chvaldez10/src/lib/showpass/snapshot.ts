export function isEventLink(value: string) {
  const url = URL.parse(value);
  return (
    !!url &&
    url.origin === "https://www.showpass.com" &&
    !url.username &&
    !url.password &&
    /^\/[\w-]+\/?$/.test(url.pathname)
  );
}

// Some runtimes still apply the old winter offset. Use the Calgary
// midnight stored by Convex for weeks without a clock change.
export function snapshotTimeZone(
  snapshot: { start: number; end: number } | null,
) {
  return snapshot && snapshot.end - snapshot.start === 7 * 86400000
    ? "Etc/GMT+" + new Date(snapshot.start).getUTCHours()
    : "America/Edmonton";
}
