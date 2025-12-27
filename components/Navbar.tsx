export default function Navbar() {
    return (
      <header className="w-full">
        <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-3 items-center">
          
          {/* LEFT: Brand */}
          <div className="justify-self-start">
            <p className="text-3xl font-semibold tracking-tight text-[#7A4A2A]">
              Itergo
            </p>
            <p className="text-sm text-zinc-600 -mt-1">
              End-to-end trip planner (A–Z)
            </p>
          </div>
  
          {/* CENTER: Nav links */}
          <nav className="justify-self-center hidden md:flex gap-8 text-sm text-zinc-600">
            <a href="#planner" className="hover:text-zinc-900">
              Planner
            </a>
            <a href="#places" className="hover:text-zinc-900">
              Places
            </a>
            <a href="/about" className="hover:text-zinc-900">
              About
            </a>
          </nav>
  
          {/* RIGHT: CTA */}
          <div className="justify-self-end">
            <a
              href="/planner"
              className="px-5 py-2.5 rounded-2xl bg-black text-white text-sm font-medium hover:opacity-95 transition inline-block"
            >
              Plan my trip
            </a>
          </div>
  
        </div>
      </header>
    );
  }
  