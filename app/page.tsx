import Image from "next/image";
import Link from "next/link";

const sampleStamps = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-[4/5]",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-[3/4]",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1526779259212-939e64788e3c?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-square",
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-[5/4]",
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-[4/5]",
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?auto=format&fit=crop&w=900&q=80",
    ratioClass: "aspect-[3/4]",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-12 text-zinc-900 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-8 shadow-[0_20px_54px_rgba(15,23,42,0.06)] sm:p-12">
        <div className="absolute -right-20 -top-28 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(138,111,82,0.14)_0%,transparent_65%)]" />
        <div className="relative z-10 max-w-2xl space-y-5">
          <p className="inline-flex rounded-full border border-(--accent)/30 bg-(--accent)/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-(--accent)">
            Stamp Lover
          </p>
          <h1 className="font-mono text-4xl leading-tight text-zinc-900 sm:text-5xl">
            Turn photos into collectible postage-style stamps.
          </h1>
          <p className="max-w-xl text-sm text-zinc-600 sm:text-base">
            Upload, crop, perforate, and publish your designs in a community library where
            people can like and explore creations.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/register"
              className="rounded-md bg-(--accent) px-5 py-2.5 text-sm font-bold uppercase tracking-[0.12em] text-zinc-900 hover:brightness-110"
            >
              Get Started
            </Link>
            <Link
              href="/library"
              className="rounded-md border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
            >
              Browse Library
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-mono text-2xl text-zinc-900">Preview Gallery</h2>
          <p className="text-xs uppercase tracking-[0.13em] text-zinc-500">Sample stamps</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {sampleStamps.map((stamp) => (
            <article
              key={stamp.id}
              className="group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_10px_22px_rgba(15,23,42,0.05)] transition-transform duration-200 ease-in-out hover:scale-[1.02]"
            >
              <div className={`relative ${stamp.ratioClass}`}>
                <Image
                  src={stamp.src}
                  alt="Sample stamp"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 33vw, 16vw"
                  priority={stamp.id < 3}
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
