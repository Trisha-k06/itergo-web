import Image from "next/image";

type Card = {
  title: string;
  subtitle: string;
  image: string;
};

export default function HorizontalSection({
  id,
  title,
  cards,
}: {
  id: string;
  title: string;
  cards: Card[];
}) {
  return (
    <section id={id} className="max-w-6xl mx-auto px-4 mt-12">
      <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="text-sm text-zinc-600 hover:text-zinc-900">
            View all
          </button>
        </div>

        <div className="mt-5 flex gap-4 overflow-x-auto pb-2">
          {cards.map((c) => (
            <div
              key={c.title}
              className="min-w-[220px] max-w-[220px] rounded-2xl border border-zinc-200 overflow-hidden bg-white"
            >
              <div className="relative h-32 w-full">
                <Image
                  src={c.image}
                  alt={c.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-medium">{c.title}</p>
                <p className="mt-1 text-xs text-zinc-500">{c.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
