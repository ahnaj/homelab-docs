export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel"><h2><span aria-hidden="true">› </span>{title}</h2>{children}</section>;
}
