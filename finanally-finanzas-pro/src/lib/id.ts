/** "Cenas y ocio" → "cenas-y-ocio" (+ sufijo para que no se repita). */
export const slug = (text: string) =>
  `${text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${Math.random().toString(36).slice(2, 6)}`;
