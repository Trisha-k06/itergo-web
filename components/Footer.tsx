export default function Footer() {
    return (
      <footer id="footer" className="mt-16 bg-[#EFE7E2]">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-sm">
            <div>
              <p className="font-semibold">Itergo</p>
              <p className="mt-2 text-zinc-600">
                End-to-end trip planning — flights, stays, food & attractions.
              </p>
            </div>
  
            <div>
              <p className="font-semibold">Quick Links</p>
              <ul className="mt-3 space-y-2 text-zinc-600">
                <li><a href="#planner">Planner</a></li>
                <li><a href="#places">Places</a></li>
                <li><a href="#footer">Contact</a></li>
              </ul>
            </div>
  
            <div>
              <p className="font-semibold">Product</p>
              <ul className="mt-3 space-y-2 text-zinc-600">
                <li>Itinerary Generator</li>
                <li>Budget Optimizer</li>
                <li>Saved Trips</li>
              </ul>
            </div>
  
            <div>
              <p className="font-semibold">Legal</p>
              <ul className="mt-3 space-y-2 text-zinc-600">
                <li>Privacy Policy</li>
                <li>Terms</li>
              </ul>
            </div>
          </div>
  
          <div className="mt-10 border-t border-zinc-300/60 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-zinc-600">
            <p>© {new Date().getFullYear()} Itergo. All rights reserved.</p>
            <p>Built for the Singapore itinerary project.</p>
          </div>
        </div>
      </footer>
    );
  }
  