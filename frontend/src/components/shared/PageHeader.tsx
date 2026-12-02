export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
      <p className="text-muted mt-1">{description}</p>
    </div>
  );
}
