'use client';

import Link from "next/link";
import { Leaf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white text-primary py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-2xl bg-primary text-white">
                <Leaf size={24} />
              </div>
              <span className="font-extrabold text-2xl">
                Farm<span className="text-secondary">Whole</span>
              </span>
            </Link>
            <p className="text-gray-400 leading-relaxed max-w-md">
              Premium farm-to-table products sourced directly from sustainable local farms. 
              Quality you can taste, ethics you can trust.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'Products', 'About', 'Contact'].map((link) => (
                <li key={link}>
                  <Link 
                    href={link === 'Home' ? '/' : `/${link.toLowerCase()}`}
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="font-bold text-lg mb-4">Contact</h4>
            <ul className="space-y-3 text-gray-400">
              <li>info@farmwhole.com</li>
              <li>+92 300 1234567</li>
              <li>Lahore, Pakistan</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
          <p>© 2026 FarmWhole. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
