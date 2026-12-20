import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";
import { FaCopy, FaCheck } from "react-icons/fa";
import "highlight.js/styles/github-dark.css";
import "./MarkdownRenderer.css";

// Allow highlight.js class names on code/span elements while strictly sanitizing everything else
const SANITIZE_SCHEMA = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code || []), ["className", /^language-/, /^hljs/]],
    span: [...(defaultSchema.attributes?.span || []), ["className", /^hljs-/]],
    pre: [...(defaultSchema.attributes?.pre || []), ["className", /^hljs/]],
  },
};

function CodeBlock({ children, className, ...props }) {
  const [copied, setCopied] = useState(false);

  const extractText = (node) => {
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(extractText).join("");
    if (node?.props?.children) return extractText(node.props.children);
    return "";
  };

  const langMatch = /language-([a-zA-Z0-9_-]+)/.exec(className || "");
  const codeLang = langMatch ? langMatch[1] : "";

  const handleCopy = async () => {
    try {
      const text = extractText(children).replace(/\n$/, "");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="md-code-block">
      <div className="md-code-header">
        <span className="md-code-lang">{codeLang || "code"}</span>
        <button
          type="button"
          className="md-code-copy"
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <FaCheck /> Copied
            </>
          ) : (
            <>
              <FaCopy /> Copy
            </>
          )}
        </button>
      </div>
      <pre {...props}>
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

function MarkdownRenderer({ content = "" }) {
  return (
    <div className="md-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, SANITIZE_SCHEMA], rehypeHighlight]}
        components={{
          pre({ children }) {
            const child = Array.isArray(children) ? children[0] : children;
            if (child && child.props) {
              return (
                <CodeBlock className={child.props.className}>
                  {child.props.children}
                </CodeBlock>
              );
            }
            return <pre>{children}</pre>;
          },
          a({ href, children, ...props }) {
            const isExternal =
              href && (href.startsWith("http://") || href.startsWith("https://"));
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
          img({ src, alt, ...props }) {
            return (
              <img
                src={src}
                alt={alt || ""}
                loading="lazy"
                decoding="async"
                {...props}
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownRenderer;
