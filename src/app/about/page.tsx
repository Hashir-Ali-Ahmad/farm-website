import { Leaf, ShieldCheck, Heart, Globe } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-primary-dark text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80')] bg-cover bg-center"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6">Our Farm, Your Family</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Dedicated to providing ethically raised livestock and fresh produce directly from our sustainable pastures to your table.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-primary-dark mb-6">Sustainable Farming for a Better Future</h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Founded in 2010, FarmWhole started with a simple vision: to bridge the gap between rural sustainable farms and urban tables. We believe that everyone deserves access to food that is raised with respect for the animal and the environment.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Our livestock are raised on open pastures, free from unnecessary growth hormones and antibiotics. We follow traditional grazing methods combined with modern health monitoring to ensure the highest quality meat and poultry.
            </p>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500">
            <img 
              src="https://images.unspluto=format&fit=crop&q=80" 
              alt="Farm landscape" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-20 bg-accent/30">
        <div className="max-w-7xl mx-auto px-4 text-center mb-16">
          <h2 className="text-3xl font-bold text-primary-dark">Our Core Values</h2>
        </div>
        <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Leaf, title: "100% Organic", desc: "No harmful chemicals or synthetic pesticides in our processes." },
            { icon: ShieldCheck, title: "Ethically Raised", desc: "Humane treatment and pasture-raised conditions for all animals." },
            { icon: Heart, title: "Community Focused", desc: "Supporting local farmers and giving back to the community." },
            { icon: Globe, title: "Eco-Friendly", desc: "Utilizing sustainable energy and water management systems." }
          ].map((v, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary mb-4">
                <v.icon size={28} />
              </div>
              <h3 className="text-xl font-bold mb-2">{v.title}</h3>
              <p className="text-gray-500 text-sm">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team/Story Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-primary-dark mb-12">Transparency in Every Cut</h2>
        <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-lg italic text-gray-600 mb-6 font-serif">
            "We don't just sell meat; we provide a connection to the land. When you buy from FarmWhole, you're supporting a food system that prioritizes health, taste, and the planet."
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="h-12 w-12 rounded-full bg-secondary"></div>
            <div className="text-left">
              <p className="font-bold text-gray-900">Ahmed Malik</p>
              <p className="text-sm text-gray-500">Founder & Head Shepherd</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
