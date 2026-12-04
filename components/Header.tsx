import { strings } from "@/lib/strings";

export default function Header() {
  return (
    <header className="bg-brand px-4 py-5 text-white">
      <div className="mx-auto max-w-xl">
        <p className="text-2xl font-bold tracking-tight">{strings.appName}</p>
        <p className="text-sm text-white/90">{strings.tagline}</p>
      </div>
    </header>
  );
}
