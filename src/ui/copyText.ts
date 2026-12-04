// Copy text to the clipboard and say whether it worked. School devices can
// block the clipboard; callers then show the text to copy by hand instead of
// saying "copied" (queue 177, from the school network audit).
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
