import Link from "next/link";

/**
 * A quiet line above every page (scrolls away; not sticky) pointing to free
 * crisis support.
 */
export function SupportBanner(): React.JSX.Element {
  return (
    <aside
      aria-label="Mental health support"
      className="border-b px-5 py-2.5 text-center text-[13px] leading-snug sm:px-10"
      style={{
        fontFamily: "var(--font-ui)",
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
        color: "var(--ink-soft)",
      }}
    >
      Your mental health matters. In crisis? Call or text{" "}
      <a href="tel:988" className="font-medium underline underline-offset-2" style={{ color: "var(--ink)" }}>
        988
      </a>{" "}
      for free support, 24/7. In an emergency, call{" "}
      <a href="tel:911" className="font-medium underline underline-offset-2" style={{ color: "var(--ink)" }}>
        911
      </a>
      .{" "}
      <Link href="/support" className="inline-block underline underline-offset-2" style={{ color: "var(--ink)" }}>
        Free support resources
      </Link>
      <span aria-hidden="true"> · </span>
      <Link href="/support#espanol" lang="es" className="inline-block underline underline-offset-2" style={{ color: "var(--ink)" }}>
        Español
      </Link>
      <span aria-hidden="true"> · </span>
      <Link href="/support#tieng-viet" lang="vi" className="inline-block underline underline-offset-2" style={{ color: "var(--ink)" }}>
        Tiếng Việt
      </Link>
    </aside>
  );
}
