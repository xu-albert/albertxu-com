/** @jsxImportSource react */
// Explicit jsxImportSource keeps JSX on react/jsx-runtime when Playwright's
// Node test loader imports this module via home-prose-components.tsx.
import type { MDXComponents } from "mdx/types";
import Mermaid from "@/components/MermaidLazy";

export function useMDXComponents(): MDXComponents {
  return {
    pre: ({ children, ...props }) => {
      const child = children as React.ReactElement<{
        className?: string;
        children?: string;
      }>;
      if (
        child?.props?.className === "language-mermaid" &&
        typeof child.props.children === "string"
      ) {
        return <Mermaid chart={child.props.children.trim()} />;
      }
      return <pre {...props}>{children}</pre>;
    },
    img: ({ src, alt }) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src as string}
        alt={alt}
        className="w-full rounded-xl border border-border shadow-lg shadow-foreground/5"
      />
    ),
  };
}
