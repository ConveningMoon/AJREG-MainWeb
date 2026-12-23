import assert from "node:assert/strict";
import test from "node:test";
import { cleanName, emailShare, giftHash, NAME_MAX, parseGift, whatsappShare } from "./gala-gift.ts";

test("a card survives the round trip, accents included", () => {
  const gift = { to: "Ana Peña", from: "Luis & José", note: "love", style: "plaid" } as const;
  assert.deepEqual(parseGift(giftHash(gift)), gift);
});

test("unknown or missing values fall back to a valid card", () => {
  assert.deepEqual(parseGift(""), { to: "", from: "", note: "dream", style: "night" });
  assert.deepEqual(parseGift("#note=x&card=y&to="), { to: "", from: "", note: "dream", style: "night" });
});

test("names cannot carry links, markup or long text", () => {
  assert.equal(cleanName("<b>Ana</b> http://x.co"), "b Ana b http x.co");
  assert.equal(cleanName("a".repeat(90)).length, NAME_MAX);
});

test("share links encode the whole message", () => {
  assert.equal(whatsappShare("Hola & adiós #1"), "https://wa.me/?text=Hola%20%26%20adi%C3%B3s%20%231");
  assert.equal(emailShare("Un regalo", "a\nb"), "mailto:?subject=Un%20regalo&body=a%0Ab");
});
