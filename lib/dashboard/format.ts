export function getGreetingName(email: string | null | undefined) {
  if (!email) return "equipo";
  const local = email.split("@")[0] ?? "";
  const segment = local.split(/[._-]/)[0] ?? local;
  if (!segment) return "equipo";
  return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
}

export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Buen día";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function formatDashboardDate(date = new Date()) {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);

  if (mins < 1) return "Hace un momento";
  if (mins < 60) return `Hace ${mins} min`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;

  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

export function formatDayShort(dayIso: string) {
  const [y, m, d] = dayIso.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "short",
    day: "numeric",
  }).format(new Date(y, m - 1, d));
}

export function formatChangePercent(value: number | null) {
  if (value === null) return null;
  const rounded = Math.round(value);
  if (rounded > 0) return `+${rounded}% vs ayer`;
  if (rounded < 0) return `${rounded}% vs ayer`;
  return "Igual que ayer";
}
