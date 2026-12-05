"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useMDXComponent } from "next-contentlayer/hooks";

function cn(...args: (string | undefined | null | false)[]): string {
  return args.filter(Boolean).join(" ");
}

function Stanza({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        "my-8 pl-5 border-l italic leading-[1.95]",
        className,
      )}
      style={{
        borderColor: "var(--accent-rose)",
        color: "var(--ink)",
      }}
    >
      {children}
    </div>
  );
}

function Whisper({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <aside
      className={cn(
        "mt-10 pt-4 border-t text-sm italic",
        className,
      )}
      style={{
        borderColor: "var(--border)",
        color: "var(--muted)",
        fontFamily: "var(--font-body)",
      }}
    >
      {children}
    </aside>
  );
}

function Signature({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={cn("mt-10 text-right italic text-base", className)}
      style={{
        color: "var(--ink-soft)",
        fontFamily: "var(--font-display)",
      }}
    >
      {children}
    </div>
  );
}

/*
 * Formatting the editor's toolbar writes as tags, so it reads the same here,
 * in the editor's Preview and in crush letters (components/write/markdown-preview).
 * Big / Small work mid-sentence; on a line of their own they become a block (globals.css).
 */
function Big({ children }: { children?: React.ReactNode }): React.JSX.Element {
  return <span className="mdx-size mdx-big">{children}</span>;
}

function Small({ children }: { children?: React.ReactNode }): React.JSX.Element {
  return <span className="mdx-size mdx-small">{children}</span>;
}

function Center({ children }: { children?: React.ReactNode }): React.JSX.Element {
  return <div className="mdx-align text-center">{children}</div>;
}

function Right({ children }: { children?: React.ReactNode }): React.JSX.Element {
  return <div className="mdx-align text-right">{children}</div>;
}

/** Extra room, say between stanzas. */
function Space(): React.JSX.Element {
  return <div className="mdx-space" aria-hidden="true" />;
}

/** True when the link's children include text or an image with alt text. */
function hasReadableText(node: React.ReactNode): boolean {
  if (typeof node === "string") return node.trim().length > 0;
  if (typeof node === "number") return true;
  if (Array.isArray(node)) return node.some(hasReadableText);
  if (React.isValidElement<{ alt?: string; children?: React.ReactNode }>(node)) {
    if (typeof node.props.alt === "string" && node.props.alt.trim()) return true;
    return hasReadableText(node.props.children);
  }
  return false;
}

function linkLabel(href?: string): string {
  if (!href) return "Link";
  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    return `Open ${host}`;
  } catch {
    return `Open ${href}`;
  }
}

const components = {
  // The page already has its <h1> (the title), so a "# heading" inside a
  // post renders as <h2>, keeping one h1 per page.
  h1: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element => (
    <h2
      className={cn(
        "mt-8 mb-4 scroll-m-20 text-3xl sm:text-4xl font-normal tracking-tight",
        className,
      )}
      style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      {...props}
    />
  ),
  h2: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element => (
    <h2
      className={cn(
        "mt-10 mb-3 scroll-m-20 border-b pb-2 text-2xl sm:text-3xl font-normal tracking-tight first:mt-0",
        className,
      )}
      style={{
        fontFamily: "var(--font-display)",
        color: "var(--ink)",
        borderColor: "var(--border)",
      }}
      {...props}
    />
  ),
  h3: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element => (
    <h3
      className={cn(
        "mt-8 mb-2 scroll-m-20 text-xl sm:text-2xl font-normal tracking-tight",
        className,
      )}
      style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      {...props}
    />
  ),
  h4: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element => (
    <h4
      className={cn("mt-6 mb-2 scroll-m-20 text-lg font-medium", className)}
      style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      {...props}
    />
  ),
  a: ({
    className,
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>): React.JSX.Element => (
    <Link
      href={href ?? "#"}
      // An image-only link with no alt text still needs a name (2.4.4).
      aria-label={hasReadableText(children) ? undefined : linkLabel(href)}
      className={cn(
        "underline underline-offset-4 transition-opacity hover:opacity-75",
        className,
      )}
      style={{ color: "var(--accent-rose)" }}
      {...props}
    >
      {children}
    </Link>
  ),
  p: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLParagraphElement>): React.JSX.Element => (
    <p
      className={cn("leading-[1.85] [&:not(:first-child)]:mt-6", className)}
      {...props}
    />
  ),
  ul: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLUListElement>): React.JSX.Element => (
    <ul
      className={cn("my-6 ml-6 list-disc space-y-2", className)}
      style={{ color: "var(--ink-soft)" }}
      {...props}
    />
  ),
  ol: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLOListElement>): React.JSX.Element => (
    <ol
      className={cn("my-6 ml-6 list-decimal space-y-2", className)}
      style={{ color: "var(--ink-soft)" }}
      {...props}
    />
  ),
  li: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLLIElement>): React.JSX.Element => (
    <li className={cn("leading-relaxed", className)} {...props} />
  ),
  blockquote: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLQuoteElement>): React.JSX.Element => (
    <blockquote
      className={cn("my-7 border-l-2 pl-5 italic", className)}
      style={{
        borderColor: "var(--accent-rose)",
        color: "var(--ink-soft)",
      }}
      {...props}
    />
  ),
  img: ({
    className,
    alt,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement>): React.JSX.Element => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={cn("my-6 rounded-lg border", className)}
      style={{ borderColor: "var(--border)" }}
      alt={alt ?? ""}
      {...props}
    />
  ),
  hr: ({ ...props }: React.HTMLAttributes<HTMLHRElement>): React.JSX.Element => (
    <hr
      className="my-8 border-0 border-t"
      style={{ borderColor: "var(--border)" }}
      {...props}
    />
  ),
  aside: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLElement>): React.JSX.Element => (
    <aside
      className={cn("my-6 rounded-xl border p-4 text-sm", className)}
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--surface)",
        color: "var(--ink-soft)",
      }}
      {...props}
    />
  ),
  pre: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLPreElement>): React.JSX.Element => (
    <pre
      className={cn(
        "mt-6 mb-4 overflow-x-auto rounded-lg border p-4 text-sm",
        className,
      )}
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--code-bg)",
      }}
      {...props}
    />
  ),
  code: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLElement>): React.JSX.Element => (
    <code
      className={cn("rounded px-1.5 py-0.5 text-sm", className)}
      style={{
        fontFamily: "var(--font-mono)",
        backgroundColor: "var(--surface)",
        color: "var(--ink)",
      }}
      {...props}
    />
  ),
  Image,
  Stanza,
  Whisper,
  Signature,
  Big,
  Small,
  Center,
  Right,
  Space,
};

/** The same elements, for previews that render Markdown without MDX. */
export { components as mdxComponents };

interface MdxProps {
  code: string;
}

export function Mdx({ code }: MdxProps): React.JSX.Element {
  const Component = useMDXComponent(code);

  return (
    <div className="mdx">
      {/* eslint-disable-next-line react-hooks/static-components */}
      <Component components={components} />
    </div>
  );
}
