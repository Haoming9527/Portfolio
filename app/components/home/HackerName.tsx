export function HackerName({ name }: { name: string }) {
  return (
    <h1 aria-label={name} data-cli-name="">
      {name.split(" ").map(word => (
        <span key={word} aria-hidden><span>{word}</span></span>
      ))}
    </h1>
  );
}
