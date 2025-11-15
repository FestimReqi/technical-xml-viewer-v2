type NodeDetailsProps = {
  node: Node;
};

function getXPath(node: Node): string {
  if (node.nodeType !== Node.ELEMENT_NODE) {
    const parent = node.parentNode;
    if (!parent) return "/";
    return getXPath(parent);
  }

  const el = node as Element;
  const parent = el.parentElement;
  if (!parent) {
    return `/${el.tagName}`;
  }

  const siblings = Array.from(parent.children).filter(
    (child) => child.tagName === el.tagName
  );
  const index = siblings.length > 1 ? `[${siblings.indexOf(el) + 1}]` : "";

  return `${getXPath(parent)}/${el.tagName}${index}`;
}

export function NodeDetails({ node }: NodeDetailsProps) {
  const isElement = node.nodeType === Node.ELEMENT_NODE;
  const isText = node.nodeType === Node.TEXT_NODE;

  let attributes: { name: string; value: string }[] = [];
  if (isElement) {
    const el = node as Element;
    attributes = Array.from(el.attributes).map((attr) => ({
      name: attr.name,
      value: attr.value,
    }));
  }

  const textContent = node.textContent?.trim() || "";

  return (
    <div className="space-y-3 text-xs">
      <div>
        <h3 className="font-semibold text-[11px] uppercase tracking-wide text-slate-500">
          Node
        </h3>
        <p className="mt-1 font-mono text-[11px] bg-slate-50 border rounded px-2 py-1">
          {isElement
            ? `<${(node as Element).tagName}>`
            : isText
            ? "Text node"
            : node.nodeName}
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-[11px] uppercase tracking-wide text-slate-500">
          XPath
        </h3>
        <p className="mt-1 font-mono text-[11px] bg-slate-50 border rounded px-2 py-1 break-all">
          {getXPath(node)}
        </p>
      </div>

      {attributes.length > 0 && (
        <div>
          <h3 className="font-semibold text-[11px] uppercase tracking-wide text-slate-500">
            Attributes
          </h3>
          <ul className="mt-1 space-y-1">
            {attributes.map((attr) => (
              <li
                key={attr.name}
                className="font-mono text-[11px] bg-slate-50 border rounded px-2 py-1"
              >
                <span className="text-slate-500">{attr.name}</span>=
                <span className="text-emerald-600">"{attr.value}"</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {textContent && (
        <div>
          <h3 className="font-semibold text-[11px] uppercase tracking-wide text-slate-500">
            Text Content
          </h3>
          <p className="mt-1 font-mono text-[11px] bg-slate-50 border rounded px-2 py-1 whitespace-pre-wrap">
            {textContent}
          </p>
        </div>
      )}
    </div>
  );
}
