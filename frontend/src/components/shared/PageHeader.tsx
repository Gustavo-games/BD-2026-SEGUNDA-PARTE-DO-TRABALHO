export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const currentDate =
    formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  return (
    <div className="mb-5">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
        <span className="sub tracking-wide text-[10px] normal-case hidden sm:block shrink-0 pt-2">
          {currentDate}
        </span>
      </div>
      <p className="text-muted mt-1">{description}</p>
    </div>
  );
}
