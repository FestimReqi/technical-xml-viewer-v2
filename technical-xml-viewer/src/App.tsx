import { useState } from "react";
import { XmlTree, formatNodeLabel } from "./components/XmlTree";
import { NodeDetails } from "./components/NodeDetails";

function App() {
  const [xmlString, setXmlString] = useState<string>("");
  const [xmlDoc, setXmlDoc] = useState<Document | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [xpathQuery, setXpathQuery] = useState<string>("");
  const [xpathResults, setXpathResults] = useState<Node[]>([]);

  const handleParse = () => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlString, "text/xml");

      // check for parser error
      const parserError = doc.getElementsByTagName("parsererror")[0];
      if (parserError) {
        alert("XML parsing error: " + parserError.textContent);
        return;
      }

      setXmlDoc(doc);
      setSelectedNode(doc.documentElement);
      setXpathResults([]);
    } catch (err) {
      console.error(err);
      alert("Failed to parse XML");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result?.toString() ?? "";
      setXmlString(text);
    };
    reader.readAsText(file);
  };

  const handleRunXPath = () => {
    if (!xmlDoc || !xpathQuery.trim()) return;

    try {
      const result = xmlDoc.evaluate(
        xpathQuery,
        xmlDoc,
        null,
        XPathResult.ANY_TYPE,
        null
      );

      const nodes: Node[] = [];
      let node = result.iterateNext();
      while (node) {
        nodes.push(node);
        node = result.iterateNext();
      }

      setXpathResults(nodes);
    } catch (err) {
      console.error(err);
      alert("Invalid XPath expression");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold">
            Technical XML Viewer{" "}
            <span className="text-xs text-slate-500">(2024)</span>
          </h1>
          <span className="text-xs text-slate-500">
            React · TypeScript · Tailwind · XPath
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left panel: XML input */}
        <section className="md:col-span-1 bg-white rounded-lg shadow-sm border flex flex-col">
          <div className="p-3 border-b flex items-center justify-between">
            <h2 className="text-sm font-semibold">XML Input</h2>
            <input
              type="file"
              accept=".xml"
              onChange={handleFileUpload}
              className="text-xs"
            />
          </div>
          <textarea
            className="flex-1 w-full p-2 text-xs font-mono border-0 outline-none resize-none"
            value={xmlString}
            onChange={(e) => setXmlString(e.target.value)}
            placeholder="<manual>...</manual>"
          />
          <div className="p-2 border-t flex justify-end">
            <button
              onClick={handleParse}
              className="px-3 py-1 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              Parse XML
            </button>
          </div>
        </section>

        {/* Middle panel: Tree + XPath */}
        <section className="md:col-span-1 bg-white rounded-lg shadow-sm border flex flex-col">
          <div className="p-3 border-b">
            <h2 className="text-sm font-semibold">Structure / Tree</h2>
          </div>

          <div className="flex-1 overflow-auto text-xs font-mono p-2">
            {xmlDoc ? (
              <XmlTree
                node={xmlDoc.documentElement}
                depth={0}
                onSelect={setSelectedNode}
                selectedNode={selectedNode}
              />
            ) : (
              <p className="text-slate-400 text-xs">
                Parse an XML file to see the structure here.
              </p>
            )}
          </div>

          <div className="border-t p-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="flex-1 px-2 py-1 text-xs border rounded"
                value={xpathQuery}
                onChange={(e) => setXpathQuery(e.target.value)}
                placeholder='XPath (e.g. //section[@id="safety"])'
              />
              <button
                onClick={handleRunXPath}
                className="px-3 py-1 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800"
              >
                Run
              </button>
            </div>
            {xpathResults.length > 0 && (
              <p className="mt-1 text-[11px] text-slate-500">
                {xpathResults.length} result(s) found.
              </p>
            )}
          </div>
        </section>

        {/* Right panel: Node details / documentation */}
        <section className="md:col-span-1 bg-white rounded-lg shadow-sm border flex flex-col">
          <div className="p-3 border-b">
            <h2 className="text-sm font-semibold">
              Node Details / Documentation
            </h2>
          </div>
          <div className="flex-1 overflow-auto p-3 text-xs">
            {selectedNode ? (
              <NodeDetails node={selectedNode} />
            ) : (
              <p className="text-slate-400 text-xs">
                Select a node from the tree to inspect details.
              </p>
            )}

            {xpathResults.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-1 text-[11px] uppercase tracking-wide text-slate-500">
                  XPath Results
                </h3>
                <ul className="space-y-1">
                  {xpathResults.map((node, idx) => (
                    <li
                      key={idx}
                      className="px-2 py-1 rounded border text-[11px] cursor-pointer hover:bg-slate-50"
                      onClick={() => setSelectedNode(node)}
                    >
                      {formatNodeLabel(node)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
