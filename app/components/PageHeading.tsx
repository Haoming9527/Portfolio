export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-12 text-center lg:mb-16">
      <h1 className="font-display mb-4 text-4xl text-slate-950 animate-in fade-in slide-in-from-top-4 duration-700 dark:text-white sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      <p className="mx-auto max-w-2xl text-lg leading-relaxed text-gray-600 animate-in fade-in slide-in-from-top-4 duration-700 delay-200 dark:text-gray-400 sm:text-xl">
        {description}
      </p>
    </header>
  );
}
