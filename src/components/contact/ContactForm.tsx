'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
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
      setTimeout(() => setIsSuccess(false), 5000); // Reset success message after 5s
    } catch (err) {
      setError('Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-[32px] shadow-xl border border-gray-100 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
      
      <h3 className="text-2xl font-black text-gray-900 mb-2">Send us a Message</h3>
      <p className="text-gray-500 mb-8">We'd love to hear from you. Fill out the form below.</p>

      {isSuccess ? (
        <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in-up">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h4>
          <p className="text-gray-500">Thank you for contacting us. We'll get back to you shortly.</p>
          <button 
            onClick={() => setIsSuccess(false)}
            className="mt-6 text-primary font-bold hover:underline"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium animate-fade-in">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Name</label>
            <input
              id="name"
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })}
              className={clsx(
                "w-full bg-gray-50 border-2 p-4 rounded-2xl outline-none transition-all font-bold text-gray-700",
                errors.name ? "border-red-200 bg-red-50 focus:border-red-400" : "border-transparent focus:bg-white focus:border-primary/20"
              )}
              placeholder="Your Name"
            />
            {errors.name && <p className="text-red-500 text-xs font-bold ml-1">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email</label>
            <input
              id="email"
              type="email"
              {...register('email', { 
                required: 'Email is required', 
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' } 
              })}
              className={clsx(
                "w-full bg-gray-50 border-2 p-4 rounded-2xl outline-none transition-all font-bold text-gray-700",
                errors.email ? "border-red-200 bg-red-50 focus:border-red-400" : "border-transparent focus:bg-white focus:border-primary/20"
              )}
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-500 text-xs font-bold ml-1">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Contact Number</label>
            <input
              id="phone"
              type="tel"
              {...register('phone', { 
                required: 'Contact number is required',
                minLength: { value: 10, message: 'Phone number must be at least 10 digits' }
              })}
              className={clsx(
                "w-full bg-gray-50 border-2 p-4 rounded-2xl outline-none transition-all font-bold text-gray-700",
                errors.phone ? "border-red-200 bg-red-50 focus:border-red-400" : "border-transparent focus:bg-white focus:border-primary/20"
              )}
              placeholder="+92 300 1234567"
            />
            {errors.phone && <p className="text-red-500 text-xs font-bold ml-1">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label htmlFor="message" className="text-xs font-black uppercase tracking-widest text-gray-400">Message</label>
              <span className={clsx("text-xs font-bold", messageLength > maxChars ? "text-red-500" : "text-gray-400")}>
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
                "w-full bg-gray-50 border-2 p-4 rounded-2xl outline-none transition-all font-bold text-gray-700 resize-none",
                errors.message ? "border-red-200 bg-red-50 focus:border-red-400" : "border-transparent focus:bg-white focus:border-primary/20"
              )}
              placeholder="How can we help you?"
            />
            {errors.message && <p className="text-red-500 text-xs font-bold ml-1">{errors.message.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-4 rounded-2xl font-black text-sm uppercase tracking-wider hover:bg-primary-dark transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1"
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