export type Item = { name: string; specs: string; value: string; notes: string };

export function InventoryTable({ items }: { items: Item[] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>DEVICE / COMPONENT</th><th>SPECIFICATIONS</th><th>APPROX. VALUE</th><th>ACQUISITION / USE</th></tr></thead>
        <tbody>{items.map((item) => <tr key={item.name}><td>{item.name}</td><td>{item.specs}</td><td>{item.value}</td><td>{item.notes}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
