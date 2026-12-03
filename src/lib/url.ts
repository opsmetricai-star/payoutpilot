/** Only allow same-site relative redirect targets. */
export const safeNext = (n: string | null | undefined, fallback = "/app") => n && /^\/(?![/\\])[^\\\s]*$/.test(n) ? n : fallback;
