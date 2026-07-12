const PLACEHOLDER_ROWS = [0, 1, 2, 3];

export function Skeleton() {
  return (
    <ul className="animate-pulse space-y-4 p-4 motion-reduce:animate-none" aria-hidden="true">
      {PLACEHOLDER_ROWS.map((row) => (
        <li key={row} className={`flex ${row % 2 ? 'justify-end' : 'justify-start'}`}>
          <div className="h-16 w-48 rounded-lg bg-black/10 sm:w-56" />
        </li>
      ))}
    </ul>
  );
}
