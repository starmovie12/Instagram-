/** Every #tag in a caption. \p{M} keeps combining marks, so Devanagari / Bengali / Thai tags stay whole. */
export const hashtagsIn = (text: string): string[] => text.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? [];
