import { test } from "node:test";
import assert from "node:assert/strict";
import { hashtagsIn } from "./hashtags";

test("hashtags: Indic and Thai tags keep their vowel signs; punctuation ends a tag", () => {
  assert.deepEqual(hashtagsIn("Goa trip #हिंदी #মুম্বই, #ไทย! #niño #reels_2026"), ["#हिंदी", "#মুম্বই", "#ไทย", "#niño", "#reels_2026"]);
  assert.deepEqual(hashtagsIn("no tags here"), []);
});
