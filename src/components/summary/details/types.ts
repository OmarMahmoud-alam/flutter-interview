/** One explained point under a diagram: a short heading and a paragraph, in both languages. */
export type Detail = {
  h: { en: string; ar: string };
  p: { en: string; ar: string };
};

export const d = (hEn: string, hAr: string, pEn: string, pAr: string): Detail => ({
  h: { en: hEn, ar: hAr },
  p: { en: pEn, ar: pAr },
});
