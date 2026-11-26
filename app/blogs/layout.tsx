export default function BlogsLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <div className="relative min-h-screen">{children}</div>;
}
