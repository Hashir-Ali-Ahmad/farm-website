import ContactForm from '@/components/contact/ContactForm';
import { Mail, MapPin, Phone, Clock, Leaf, Sparkles, Star } from 'lucide-react';

export const metadata = {
  title: 'Contact Us - FarmWhole',
  description: 'Get in touch with FarmWhole for inquiries about our fresh farm products.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#fdfcf8]">
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d4a22] via-[#1b3115] to-[#2d4a22]" />
        <div className="absolute inset-0 opacity-20 gradient-mesh" />
        
        {/* Floating Elements */}
        <div className="absolute top-1/3 left-[8%] animate-float opacity-10">
          <Mail size={60} className="text-white" />
        </div>
        <div className="absolute bottom-1/3 right-[10%] animate-float-delayed opacity-10">
          <Sparkles size={50} className="text-white" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold uppercase tracking-widest mb-6 border border-white/10">
              <Leaf size={14} />
              We'd Love To Hear From You
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-6">
              Get in
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a68466] via-[#e8e6d9] to-[#a68466] animate-gradient"> Touch</span>
            </h1>
            <p className="text-lg text-white/70 font-medium max-w-2xl mx-auto leading-relaxed">
              Have questions about our products or wholesale opportunities? Our team is here to help you with anything you need.
            </p>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute -bottom-px left-0 right-0">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Contact Info */}
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-8 hover:shadow-xl transition-shadow duration-500">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#2d4a22]/10 rounded-xl">
                    <Star size={20} className="text-[#2d4a22]" />
                  </div>
                  <h3 className="text-2xl font-black text-[#1b3115]">Contact Information</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4 group">
                    <div className="p-3 bg-[#2d4a22]/10 text-[#2d4a22] rounded-2xl shrink-0 group-hover:bg-[#2d4a22] group-hover:text-white transition-colors duration-300">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1b3115] mb-1">Our Location</h4>
                      <p className="text-[#8c6b4f] leading-relaxed">
                        123 Farm Road, Green Valley<br />
                        Lahore, Pakistan
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 group">
                    <div className="p-3 bg-[#2d4a22]/10 text-[#2d4a22] rounded-2xl shrink-0 group-hover:bg-[#2d4a22] group-hover:text-white transition-colors duration-300">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1b3115] mb-1">Phone Number</h4>
                      <p className="text-[#8c6b4f] mb-1">+92 300 1234567</p>
                      <p className="text-sm text-[#8c6b4f]/60">Mon-Fri from 8am to 6pm</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 group">
                    <div className="p-3 bg-[#2d4a22]/10 text-[#2d4a22] rounded-2xl shrink-0 group-hover:bg-[#2d4a22] group-hover:text-white transition-colors duration-300">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1b3115] mb-1">Email Address</h4>
                      <p className="text-[#8c6b4f]">info@farmwhole.com</p>
                      <p className="text-sm text-[#8c6b4f]/60">We reply within 24 hours</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#2d4a22] to-[#1b3115] p-8 rounded-[32px] text-white relative overflow-hidden shadow-xl shadow-[#2d4a22]/20">
                 {/* Decorative elements */}
                 <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                 <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
                 
                 <div className="relative z-10 flex items-start gap-4">
                   <div className="p-3 bg-white/20 rounded-2xl shrink-0">
                     <Clock size={24} />
                   </div>
                   <div>
                     <h4 className="font-bold text-lg mb-2">Operating Hours</h4>
                     <p className="text-white/70 leading-relaxed">
                       Our farm is open for visits and pickups during weekdays.
                     </p>
                     <div className="mt-4 space-y-2 text-sm font-medium text-white/90">
                       <p className="flex justify-between w-full max-w-[220px] bg-white/10 px-4 py-2 rounded-xl">
                         <span>Monday - Friday</span> 
                         <span className="font-bold">08:00 - 18:00</span>
                       </p>
                       <p className="flex justify-between w-full max-w-[220px] bg-white/10 px-4 py-2 rounded-xl">
                         <span>Saturday</span> 
                         <span className="font-bold">09:00 - 17:00</span>
                       </p>
                       <p className="flex justify-between w-full max-w-[220px] bg-white/5 px-4 py-2 rounded-xl text-white/50">
                         <span>Sunday</span> 
                         <span className="font-bold">Closed</span>
                       </p>
                     </div>
                   </div>
                 </div>
              </div>
            </div>

            {/* Contact Form */}
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
