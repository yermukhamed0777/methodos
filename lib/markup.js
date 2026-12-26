// Read inert parse5 HTML and htmlparser2 XML trees without a selector engine.
export function attr(node, name) {
  return (
    node?.attribs?.[name] ?? node?.attrs?.find((a) => a.name === name)?.value
  );
}

export function* descendants(root, skip = []) {
  const stack = [...(root?.childNodes ?? [])].reverse();
  while (stack.length) {
    const node = stack.pop();
    if (skip.includes(node.tagName)) continue;
    yield node;
    const children = node.childNodes ?? [];
    for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
}

export function elements(root, names, skip = []) {
  return Array.from(descendants(root, skip)).filter((n) =>
    names.includes(n.tagName),
  );
}

export function textOf(root, skip = [], breaks = false) {
  const parts = [];
  for (const node of descendants(root, skip)) {
    if (node.nodeName === '#text') parts.push(node.value);
    else if (node.type === 'text') parts.push(node.data);
    else if (breaks && node.tagName === 'br') parts.push(' ');
  }
  return parts.join('');
}
