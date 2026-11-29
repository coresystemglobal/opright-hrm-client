// Re-mounted on every navigation, so each page gets the enter transition.
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
