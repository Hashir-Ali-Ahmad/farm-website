import ContactForm from '@/components/contact/ContactForm';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';

export const metadata = {
  title: 'Contact Us - FarmWhole',
  description: 'Get in touch with FarmWhole for inquiries about our fresh farm products.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen pt-24 pb-12 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
            Get in <span className="text-primary">Touch</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Have questions about our products or wholesale opportunities? We're here to help you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-8">
              <h3 className="text-2xl font-bold text-gray-900">Contact Information</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-2xl shrink-0">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Our Location</h4>
                    <p className="text-gray-500 leading-relaxed">
                      123 Farm Road, Green Valley<br />
                      Lahore, Pakistan
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-2xl shrink-0">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Phone Number</h4>
                    <p className="text-gray-500 mb-1">+92 300 1234567</p>
                    <p className="text-sm text-gray-400">Mon-Fri from 8am to 6pm</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-2xl shrink-0">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Email Address</h4>
                    <p className="text-gray-500">info@farmwhole.com</p>
                    <p className="text-sm text-gray-400">We reply within 24 hours</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-primary p-8 rounded-[32px] text-white relative overflow-hidden">
               {/* Decorative circles */}
               <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
               <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
               
               <div className="relative z-10 flex items-start gap-4">
                  <div className="p-3 bg-white/20 rounded-2xl shrink-0">
                    <Clock size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Operating Hours</h4>
                    <p className="text-white/80 leading-relaxed">
                      Our farm is open for visits and pickups during weekdays.
                    </p>
                    <div className="mt-4 space-y-1 text-sm font-medium text-white/90">
                      <p className="flex justify-between w-full max-w-[200px]"><span>Monday - Friday:</span> <span>08:00 - 18:00</span></p>
                      <p className="flex justify-between w-full max-w-[200px]"><span>Saturday:</span> <span>09:00 - 17:00</span></p>
                      <p className="flex justify-between w-full max-w-[200px]"><span>Sunday:</span> <span>Closed</span></p>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          {/* Contact Form */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
