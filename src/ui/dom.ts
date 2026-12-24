/** Creates an element with plain text; never HTML, so content data cannot inject markup. */
export function el(tag: string, content = '', className?: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className !== undefined) node.className = className;
  return node;
}
