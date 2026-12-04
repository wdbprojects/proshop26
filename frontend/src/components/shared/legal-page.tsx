import { LEGAL_UPDATED, LegalSection } from "@/config/legal";

const LegalPage = ({
  title,
  intro,
  sections,
  showDate = true,
}: {
  title: string;
  intro?: string;
  sections: LegalSection[];
  showDate?: boolean;
}) => {
  const hasPlaceholders =
    process.env.NODE_ENV !== "production" &&
    JSON.stringify([intro, sections]).includes("");

  return (
    <article className="mx-auto max-w-3xl space-y-8 p-4 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {showDate && (
          <p className="text-muted-foreground text-sm">
            Últime actuallización: {LEGAL_UPDATED}
          </p>
        )}
        {intro && <p className="text-foreground/80 leading-relaxed">{intro}</p>}
      </header>

      {hasPlaceholders && (
        <p
          role="note"
          className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
        >
          Este borrador aún tiene textos para completar. Reemplácelos antes de
          publicar (este aviso solo aparece en desarrollo).
        </p>
      )}
      {sections.map((section, index) => {
        return (
          <section key={section.title} className="space-y-2">
            <h2 className="text-xl font-semibold">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => {
              return (
                <p
                  key={paragraph}
                  className="text-foreground/80 leading-relaxed"
                >
                  {paragraph}
                </p>
              );
            })}
            {section.items && (
              <ul className="text-foreground/80 list-disc space-y-1 pl-6 leading-relaxed">
                {section.items.map((item) => {
                  return <li key={item}>{item}</li>;
                })}
              </ul>
            )}
          </section>
        );
      })}
    </article>
  );
};

export default LegalPage;
