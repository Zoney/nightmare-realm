import "./_hall/hall.css";
import { Oyne } from "./_hall/tegninger";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-6 text-center text-[#d9cdf2]">
      <div className="w-64">
        <Oyne />
      </div>
      <h1 className="font-skummel text-6xl text-[#ff2f45]">Her var det mørkt</h1>
      <p className="max-w-[32ch] text-xl font-bold">Denne siden finnes ikke. Eller så gjemmer den seg.</p>
      <a className="rounded-full bg-[#fff3d6] px-6 py-2 text-lg font-extrabold text-[#2b1212]" href="/">
        Tilbake til spillehallen
      </a>
    </main>
  );
}
