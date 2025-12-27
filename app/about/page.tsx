import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#CDCDCD]">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-semibold text-zinc-900 mb-4">
            About Itergo
          </h1>
          <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
            Your intelligent travel companion for end-to-end trip planning
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* What is Itergo */}
          <section className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-zinc-900 mb-4">
              What is Itergo?
            </h2>
            <p className="text-zinc-600 leading-relaxed mb-4">
              Itergo is an AI-powered travel itinerary planner that creates complete,
              personalized trip plans from start to finish. Instead of spending hours
              researching flights, hotels, restaurants, and attractions, Itergo does it
              all for you in minutes.
            </p>
            <p className="text-zinc-600 leading-relaxed">
              Our platform uses advanced algorithms and machine learning to understand
              your preferences, budget, and travel style, then generates a comprehensive
              day-by-day itinerary that maximizes your time and enjoyment.
            </p>
          </section>

          {/* Key Features */}
          <section className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-zinc-900 mb-6">
              Key Features
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">🤖</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    AI-Powered Selection
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Our AI analyzes your preferences and selects the best options from
                    verified databases, ensuring quality and relevance.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">🗺️</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Smart Clustering
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Attractions are automatically grouped by proximity, minimizing travel
                    time and maximizing your experience.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">💰</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Budget Optimization
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Get recommendations that fit your budget while maintaining quality
                    and experience.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">📅</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Complete Day Planning
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Every day is fully planned with activities, meals, and travel times
                    calculated for optimal flow.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">🎯</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Personalized Recommendations
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Based on your interests, dietary preferences, and travel pace, we
                    suggest attractions and restaurants tailored to you.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 text-3xl">🔍</div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Data-Driven
                  </h3>
                  <p className="text-sm text-zinc-600">
                    All recommendations come from verified databases, not generic lists.
                    We work with real location data and user preferences.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-zinc-900 mb-6">
              How It Works
            </h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#7A4A2A] text-white flex items-center justify-center font-semibold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Set Your Preferences
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Tell us your travel dates, budget, dietary preferences, interests,
                    and travel style. The more details you provide, the better your
                    itinerary.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#7A4A2A] text-white flex items-center justify-center font-semibold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    AI Generates Options
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Our AI analyzes thousands of options from verified databases and
                    presents you with curated selections for hotels, restaurants, and
                    attractions.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#7A4A2A] text-white flex items-center justify-center font-semibold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Select What You Like
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Review and select the options that appeal to you. Our system learns
                    from your choices to refine recommendations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#7A4A2A] text-white flex items-center justify-center font-semibold">
                  4
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 mb-2">
                    Get Your Complete Itinerary
                  </h3>
                  <p className="text-sm text-zinc-600">
                    We generate a detailed day-by-day itinerary with optimized timing,
                    travel routes, and meal suggestions. Everything is planned for you.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Technology */}
          <section className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-zinc-900 mb-4">
              Built with Advanced Technology
            </h2>
            <p className="text-zinc-600 leading-relaxed mb-4">
              Itergo combines multiple AI techniques to deliver intelligent travel
              planning:
            </p>
            <ul className="list-disc list-inside space-y-2 text-zinc-600">
              <li>
                <strong>Distance-based clustering:</strong> Groups nearby attractions
                using Haversine formula for optimal route planning
              </li>
              <li>
                <strong>Semantic similarity matching:</strong> Finds related attractions
                based on tags, interests, and proximity
              </li>
              <li>
                <strong>Time optimization:</strong> Calculates travel times and
                optimizes activity order to minimize transit
              </li>
              <li>
                <strong>Programmable prompt engineering:</strong> Structured data
                processing before AI generation for better results
              </li>
              <li>
                <strong>Post-processing algorithms:</strong> Validates and enhances AI
                output for completeness and accuracy
              </li>
            </ul>
          </section>

          {/* CTA */}
          <section className="rounded-3xl bg-gradient-to-r from-[#7A4A2A] to-[#8B5A3C] p-8 text-center">
            <h2 className="text-2xl font-semibold text-white mb-4">
              Ready to Plan Your Trip?
            </h2>
            <p className="text-white/90 mb-6">
              Start planning your perfect itinerary in minutes.
            </p>
            <a
              href="/planner"
              className="inline-block px-8 py-3 rounded-2xl bg-white text-[#7A4A2A] text-sm font-semibold hover:opacity-95 transition"
            >
              Start Planning →
            </a>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}

