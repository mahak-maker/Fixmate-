import React, { useEffect, useState } from 'react';
import { api } from '../services/api.ts';
import { Invoice } from '../types/index.ts';
import { Download, Printer, ShieldCheck, X, FileText } from 'lucide-react';

interface Props {
  bookingId: string | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<Props> = ({ bookingId, onClose }) => {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (bookingId) {
      setLoading(true);
      api
        .getInvoice(bookingId)
        .then(setInvoice)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [bookingId]);

  if (!bookingId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="font-extrabold text-slate-900 text-base">Digital Tax Invoice & Receipt</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invoice Paper Body */}
        {loading || !invoice ? (
          <div className="p-12 text-center text-slate-400 text-sm">Generating tax invoice...</div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 bg-slate-50/50">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
              {/* Invoice Top */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="text-2xl font-black text-blue-900 tracking-tight">FixMate</div>
                  <div className="text-xs text-slate-400 mt-0.5">Your Home, Our Responsibility</div>
                  <div className="text-[11px] text-slate-500 mt-2">
                    GSTIN: 27AABCF1234F1Z8<br />
                    BKC Corridors, Bandra West, Mumbai 400051
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono text-xs space-y-1">
                  <div className="text-slate-400 uppercase text-[10px] font-bold">Tax Invoice</div>
                  <div className="font-bold text-slate-900 text-sm">{invoice.invoiceNumber}</div>
                  <div className="text-slate-500">Booking: #{invoice.bookingNumber}</div>
                  <div className="text-slate-500">Date: {new Date(invoice.date).toLocaleDateString()}</div>
                </div>
              </div>

              {/* Bill To & Provider */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block mb-1">Billed To (Customer):</span>
                  <div className="font-bold text-slate-900">{invoice.customer.name}</div>
                  <div className="text-slate-600">{invoice.customer.phone}</div>
                  <div className="text-slate-500">{invoice.customer.address}</div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block mb-1">Service Partner:</span>
                  <div className="font-bold text-slate-900">{invoice.provider.name}</div>
                  <div className="text-slate-600">{invoice.provider.profession}</div>
                  <div className="text-slate-500">{invoice.provider.serviceArea}</div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-bold">Description</th>
                      <th className="py-2.5 px-3 font-bold text-center">Qty</th>
                      <th className="py-2.5 px-3 font-bold text-right">Rate</th>
                      <th className="py-2.5 px-3 font-bold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoice.lineItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{item.description}</td>
                        <td className="py-2.5 px-3 text-center text-slate-500">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-600">₹{item.unitPrice}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">₹{item.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Workmanship Warranty Active</span>
                  </div>
                  <div className="text-[11px] text-emerald-700">
                    Valid Until: <strong>{invoice.warrantyExpiry}</strong>
                  </div>
                </div>

                <div className="w-full sm:w-56 space-y-1.5 text-xs text-right font-mono">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal:</span>
                    <span>₹{invoice.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Platform Fee:</span>
                    <span>₹{invoice.platformFee}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST (5%):</span>
                    <span>₹{invoice.tax}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm text-slate-900">
                    <span>Grand Total:</span>
                    <span className="text-emerald-600 font-black">₹{invoice.total}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-sans mt-1">
                    Method: {invoice.paymentMethod} • Status: {invoice.paymentStatus}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
};
