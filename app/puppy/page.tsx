import type { Metadata } from "next";
import Link from "next/link";
import { Spill } from "./Spill";
import "./puppy.css";

export const metadata: Metadata = {
  title: "Puppy Jump",
  description: "Én valp. Én knapp. Den hopper. Det holder lenge.",
  openGraph: { title: "Puppy Jump", description: "Én valp. Én knapp. Den hopper. Det holder lenge.", url: "/puppy" },
};

export default function Page() {
  return (
    <main className="puppyside">
      <h1>Jump, Puppy!</h1>
      <Spill />
      <p>Trykk hvor som helst, eller på mellomrom.</p>
      <nav>
        <Link href="/">← Spillehallen</Link>
        <a href="/puppy2">Puppy Jump 2 →</a>
      </nav>
    </main>
  );
}
