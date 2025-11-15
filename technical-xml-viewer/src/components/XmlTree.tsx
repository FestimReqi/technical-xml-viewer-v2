type XmlTreeProps = {
  node: Node;
  depth: number;
  onSelect: (node: Node) => void;
  selectedNode: Node | null;
};

export function formatNodeLabel(node: Node): string {
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element;
    const attrs: string[] = [];
    if (el.hasAttribute("id")) attrs.push(`id="${el.getAttribute("id")}"`);
    if (el.hasAttribute("class"))
      attrs.push(`class="${el.getAttribute("class")}"`);

    const attrStr = attrs.length ? " " + attrs.join(" ") : "";
    return `<${el.tagName}${attrStr}>`;
  }
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim() || "";
    return text ? `"${text.slice(0, 30)}"` : "(whitespace)";
  }
  return node.nodeName;
}

export function XmlTree({ node, depth, onSelect, selectedNode }: XmlTreeProps) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    if (!text) return null;
  }

  const isSelected = selectedNode === node;
  const children = Array.from(node.childNodes || []);

  return (
    <div className="space-y-0.5">
      <div
        className={`flex items-center cursor-pointer px-1 py-0.5 rounded ${
          isSelected ? "bg-slate-900 text-white" : "hover:bg-slate-100"
        }`}
        style={{ paddingLeft: (depth + 0.25) * 12 }}
        onClick={() => onSelect(node)}
      >
        <span className="text-[11px]">{formatNodeLabel(node)}</span>
      </div>
      {children.map((child, idx) => (
        <XmlTree
          key={idx}
          node={child}
          depth={depth + 1}
          onSelect={onSelect}
          selectedNode={selectedNode}
        />
      ))}
    </div>
  );
}
