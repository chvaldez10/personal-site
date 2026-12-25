/** Match native hash navigation when scrolling a section manually. */
export function sectionScrollOffset() {
  const { scrollPaddingTop } = getComputedStyle(document.documentElement);
  return Number.parseFloat(scrollPaddingTop) || 0;
}
