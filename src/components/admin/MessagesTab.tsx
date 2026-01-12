'use client';

import { useState } from 'react';
import { Mail, User, Phone, Clock, X, Eye } from 'lucide-react';
import clsx from 'clsx';
import { Inquiry } from '@/types';

interface MessagesTabProps {
  messages: Inquiry[];
}

export default function MessagesTab({ messages }: MessagesTabProps) {
  const [selectedMessage, setSelectedMessage] = useState<Inquiry | null>(null);

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[32px] shadow-sm border border-gray-100">
        <Mail size={48} className="text-gray-200 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No messages yet</h3>
        <p className="text-gray-500">New inquiries will appear here.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {messages.map((msg) => (
          <div key={msg._id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl transition-all flex flex-col h-full group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/5 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors">
                  <Mail size={24} />
                </div>
                <div>
                   <h4 className="font-bold text-gray-900 line-clamp-1">{msg.name}</h4>
                   <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                     <Clock size={10} />
                     {new Date(msg.createdAt).toLocaleDateString()}
                   </span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4 mb-6 flex-1">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <User size={16} className="text-gray-400 shrink-0" />
                <span className="truncate">{msg.name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Mail size={16} className="text-gray-400 shrink-0" />
                <span className="truncate">{msg.email}</span>
              </div>
              {msg.phone && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone size={16} className="text-gray-400 shrink-0" />
                  <span>{msg.phone}</span>
                </div>
              )}
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl mb-4 relative overflow-hidden h-24">
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{msg.message}</p>
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-gray-50 to-transparent" />
            </div>

            <button 
              onClick={() => setSelectedMessage(msg)}
              className="w-full py-3 bg-white border-2 border-gray-100 text-gray-600 rounded-2xl font-bold text-sm hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
            >
              <Eye size={16} />
              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Modal Overlay */}
      {selectedMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedMessage(null)}
          />
          
          <div className="bg-white rounded-[40px] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-300 flex flex-col">
            {/* Header */}
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900">Inquiry Details</h3>
                  <p className="text-sm font-bold text-gray-400 flex items-center gap-2">
                    <Clock size={12} />
                    Received on {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedMessage(null)}
                className="p-2 bg-white text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all border border-gray-200 shadow-sm"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Name</label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <User size={18} className="text-gray-400" />
                    <span className="font-bold text-gray-700">{selectedMessage.name}</span>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Contact Number</label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <Phone size={18} className="text-gray-400" />
                    <span className="font-bold text-gray-700">{selectedMessage.phone || 'N/A'}</span>
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email Address</label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <Mail size={18} className="text-gray-400" />
                    <span className="font-bold text-gray-700">{selectedMessage.email}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Message Content</label>
                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 min-h-[150px]">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedMessage(null)}
                className="px-6 py-3 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <a 
                href={`mailto:${selectedMessage.email}`}
                className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all flex items-center gap-2"
              >
                <Mail size={16} />
                Reply via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}