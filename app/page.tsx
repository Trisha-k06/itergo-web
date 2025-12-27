import Navbar from "@/components/Navbar";
import HeroPlanner from "@/components/HeroPlanner";
import HorizontalSection from "@/components/HorizontalSection";
import Footer from "@/components/Footer";

const featured = [
  {
    title: "Marina Bay Sands",
    subtitle: "SkyPark + waterfront views",
    image: "/cards/marina.jpg",
  },
  {
    title: "Gardens by the Bay",
    subtitle: "Cloud Forest + Supertrees",
    image: "/cards/gardens_by_the_bay.jpg",
  },
  {
    title: "Chinatown",
    subtitle: "Food, culture, markets",
    image: "/cards/chinatown.jpg",
  },
  {
    title: "Sentosa",
    subtitle: "Beaches + attractions",
    image: "/cards/sentosa.jpg",
  },
];


const hiddenGems = [
  {
    title: "Haji Lane",
    subtitle: "Street art + cafes",
    image: "/cards/haji.jpg",
  },
  {
    title: "Fort Canning",
    subtitle: "Green trails + history",
    image: "/cards/fort.jpg",
  },
  {
    title: "Joo Chiat",
    subtitle: "Peranakan heritage",
    image: "/cards/joochiat.jpg",
  },
  {
    title: "Seletar",
    subtitle: "Chill brunch spots",
    image: "/cards/seletar.jpg",
  },
  {
    title: "Rail Corridor",
    subtitle: "Scenic walking route",
    image: "/cards/rail.jpg",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#CDCDCD]">
      <Navbar />
      <HeroPlanner />

      <HorizontalSection id="places" title="Places you may visit" cards={featured} />
      <HorizontalSection id="gems" title="Unlock lesser-known gems" cards={hiddenGems} />

      <section id="about" className="max-w-6xl mx-auto px-4 mt-12">
      <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">About Itergo</h2>
      <p className="mt-3 text-zinc-600">
      Itergo is an end-to-end AI itinerary planner that generates flights, hotels,
      food suggestions, and day-wise attraction plans tailored to your budget and preferences.
      </p>
    </div>
</section>


      <Footer />
    </div>
  );
}
