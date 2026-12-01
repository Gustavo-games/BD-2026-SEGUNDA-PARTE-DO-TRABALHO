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
      <div className="flex justify-end sub tracking-wide text-[10px]">
        <span className="normal-case hidden sm:block">{currentDate}</span>
      </div>
      <h1 className="text-[28px] font-semibold tracking-tight mt-2">{title}</h1>
      <p className="text-muted mt-1">{description}</p>
    </div>
  );
}
