/**
 * A card front like "`let name: String? = "Json"` — what type is `name?.count`?"
 * leads with a whole statement. Pull it out so it can be shown as its own code
 * block instead of a boxed fragment that wraps mid-sentence.
 */
export function splitPrompt(front: string): { code: string; text: string } | null {
  const m = front.match(/^`([^`\n]+)`\s+[—–-]\s+(\S[\s\S]*)$/)
  if (!m) return null
  const [, code, rest] = m
  // Only statements (`let x = 1`, `foo: Bar`) deserve a block; `let`, `value!` stay inline.
  if (!/\s/.test(code) || !/[=:(]/.test(code)) return null
  return { code, text: rest.charAt(0).toUpperCase() + rest.slice(1) }
}
