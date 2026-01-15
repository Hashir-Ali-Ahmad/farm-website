'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Send, CheckCircle2, AlertCircle, Loader2, User, Mail, Phone, MessageSquare } from 'lucide-react';
import clsx from 'clsx';

type FormData = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>();

  const message = watch('message', '');
  const messageLength = message.length;
  const maxChars = 1000;

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setIsSuccess(true);
      reset();
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (err) {
      setError('Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-8 sm:p-10 rounded-[32px] shadow-xl border border-gray-100 relative overflow-hidden hover:shadow-2xl transition-shadow duration-500">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-[#2d4a22]/5 rounded-bl-full -z-10" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#8c6b4f]/5 rounded-tr-full -z-10" />
      
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-[#2d4a22]/10 rounded-xl">
          <MessageSquare size={20} className="text-[#2d4a22]" />
        </div>
        <h3 className="text-2xl font-black text-[#1b3115]">Send us a Message</h3>
      </div>
      <p className="text-[#8c6b4f] mb-8">We'd love to hear from you. Fill out the form below.</p>

      {isSuccess ? (
        <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in-up">
          <div className="w-20 h-20 bg-[#2d4a22]/10 text-[#2d4a22] rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h4 className="text-xl font-black text-[#1b3115] mb-2">Message Sent!</h4>
          <p className="text-[#8c6b4f]">Thank you for contacting us. We'll get back to you shortly.</p>
          <button 
            onClick={() => setIsSuccess(false)}
            className="mt-6 text-[#2d4a22] font-bold hover:underline"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium animate-fade-in border border-red-100">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-[#8c6b4f] ml-1 flex items-center gap-1.5">
              <User size={12} /> Name
            </label>
            <input
              id="name"
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })}
              className={clsx(
                "w-full bg-[#fdfcf8] border-2 p-4 rounded-2xl outline-none transition-all font-bold text-[#1b3115]",
                errors.name ? "border-red-200 bg-red-50 focus:border-red-400" : "border-gray-100 focus:bg-white focus:border-[#2d4a22]/20"
              )}
              placeholder="Your Name"
            />
            {errors.name && <p className="text-red-500 text-xs font-bold ml-1">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-[#8c6b4f] ml-1 flex items-center gap-1.5">
              <Mail size={12} /> Email
            </label>
            <input
              id="email"
              type="email"
              {...register('email', { 
                required: 'Email is required', 
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' } 
              })}
              className={clsx(
                "w-full bg-[#fdfcf8] border-2 p-4 rounded-2xl outline-none transition-all font-bold text-[#1b3115]",
                errors.email ? "border-red-200 bg-red-50 focus:border-red-400" : "border-gray-100 focus:bg-white focus:border-[#2d4a22]/20"
              )}
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-500 text-xs font-bold ml-1">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-[#8c6b4f] ml-1 flex items-center gap-1.5">
              <Phone size={12} /> Contact Number
            </label>
            <input
              id="phone"
              type="tel"
              {...register('phone', { 
                required: 'Contact number is required',
                minLength: { value: 10, message: 'Phone number must be at least 10 digits' }
              })}
              className={clsx(
                "w-full bg-[#fdfcf8] border-2 p-4 rounded-2xl outline-none transition-all font-bold text-[#1b3115]",
                errors.phone ? "border-red-200 bg-red-50 focus:border-red-400" : "border-gray-100 focus:bg-white focus:border-[#2d4a22]/20"
              )}
              placeholder="+92 300 1234567"
            />
            {errors.phone && <p className="text-red-500 text-xs font-bold ml-1">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label htmlFor="message" className="text-[10px] font-black uppercase tracking-widest text-[#8c6b4f] flex items-center gap-1.5">
                <MessageSquare size={12} /> Message
              </label>
              <span className={clsx("text-[10px] font-bold", messageLength > maxChars ? "text-red-500" : "text-[#8c6b4f]/50")}>
                {messageLength}/{maxChars}
              </span>
            </div>
            <textarea
              id="message"
              rows={4}
              maxLength={maxChars}
              {...register('message', { 
                required: 'Message is required', 
                minLength: { value: 10, message: 'Message must be at least 10 characters' },
                maxLength: { value: maxChars, message: `Message cannot exceed ${maxChars} characters` }
              })}
              className={clsx(
                "w-full bg-[#fdfcf8] border-2 p-4 rounded-2xl outline-none transition-all font-bold text-[#1b3115] resize-none",
                errors.message ? "border-red-200 bg-red-50 focus:border-red-400" : "border-gray-100 focus:bg-white focus:border-[#2d4a22]/20"
              )}
              placeholder="How can we help you?"
            />
            {errors.message && <p className="text-red-500 text-xs font-bold ml-1">{errors.message.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#2d4a22] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-wider hover:bg-[#1b3115] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-[#2d4a22]/20 hover:shadow-[#2d4a22]/40 hover:-translate-y-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Message
                <Send size={18} />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}