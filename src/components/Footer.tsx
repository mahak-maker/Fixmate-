import React from 'react';
import { Wrench, ShieldCheck, Clock, Headphones, Award, Heart, CheckCircle2 } from 'lucide-react';
import { ServiceCategory } from '../types/index.ts';

interface Props {
  categories: ServiceCategory[];
  onSelectCategory: (id: string) => void;
  onChangeView: (view: string) => void;
}

export const Footer: React.FC<Props> = ({ categories, onSelectCategory, onChangeView }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Value Proposition Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-slate-800">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">FixMate Warranty Protection</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Up to 60-day guaranteed free revisits on workmanship and certified repairs.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Background Verified Pros</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Government ID verified, police cleared, and trade-certified technical experts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Punctual & Doorstep Service</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Live technician GPS tracking: Requested, On The Way, Arrived, and Completed.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">24x7 Customer Support</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Dedicated dispute resolution, instant quotations approval, and automated refunds.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                <Wrench className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">FixMate</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              FixMate connects homeowners and apartment communities with licensed, reliable service professionals for all electrical, plumbing, carpentry, cleaning, and appliance repair needs.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <div>📍 Headquarters: Bandra Kurla Complex (BKC), Mumbai, 400051</div>
              <div>📞 Helpline: 1800-FIX-MATE (Toll Free 24/7)</div>
              <div>✉️ Support: help@fixmate.in</div>
            </div>
          </div>

          {/* Popular Categories */}
          <div>
            <h5 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Top Services</h5>
            <ul className="space-y-2 text-xs">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onChangeView('customer');
                    }}
                    className="text-slate-400 hover:text-white transition flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-blue-500" />
                    <span>{cat.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* More Services */}
          <div>
            <h5 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">More Solutions</h5>
            <ul className="space-y-2 text-xs">
              {categories.slice(6, 12).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onChangeView('customer');
                    }}
                    className="text-slate-400 hover:text-white transition flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>{cat.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals & Architecture */}
          <div>
            <h5 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Portals & Security</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onChangeView('customer')} className="hover:text-white transition">
                  Customer Portal & Search
                </button>
              </li>
              <li>
                <button onClick={() => onChangeView('provider')} className="hover:text-white transition">
                  Service Partner Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onChangeView('admin')} className="hover:text-white transition">
                  Administrator Console
                </button>
              </li>
              <li className="pt-2 text-[11px] text-slate-500">
                🔒 Protected by JWT, BCrypt, RBAC and State Machine validation.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} FixMate Technologies Inc. All rights reserved. Your Home, Our Responsibility.
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400 font-semibold">Payment Partners:</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">UPI</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">Paytm</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">RuPay</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">Visa / MC</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">Cash After Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
