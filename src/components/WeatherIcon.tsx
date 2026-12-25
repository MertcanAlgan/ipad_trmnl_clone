import type { WeatherIcon as Icon } from "@/lib/weather";

const CLOUD = "M9 26h16a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0-1 10z";
const CLOUD_HIGH = "M9 21h16a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0-1 10z";

const shapes: Record<Icon, React.ReactNode> = {
  sun: (
    <>
      <circle cx="17" cy="17" r="6" />
      <path d="M17 3v4M17 27v4M3 17h4M27 17h4M7 7l3 3M24 24l3 3M27 7l-3 3M10 24l-3 3" />
    </>
  ),
  part: (
    <>
      <circle cx="13" cy="12" r="5" />
      <path d="M13 2v2M4 12H2M6 5l1.5 1.5M20 5l-1.5 1.5" />
      <path d="M11 28h14a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0-1 8z" fill="var(--bg)" />
    </>
  ),
  cloud: <path d={CLOUD} />,
  fog: (
    <>
      <path d={CLOUD_HIGH} />
      <path d="M7 26h20M10 30h14" />
    </>
  ),
  rain: (
    <>
      <path d={CLOUD_HIGH} />
      <path d="M12 25l-2 5M18 25l-2 5M24 25l-2 5" />
    </>
  ),
  snow: (
    <>
      <path d="M9 20h16a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0-1 10z" />
      <path d="M12 25v5M9.5 27.5h5M22 25v5M19.5 27.5h5M17 27v4" />
    </>
  ),
  storm: (
    <>
      <path d={CLOUD_HIGH} />
      <path d="M18 23l-4 5h5l-3 5" />
    </>
  ),
};

export function WeatherIcon({ icon }: { icon: Icon }) {
  return (
    <svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shapes[icon]}
    </svg>
  );
}
