export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-12 sm:mb-16">
      <h1 className="text-[clamp(2.5rem,6vw,6rem)] font-[470] leading-[1.05] tracking-[-0.06em]">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
        {description}
      </p>
    </header>
  );
}
