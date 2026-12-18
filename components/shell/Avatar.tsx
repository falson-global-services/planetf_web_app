const initials = (name?: string) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "P";

export const Avatar = ({ name, size = 44 }: { name?: string; size?: number }) => (
  <span aria-hidden="true" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full border border-pf-line bg-white text-sm font-semibold normal-case">
    {initials(name)}
  </span>
);
