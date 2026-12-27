/** Nodes that show something without holding any text. */
const VISIBLE_NODES = ['block', 'upload']

/**
 * Whether a rich text field holds anything a reader would see. An editor that
 * was filled and then cleared stores an empty paragraph rather than `null`.
 */
export const hasRichText = (node: unknown): boolean => {
  if (!node || typeof node !== 'object') return false

  const { children, root, text, type } = node as Record<string, unknown>

  if (root) return hasRichText(root)
  if (typeof text === 'string') return text.trim() !== ''
  if (VISIBLE_NODES.includes(String(type))) return true

  return Array.isArray(children) && children.some(hasRichText)
}
