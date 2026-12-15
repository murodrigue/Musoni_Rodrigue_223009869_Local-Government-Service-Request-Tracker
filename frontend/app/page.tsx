import Link from "next/link";

const services = [
  { icon: "💧", name: "Water Supply", description: "Inspect water supply interruptions, identify leaking pipes and damaged connections, and coordinate repairs to restore reliable access to clean water.", accent: "border-t-[#00A1DE]", iconBg: "bg-[#00A1DE]/15" },
  { icon: "💡", name: "Street Lighting", description: "Inspect faulty streetlights, identify damaged bulbs, wiring or electrical components, and arrange repairs to improve safety and visibility at night.", accent: "border-t-[#FAD201]", iconBg: "bg-[#FAD201]/25" },
  { icon: "🛣️", name: "Road Maintenance", description: "Assess potholes, cracked road surfaces and damaged sections, then plan maintenance, resurfacing or repairs to make roads safer and easier to use.", accent: "border-t-[#20603D]", iconBg: "bg-[#20603D]/15" },
  { icon: "🗑️", name: "Waste Collection", description: "Check missed waste collection, overflowing public bins and illegal dumping, then coordinate clean-up and more reliable waste collection.", accent: "border-t-[#00A1DE]", iconBg: "bg-[#00A1DE]/15" },
  { icon: "🌧️", name: "Drainage", description: "Inspect blocked drains and channels, arrange removal of accumulated waste and sediment, and address drainage problems that contribute to flooding.", accent: "border-t-[#FAD201]", iconBg: "bg-[#FAD201]/25" },
  { icon: "🏛️", name: "Other Services", description: "Review other community concerns, identify the responsible local government department, and coordinate the appropriate response or referral.", accent: "border-t-[#20603D]", iconBg: "bg-[#20603D]/15" },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F1F8FC] text-[#173042]">
      <div className="flex h-2">
        <div className="w-1/3 bg-[#20603D]" />
        <div className="w-1/3 bg-[#FAD201]" />
        <div className="w-1/3 bg-[#00A1DE]" />
      </div>

      <div className="bg-[#20603D] px-5 py-2.5 text-center text-xs font-semibold tracking-wide text-white sm:text-sm">
        🇷🇼 LOCAL GOVERNMENT SERVICE TRACKER | SERVING COMMUNITIES ACROSS RWANDA
      </div>

      <header className="sticky top-0 z-30 border-b-4 border-[#FAD201] bg-[#00A1DE] shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#FAD201] bg-[#20603D] text-2xl text-white shadow-md">
              🏛️
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white sm:text-lg">LOCAL SERVICE</h1>
              <p className="text-xs font-extrabold tracking-[0.22em] text-[#FAD201]">TRACKER</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold text-white md:flex">
            <Link href="/" className="rounded-lg bg-white/15 px-3 py-2 text-[#FAD201]">Home</Link>
            <a href="#services" className="transition hover:text-[#FAD201]">Services</a>
            <a href="#how-it-works" className="transition hover:text-[#FAD201]">How it works</a>
            <a href="#about" className="transition hover:text-[#FAD201]">About us</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="hidden rounded-lg border border-white/70 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#006F9D] sm:block">
              Log in
            </Link>
            <Link href="/register" className="rounded-lg bg-[#FAD201] px-4 py-2.5 text-sm font-black text-[#173042] shadow-md transition hover:-translate-y-0.5 hover:bg-white">
              Get started →
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#00A1DE] bg-[url('/community-smartphone.png')] bg-cover bg-center">
        <div className="absolute inset-0 bg-gradient-to-r from-[#06283D]/90 via-[#06283D]/75 to-[#06283D]/55" />
        <div className="absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-[#FAD201]/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-2 w-full bg-gradient-to-r from-[#20603D] via-[#FAD201] to-[#20603D]" />

        <div className="relative mx-auto mx-auto max-w-7xl px-5 py-16 md:py-24 lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#20603D] px-4 py-2 text-xs font-bold text-white shadow-lg">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FAD201]" />
              A better connection with local government
            </div>

            <h2 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your community.
              <br />
              Your voice.
              <br />
              <span className="text-[#FAD201]">Our responsibility.</span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/95 sm:text-lg">
              Report local service problems, follow the progress of your
              requests and stay informed. Together, we can build better
              communities through transparent public service.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/register" className="rounded-xl border-2 border-[#FAD201] bg-[#FAD201] px-7 py-4 text-sm font-black text-[#173042] shadow-xl transition hover:-translate-y-1 hover:bg-white hover:border-white">
                Submit a request →
              </Link>
              <Link href="/track" className="rounded-xl border-2 border-white bg-white/10 px-7 py-4 text-sm font-bold text-white transition hover:bg-white hover:text-[#006F9D]">
                Track a request
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-semibold text-white">
              <span><span className="mr-2 font-black text-[#FAD201]">✓</span>Easy reporting</span>
              <span><span className="mr-2 font-black text-[#FAD201]">✓</span>Transparent updates</span>
              <span><span className="mr-2 font-black text-[#FAD201]">✓</span>Citizen focused</span>
            </div>
          </div>

          
        </div>
      </section>

      <section id="services" className="bg-[#F1F8FC] px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <div className="mx-auto mb-4 h-1.5 w-24 rounded-full bg-gradient-to-r from-[#20603D] via-[#FAD201] to-[#00A1DE]" />
            <p className="text-xs font-black tracking-[0.2em] text-[#20603D]">OUR SERVICES</p>
            <h2 className="mt-3 text-3xl font-black text-[#173042] sm:text-4xl">What would you like to report?</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
              Choose a service category to report an issue and help us improve the services in your area.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div key={service.name} className={`rounded-2xl border border-slate-200 border-t-[6px] ${service.accent} bg-[#D1D5DB] p-7 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl`}>
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-4xl ${service.iconBg}`}>
                  {service.icon}
                </div>
                <h3 className="mt-6 text-xl font-black text-[#173042]">{service.name}</h3>
                <p className="mt-3 min-h-24 text-sm leading-7 text-slate-600">{service.description}</p>
                <div className="mt-5 h-1 w-14 rounded-full bg-gradient-to-r from-[#20603D] via-[#FAD201] to-[#00A1DE]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative overflow-hidden bg-[#20603D] py-20">
        <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-[#FAD201]/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-black tracking-[0.2em] text-[#FAD201]">SIMPLE PROCESS</p>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">How it works</h2>
            <p className="mt-4 text-white/85">Three simple steps to make your voice heard.</p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {[
              { number: "01", icon: "📋", title: "Submit your request", text: "Choose a service, describe the issue and provide your location." },
              { number: "02", icon: "⚙️", title: "We review and act", text: "Government service staff review your request and work on a solution." },
              { number: "03", icon: "📩", title: "Follow the progress", text: "Use your reference number to check updates on your request." },
            ].map((step) => (
              <div key={step.number} className="rounded-2xl border border-white/20 bg-white/10 p-7 text-center shadow-lg backdrop-blur-sm">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-[#FAD201] bg-white text-4xl shadow-md">
                  {step.icon}
                  <span className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#00A1DE] text-xs font-black text-white">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-7 text-lg font-black text-white">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-white/85">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="bg-[#FAD201] px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border-4 border-white bg-[#00A1DE] px-8 py-12 text-center shadow-xl sm:px-14 sm:py-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#FAD201] bg-[#20603D] text-3xl">🇷🇼</div>
          <h2 className="mt-6 text-3xl font-black text-white sm:text-4xl">Better services start with you.</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/95">
            This platform connects citizens with local government service teams, making it easier to report concerns, monitor progress and strengthen accountability in our communities.
          </p>
          <Link href="/register" className="mt-8 inline-flex rounded-xl border-2 border-[#FAD201] bg-[#FAD201] px-7 py-4 text-sm font-black text-[#173042] shadow-lg transition hover:-translate-y-1 hover:border-white hover:bg-white">
            Join the platform →
          </Link>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[url('/login.jpg')] bg-cover bg-center px-5 py-20 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-r from-[#06283D]/95 via-[#06283D]/85 to-[#06283D]/70" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="text-sm font-black tracking-[0.2em] text-[#FAD201]">CITIZEN SERVICES</p>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">How can we help?</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/90">
              Access our services easily and stay connected with your local government.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/register" className="group rounded-2xl border-t-4 border-[#00A1DE] bg-white p-6 shadow-xl transition hover:-translate-y-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#00A1DE]/15 text-3xl">📝</div>
              <h3 className="mt-5 font-black text-[#173042]">Submit a service request</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Tell us about a problem in your community.</p>
              <p className="mt-5 font-black text-[#00A1DE]">Get started →</p>
            </Link>

            <Link href="/track" className="group rounded-2xl border-t-4 border-[#20603D] bg-white p-6 shadow-xl transition hover:-translate-y-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#20603D]/15 text-3xl">🔎</div>
              <h3 className="mt-5 font-black text-[#173042]">Track your request</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Check the status using your reference number.</p>
              <p className="mt-5 font-black text-[#20603D]">Track now →</p>
            </Link>

            <Link href="/login" className="group rounded-2xl border-t-4 border-[#FAD201] bg-white p-6 shadow-xl transition hover:-translate-y-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FAD201]/25 text-3xl">👤</div>
              <h3 className="mt-5 font-black text-[#173042]">My account</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">View your requests and updates.</p>
              <p className="mt-5 font-black text-[#20603D]">Log in →</p>
            </Link>

            <Link href="/administrator/login" className="group rounded-2xl border-t-4 border-[#20603D] bg-white p-6 shadow-xl transition hover:-translate-y-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#20603D]/15 text-3xl">🛡️</div>
              <h3 className="mt-5 font-black text-[#173042]">Administrator Portal</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Manage users and monitor government services.</p>
              <p className="mt-5 font-black text-[#20603D]">Access portal →</p>
            </Link>
          </div>

          <div className="mt-10 text-center">
            <p className="text-xl font-black text-white">Your voice matters.</p>
            <p className="mt-2 text-sm text-white/90">We are here to help improve your community.</p>
          </div>
        </div>
      </section>
      <footer className="border-t-8 border-[#FAD201] bg-[#00A1DE]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-10 text-sm sm:flex-row sm:items-center lg:px-8">
          <div>
            <p className="font-black text-white">LOCAL GOVERNMENT SERVICE TRACKER</p>
            <p className="mt-1 text-xs text-white/85">Connecting citizens with better local services.</p>
          </div>
          <div className="flex flex-wrap gap-5 font-semibold text-white">
            <Link href="/login" className="hover:text-[#FAD201]">Login</Link>
            <Link href="/register" className="hover:text-[#FAD201]">Register</Link>
            <Link href="/track" className="hover:text-[#FAD201]">Track request</Link>
          </div>
          <p className="text-xs text-white/80">© 2026 Local Government Service Tracker</p>
        </div>
        <div className="h-2 bg-[#20603D]" />
      </footer>
    </main>
  );
}






