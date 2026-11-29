export function BookName({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <>
      <div className="font-medium">{title}</div>
      {subtitle && <div className="sub mt-1">{subtitle}</div>}
    </>
  );
}
