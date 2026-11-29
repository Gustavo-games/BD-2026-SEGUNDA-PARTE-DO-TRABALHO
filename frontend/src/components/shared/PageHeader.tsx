export function PageHeader({
  title,
  description,
  breadcrumb,
}: {
  title: string;
  description: string;
  breadcrumb: string;
}) {
  return (
    <div className="mb-5">
      <div className="flex justify-between gap-4 sub uppercase tracking-wide text-[10px]">
        <span>{breadcrumb}</span>
        <span className="normal-case hidden sm:block">
          Sábado, 28 de novembro de 2026
        </span>
      </div>
      <h1 className="text-[28px] font-semibold tracking-tight mt-2">{title}</h1>
      <p className="text-muted mt-1">{description}</p>
    </div>
  );
}
