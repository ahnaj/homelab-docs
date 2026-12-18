export function Pathway({ title, steps }: { title: string; steps: string[] }) {
  return <figure className="pathway">
    <figcaption>{title}</figcaption>
    <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
  </figure>;
}
