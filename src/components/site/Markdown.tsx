import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

/** Renders chapter text. Verses (blocks with line breaks) are centred, as in a printed granth. */
export function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkBreaks]}
      components={{
        h1: ({ children }) => <h2 className="mb-4 mt-2 text-center text-[1.5em] font-semibold text-secondary">{children}</h2>,
        h2: ({ children }) => <h2 className="mb-3 mt-2 text-center text-[1.3em] font-semibold text-secondary">{children}</h2>,
        h3: ({ children }) => <h3 className="mb-2 mt-2 text-[1.12em] font-semibold text-secondary">{children}</h3>,
        h4: ({ children }) => <h4 className="mb-2 mt-2 text-[1.05em] font-semibold text-secondary">{children}</h4>,
        p: ({ node, children }) => {
          const verse = node?.children.some((c) => c.type === "element" && c.tagName === "br") ?? false;
          return <p className={verse ? "mb-5 text-center" : "mb-4 text-pretty"}>{children}</p>;
        },
        ul: ({ children }) => <ul className="mb-4 list-disc space-y-1 pl-6 marker:text-primary">{children}</ul>,
        ol: ({ children }) => <ol className="mb-4 list-decimal space-y-1 pl-6 marker:text-primary">{children}</ol>,
        blockquote: ({ children }) => <blockquote className="mb-4 border-l-2 border-gold pl-4 italic">{children}</blockquote>,
        a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">{children}</a>,
        img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" className="mx-auto max-h-[70vh] w-auto rounded-lg border border-gold/40" />,
        hr: () => <p className="my-4 text-center text-gold" aria-hidden="true">❁</p>,
        strong: ({ children }) => <strong className="font-semibold text-secondary">{children}</strong>,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
