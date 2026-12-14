import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Check, MessageSquare } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order Tracking & Sizing',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'Order Tracking & Sizing',
        message: '',
      });
    }, 4000);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-white border-b border-[#E7E3D8] font-clean">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs uppercase tracking-[0.2em] text-[#B8935C] font-semibold mb-2">
            Get in Touch
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#131416] font-normal tracking-tight">
            Customer Support & Inquiries
          </h2>
          <p className="text-sm text-[#131416]/70 mt-2.5">
            Have questions about sizes, stitching details, or your recent order? Our support team is here to assist you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          
          {/* Left Column: Direct Contact Details (5 Cols) */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
              <h3 className="font-editorial text-2xl text-[#131416]">
                Studio & Flagship Outlets
              </h3>

              <div className="space-y-4 text-xs text-[#131416]/80">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B8935C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#131416]">Lahore Flagship Studio</strong>
                    <span>14-C, Gulberg III, MM Alam Road, Lahore</span>
                    <div className="text-[#131416]/50 mt-0.5">Pakistan</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B8935C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#131416]">Karachi Boutique</strong>
                    <span>Plot 22-C, Bukhari Commercial, Phase VI, DHA, Karachi</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B8935C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#131416]">Phone & WhatsApp Helpline</strong>
                    <span>0320-3969419 / +92 320 3969419</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#B8935C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#131416]">Email Support</strong>
                    <span className="text-[#131416]">support@ahcare.com</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#B8935C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#131416]">Operating Hours</strong>
                    <span>Monday to Saturday · 10:00 AM – 8:00 PM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Quick Help Banner */}
            <div className="p-5 bg-[#131416] text-[#F9F8F5] border border-[#B8935C]/30 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#B8935C] font-semibold">
                  Fast WhatsApp Assistance
                </div>
                <div className="text-xs text-[#F9F8F5]/80 mt-1">
                  Need quick size advice or order confirmation? 0320-3969419
                </div>
              </div>
              <a
                href="https://wa.me/923203969419"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#20bd5a] text-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-xl flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Contact Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 shadow-xs">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-2xl text-[#131416]">
                  Message Sent
                </h3>
                <p className="text-xs text-[#131416]/70 max-w-sm mx-auto">
                  Thank you, <strong className="text-[#131416]">{formData.name}</strong>. Our customer support representative will get back to you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-left text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Fatima Noor"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      placeholder="0300-1234567"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. fatima@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Inquiry Category
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-[#131416] focus:outline-none cursor-pointer"
                    >
                      <option value="Order Tracking & Sizing">Order Tracking & Sizing</option>
                      <option value="Product Details & Fabric Inquiry">Product Details & Fabric Inquiry</option>
                      <option value="Exchange or Return Request">Exchange or Return Request</option>
                      <option value="Custom Stitching / Bridal Formal">Custom Stitching / Bridal Formal</option>
                      <option value="General Feedback">General Feedback</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Your Message / Question *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe what you need assistance with..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-[#131416] focus:outline-none focus:border-[#131416] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3.5 text-xs font-semibold uppercase tracking-widest rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  Send Inquiry
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
