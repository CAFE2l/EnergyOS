/** True during `vite dev` or `vite preview` — never in production builds. */
export function isDevOrPreview(): boolean {
  return import.meta.env.DEV || import.meta.env.MODE === 'preview';
}
