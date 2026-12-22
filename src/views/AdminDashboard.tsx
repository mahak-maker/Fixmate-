import React, { useState, useEffect } from 'react';
import { api } from '../services/api.ts';
import {
  Booking,
  Complaint,
  Refund,
  ServiceCategory,
  User,
} from '../types/index.ts';
import { CategoryIcon } from '../components/CategoryIcons.tsx';
import {
  ShieldCheck,
  Users,
  Briefcase,
  Layers,
  FileText,
  AlertCircle,
  TrendingUp,
  DollarSign,
  CheckCircle,
  XCircle,
  Ban,
  Check,
  Search,
  Plus,
  Edit,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

interface Props {
  categories: ServiceCategory[];
  onRefreshCategories: () => void;
  onOpenInvoice: (bookingId: string) => void;
}

export const AdminDashboard: React.FC<Props> = ({
  categories,
  onRefreshCategories,
  onOpenInvoice,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'USERS' | 'PROVIDERS' | 'CATEGORIES' | 'BOOKINGS' | 'DISPUTES' | 'FINANCES'>('OVERVIEW');
  const [usersList, setUsersList] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [userSearch, setUserSearch] = useState('');

  // Add/Edit category modal state
  const [editingCategory, setEditingCategory] = useState<Partial<ServiceCategory> | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Wrench');
  const [catWarranty, setCatWarranty] = useState(30);

  // Dispute resolution state
  const [resolvingComplaint, setResolvingComplaint] = useState<Complaint | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [offerRevisit, setOfferRevisit] = useState(false);
  const [approveRefund, setApproveRefund] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [u, b, c, r, a] = await Promise.all([
        api.getAdminUsers(),
        api.getBookings(),
        api.getComplaints(),
        api.getRefunds(),
        api.getAnalytics(),
      ]);
      setUsersList(u);
      setBookings(b);
      setComplaints(c);
      setRefunds(r);
      setAnalytics(a);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBlock = async (userId: string) => {
    try {
      await api.toggleUserBlock(userId);
      fetchAdminData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleVerifyProvider = async (providerId: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      await api.verifyProvider(providerId, status);
      fetchAdminData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleSaveCategory = async () => {
    if (!catName.trim()) return;
    try {
      if (editingCategory && editingCategory.id) {
        await api.updateCategory(editingCategory.id, {
          name: catName,
          description: catDesc,
          iconName: catIcon,
          defaultWarrantyDays: Number(catWarranty),
        });
      } else {
        await api.addCategory({
          name: catName,
          description: catDesc,
          iconName: catIcon,
          defaultWarrantyDays: Number(catWarranty),
        });
      }
      setEditingCategory(null);
      onRefreshCategories();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleResolveComplaint = async () => {
    if (!resolvingComplaint) return;
    try {
      await api.resolveComplaint(resolvingComplaint.id, {
        status: 'RESOLVED',
        resolutionNotes,
        offeredRevisit: offerRevisit,
        approvedRefund: approveRefund,
      });
      alert('Complaint resolved and customer notified.');
      setResolvingComplaint(null);
      fetchAdminData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const customers = usersList.filter((u) => u.role === 'CUSTOMER');
  const providers = usersList.filter((u) => u.role === 'SERVICE_PROVIDER');
  const openComplaints = complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'REJECTED');
  const platformRevenue = bookings.filter((b) => b.paymentStatus === 'SUCCESS').reduce((sum, b) => sum + Math.round(b.finalCost * 0.12), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-purple-300" />
            <span>Administrator Control Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            FixMate Management Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Full platform governance: users, provider credentials verification, dispute resolution, service categories and revenue.
          </p>
        </div>

        {/* Global KPI counters */}
        <div className="grid grid-cols-4 gap-2.5 bg-white/10 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/10 text-center w-full md:w-auto text-xs">
          <div>
            <div className="text-lg font-black text-white">{customers.length}</div>
            <div className="text-[10px] text-purple-200">Customers</div>
          </div>
          <div className="border-x border-white/10 px-2">
            <div className="text-lg font-black text-amber-300">{providers.length}</div>
            <div className="text-[10px] text-purple-200">Providers</div>
          </div>
          <div className="border-r border-white/10 pr-2">
            <div className="text-lg font-black text-white">{bookings.length}</div>
            <div className="text-[10px] text-purple-200">Bookings</div>
          </div>
          <div>
            <div className="text-lg font-black text-emerald-400 font-mono">₹{platformRevenue}</div>
            <div className="text-[10px] text-purple-200">Commissions</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs sm:text-sm font-bold text-slate-600">
        {[
          { id: 'OVERVIEW', label: 'Platform Analytics', icon: TrendingUp },
          { id: 'PROVIDERS', label: 'Provider Verification', icon: Briefcase, badge: providers.length },
          { id: 'USERS', label: 'User Directory', icon: Users, badge: customers.length },
          { id: 'CATEGORIES', label: 'Category Manager', icon: Layers, badge: categories.length },
          { id: 'BOOKINGS', label: 'All Platform Bookings', icon: FileText, badge: bookings.length },
          { id: 'DISPUTES', label: 'Disputes & Refunds', icon: AlertCircle, badge: openComplaints.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-purple-600 text-purple-700 bg-purple-50/50 rounded-t-xl'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: OVERVIEW & ANALYTICS CHARTS */}
      {/* ==================================================================== */}
      {activeTab === 'OVERVIEW' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Booking volume and revenue trend */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-sm text-slate-800">Monthly Completed Bookings vs Revenue</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.adminPlatformMetrics.bookingTrends}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: any, name: any) => [name === 'revenue' ? `₹${value}` : `${value} jobs`, name]} />
                    <Bar dataKey="completed" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Completed Jobs" />
                    <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category popularity */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-sm text-slate-800">Category Service Volume</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.categoryPopularity}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: any) => [`${value} bookings`, 'Volume']} />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: PROVIDER VERIFICATION & AUDIT */}
      {/* ==================================================================== */}
      {activeTab === 'PROVIDERS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Registered Service Providers & Compliance</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.map((p: any) => {
              const prof = p.providerProfile;
              return (
                <div key={p.id} className="p-6 bg-white rounded-3xl border border-slate-200 space-y-4 shadow-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.avatarUrl} alt={p.fullName} className="w-12 h-12 rounded-2xl object-cover" />
                      <div>
                        <h3 className="font-bold text-base text-slate-900">{p.fullName}</h3>
                        <p className="text-xs text-blue-700 font-semibold">{prof?.profession}</p>
                        <span className="text-[11px] text-slate-400">{p.email} • {p.phone}</span>
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      prof?.verificationStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      prof?.verificationStatus === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {prof?.verificationStatus || 'APPROVED'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl text-center text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Rating</span>
                      <span className="font-bold text-slate-900">{prof?.rating}★</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Completed</span>
                      <span className="font-bold text-slate-900">{prof?.completedJobs}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Hourly Rate</span>
                      <span className="font-bold text-slate-900">₹{prof?.hourlyRate}</span>
                    </div>
                  </div>

                  {/* Verification action buttons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2 text-xs">
                    <button
                      onClick={() => handleVerifyProvider(p.id, 'APPROVED')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve License
                    </button>
                    <button
                      onClick={() => handleVerifyProvider(p.id, 'SUSPENDED')}
                      className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl font-bold flex items-center gap-1"
                    >
                      <Ban className="w-3.5 h-3.5" /> Suspend
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: USER DIRECTORY & ACCESS CONTROL (RBAC) */}
      {/* ==================================================================== */}
      {activeTab === 'USERS' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">Registered Users Directory</h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user name or email..."
                className="pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-3 font-bold">User</th>
                  <th className="p-3 font-bold">Role</th>
                  <th className="p-3 font-bold">Phone</th>
                  <th className="p-3 font-bold">Status</th>
                  <th className="p-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList
                  .filter((u) => !userSearch || u.fullName.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 flex items-center gap-2.5">
                        <img src={u.avatarUrl} alt="" className="w-8 h-8 rounded-xl object-cover" />
                        <div>
                          <div className="font-bold text-slate-900">{u.fullName}</div>
                          <div className="text-[11px] text-slate-400">{u.email}</div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                          u.role === 'SERVICE_PROVIDER' ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 font-mono">{u.phone}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.isBlocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {u.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleToggleBlock(u.id)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                              u.isBlocked
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {u.isBlocked ? 'Unblock User' : 'Block User'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: SERVICE CATEGORY MANAGEMENT */}
      {/* ==================================================================== */}
      {activeTab === 'CATEGORIES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Service Categories ({categories.length})</h2>
              <p className="text-xs text-slate-500">Add, edit warranty days, descriptions, and icon mappings</p>
            </div>
            <button
              onClick={() => {
                setEditingCategory({});
                setCatName('');
                setCatDesc('');
                setCatIcon('Wrench');
                setCatWarranty(30);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="p-5 bg-white rounded-3xl border border-slate-200 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                    </div>
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setCatName(cat.name);
                        setCatDesc(cat.description);
                        setCatIcon(cat.iconName);
                        setCatWarranty(cat.defaultWarrantyDays);
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-50"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>🛡️ {cat.defaultWarrantyDays} Days Warranty</span>
                  <span className="font-mono text-[10px] text-slate-400">/{cat.slug}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Add / Edit Category Dialog */}
          {editingCategory && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4">
                <h3 className="font-extrabold text-slate-900 text-base">
                  {editingCategory.id ? 'Edit Category' : 'Add New Category'}
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category Name</label>
                    <input
                      type="text"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Solar Panel Cleaning"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Brief customer-facing description..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Icon Name</label>
                      <select
                        value={catIcon}
                        onChange={(e) => setCatIcon(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      >
                        <option value="Wrench">Wrench</option>
                        <option value="Zap">Zap</option>
                        <option value="Droplet">Droplet</option>
                        <option value="Hammer">Hammer</option>
                        <option value="Wind">Wind</option>
                        <option value="Sparkles">Sparkles</option>
                        <option value="ShieldAlert">ShieldAlert</option>
                        <option value="Lock">Lock</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Warranty Days</label>
                      <input
                        type="number"
                        value={catWarranty}
                        onChange={(e) => setCatWarranty(Number(e.target.value))}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditingCategory(null)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveCategory}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
                  >
                    Save Category
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: ALL PLATFORM BOOKINGS */}
      {/* ==================================================================== */}
      {activeTab === 'BOOKINGS' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">All Platform Bookings ({bookings.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-3 font-bold">Booking #</th>
                  <th className="p-3 font-bold">Customer</th>
                  <th className="p-3 font-bold">Provider</th>
                  <th className="p-3 font-bold">Service</th>
                  <th className="p-3 font-bold">Status</th>
                  <th className="p-3 font-bold text-right">Final Amount</th>
                  <th className="p-3 font-bold text-center">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3 font-mono font-bold text-blue-900">#{b.bookingNumber}</td>
                    <td className="p-3 font-semibold text-slate-900">{b.customerName}</td>
                    <td className="p-3 text-slate-700">{b.providerName}</td>
                    <td className="p-3 text-slate-600">{b.serviceTitle}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">₹{b.finalCost}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onOpenInvoice(b.id)}
                        className="px-2 py-1 text-blue-600 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: DISPUTES, COMPLAINTS & REFUNDS */}
      {/* ==================================================================== */}
      {activeTab === 'DISPUTES' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Disputes & Complaints Queue</h2>

          {complaints.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
              No customer disputes currently filed.
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map((c) => (
                <div key={c.id} className="p-6 bg-white rounded-3xl border border-rose-200/80 shadow-xs space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-rose-600">Dispute #{c.complaintNumber}</span>
                      <h3 className="font-bold text-base text-slate-900 mt-0.5">{c.category}</h3>
                      <p className="text-xs text-slate-500">Customer: <strong>{c.customerName}</strong> • Provider: <strong>{c.providerName}</strong></p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      {c.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {c.description}
                  </p>

                  {/* Photo evidence */}
                  {c.photos && c.photos.length > 0 && (
                    <div className="flex gap-2">
                      {c.photos.map((p, i) => (
                        <a key={i} href={p} target="_blank" rel="noreferrer" className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200">
                          <img src={p} alt="evidence" className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setResolvingComplaint(c);
                        setResolutionNotes('Investigated with technician. Revisit authorized.');
                        setOfferRevisit(true);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                    >
                      Investigate & Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Resolve Dialog */}
          {resolvingComplaint && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4">
                <h3 className="font-extrabold text-slate-900 text-base">Resolve Dispute #{resolvingComplaint.complaintNumber}</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Summary</label>
                  <textarea
                    rows={3}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={offerRevisit}
                      onChange={(e) => setOfferRevisit(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span>Offer Free Technician Revisit to Customer</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={approveRefund}
                      onChange={(e) => setApproveRefund(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600"
                    />
                    <span>Authorize Gateway Refund for Service</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setResolvingComplaint(null)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResolveComplaint}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
                  >
                    Commit Resolution
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
