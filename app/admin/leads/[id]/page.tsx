'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MessageSquarePlus,
  Phone,
  Save,
  Send,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import {
  useAdminAuth,
  type SafeAdminUser,
} from '@/components/admin/AdminAuthContext';
import {
  LEAD_STATUSES,
  type LeadStatus,
} from '@/packages/shared-constants/src/index';
import type {
  LeadActivityRecord,
  LeadNoteRecord,
  LeadRecord,
} from '@/packages/shared-types/src/index';

const STATUS_STYLE: Record<string, string> = {
  New: 'bg-sky-50 text-[#1274C0] border-sky-200',
  Contacted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Proposal Sent': 'bg-amber-50 text-amber-700 border-amber-200',
  Negotiation: 'bg-orange-50 text-[#FF6C00] border-orange-200',
  Won: 'bg-green-50 text-green-700 border-green-200',
  Lost: 'bg-red-50 text-red-700 border-red-200',
  Closed: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function AdminLeadDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const leadId = params?.id || '';
  const { apiFetch, hasPermission } = useAdminAuth();

  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [notes, setNotes] = useState<LeadNoteRecord[]>([]);
  const [activities, setActivities] = useState<LeadActivityRecord[]>([]);
  const [staff, setStaff] = useState<SafeAdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [status, setStatus] = useState<LeadStatus>('New');
  const [assignedToId, setAssignedToId] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const refreshDetail = useCallback(async () => {
    if (!leadId) return;
    const [detailRes, usersRes] = await Promise.all([
      apiFetch<{
        lead: LeadRecord;
        notes: LeadNoteRecord[];
        activities: LeadActivityRecord[];
      }>(`/api/v1/leads/${encodeURIComponent(leadId)}`),
      apiFetch<SafeAdminUser[]>('/api/v1/users'),
    ]);

    if (detailRes.ok && detailRes.data) {
      setLead(detailRes.data.lead);
      setNotes(detailRes.data.notes);
      setActivities(detailRes.data.activities);
      setStatus(detailRes.data.lead.status);
      setAssignedToId(detailRes.data.lead.assignedToId || '');
      setFollowUpDate(detailRes.data.lead.followUpDate || '');
    } else if (detailRes.error) {
      setFeedback(detailRes.error);
    }

    if (usersRes.ok && usersRes.data) {
      setStaff(usersRes.data.filter((u) => u.status === 'active'));
    }
    setLoading(false);
  }, [apiFetch, leadId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void refreshDetail();
    });
    return () => {
      active = false;
    };
  }, [refreshDetail]);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    setSaving(true);
    const res = await apiFetch<LeadRecord>(
      `/api/v1/leads/${encodeURIComponent(lead.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          assignedToId: assignedToId || '',
          followUpDate: followUpDate || '',
        }),
      }
    );
    setSaving(false);
    if (res.ok) {
      setFeedback('Lead status, assignee, and follow-up schedule updated.');
      void refreshDetail();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || !noteInput.trim()) return;
    setAddingNote(true);
    const res = await apiFetch<LeadNoteRecord>(
      `/api/v1/leads/${encodeURIComponent(lead.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ note: noteInput.trim() }),
      }
    );
    setAddingNote(false);
    if (res.ok) {
      setNoteInput('');
      setFeedback('Internal note logged on lead timeline.');
      void refreshDetail();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleDelete = async () => {
    if (!lead) return;
    const res = await apiFetch(`/api/v1/leads/${encodeURIComponent(lead.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      router.replace('/admin/leads');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const whatsappHref = lead?.phone
    ? `https://wa.me/${lead.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
        `Hello ${lead.fullName}, reaching out from StackEarn IT Solutions regarding your ${lead.serviceRequired} enquiry (${lead.leadId}).`
      )}`
    : '';

  return (
    <AdminShell
      title={lead ? `Lead ${lead.leadId}` : 'Lead Detail'}
      subtitle="Inspect full enquiry scope, assign ownership, log notes, and manage sales stage."
      requiredPermission="leads:read"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/admin/leads"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:bg-[#EFF5FE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Leads</span>
          </Link>
          {lead && hasPermission('leads:delete') && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Lead</span>
            </button>
          )}
        </div>
      }
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-10 text-center text-xs text-[#4C6285]">
          Loading lead record...
        </div>
      ) : !lead ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-10 text-center text-xs text-[#4C6285]">
          Lead record could not be found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFF5FE] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#EFF5FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1274C0]">
                      {lead.leadId}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_STYLE[lead.status] || 'border-[#DCE7F5] bg-slate-50'
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[#002060]">
                    {lead.fullName}
                  </h2>
                  {lead.companyName && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#4C6285]">
                      <Building2 className="h-3.5 w-3.5 text-[#1274C0]" />
                      <span>{lead.companyName}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3 font-semibold text-[#002060] hover:border-[#1274C0]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#1274C0]" />
                    <span>Email</span>
                  </a>
                  <a
                    href={`tel:${lead.phone}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3 font-semibold text-[#002060] hover:border-[#1274C0]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#1274C0]" />
                    <span>Call</span>
                  </a>
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 font-bold text-white hover:bg-[#1fb857]"
                    >
                      <span>WhatsApp</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C6285]">
                    Email Address
                  </p>
                  <p className="mt-1 font-bold text-[#002060]">{lead.email}</p>
                </div>
                <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C6285]">
                    Phone / WhatsApp
                  </p>
                  <p className="mt-1 font-bold text-[#002060]">{lead.phone}</p>
                </div>
                <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C6285]">
                    Service Required
                  </p>
                  <p className="mt-1 font-bold text-[#002060]">
                    {lead.serviceRequired}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C6285]">
                    Estimated Budget &amp; Country
                  </p>
                  <p className="mt-1 font-bold text-[#002060]">
                    {lead.estimatedBudget} · {lead.country}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4C6285]">
                  Project Brief / Requirements
                </p>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[#002060]">
                  {lead.projectDetails || 'No additional project details provided.'}
                </p>
              </div>

              {lead.attachments && lead.attachments.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#4C6285]">
                    Attachments ({lead.attachments.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lead.attachments.map((file, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3 py-1.5 text-xs text-[#002060]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#1274C0]" />
                        <span className="font-semibold">{file.name}</span>
                        {file.url && (
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1274C0] hover:underline"
                          >
                            Open
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-3 border-t border-[#EFF5FE] pt-4 text-[11px] text-[#4C6285]">
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5 text-[#1274C0]" />
                  Source: <strong className="text-[#002060]">{lead.leadSource}</strong>
                </span>
                <span>
                  Page: <strong className="text-[#002060]">{lead.landingPageUrl}</strong>
                </span>
                {lead.utmSource && <span>utm_source: {lead.utmSource}</span>}
                {lead.utmMedium && <span>utm_medium: {lead.utmMedium}</span>}
                {lead.utmCampaign && <span>utm_campaign: {lead.utmCampaign}</span>}
                {lead.gclid && <span>gclid: {lead.gclid}</span>}
              </div>
            </section>

            <section className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-[#1274C0]" />
                <h3 className="font-display text-sm font-bold text-[#002060]">
                  Internal Team Notes ({notes.length})
                </h3>
              </div>

              {hasPermission('leads:update') && (
                <form onSubmit={handleAddNote} className="mb-5 space-y-2.5">
                  <textarea
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add call summary, proposal milestone, or follow-up reminder..."
                    className="w-full rounded-xl border border-[#DCE7F5] p-3 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={addingNote || !noteInput.trim()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1274C0] px-4 text-xs font-bold text-white hover:bg-[#0e5f9e] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{addingNote ? 'Saving...' : 'Add Note'}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {notes.length === 0 ? (
                  <p className="text-xs text-[#4C6285]">No internal notes yet.</p>
                ) : (
                  notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#4C6285]">
                        <span className="font-bold text-[#002060]">
                          {n.authorName}
                        </span>
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-[#002060]">
                        {n.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <form
              onSubmit={handleSaveChanges}
              className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-5 text-xs shadow-xs"
            >
              <h3 className="font-display text-sm font-bold text-[#002060]">
                Lead Pipeline &amp; Ownership
              </h3>

              <div>
                <label className="mb-1 block font-semibold text-[#002060]">
                  Pipeline Stage
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LeadStatus)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 text-xs font-semibold text-[#002060]"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 font-semibold text-[#002060]">
                  <UserCheck className="h-3.5 w-3.5 text-[#1274C0]" />
                  <span>Assigned Owner</span>
                </label>
                <select
                  value={assignedToId}
                  onChange={(e) => setAssignedToId(e.target.value)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 text-xs text-[#002060]"
                >
                  <option value="">Unassigned</option>
                  {staff.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.roleSlug})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 font-semibold text-[#002060]">
                  <Calendar className="h-3.5 w-3.5 text-[#1274C0]" />
                  <span>Next Follow-Up Date</span>
                </label>
                <input
                  type="date"
                  value={followUpDate ? followUpDate.slice(0, 10) : ''}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 text-xs text-[#002060]"
                />
              </div>

              {hasPermission('leads:update') && (
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-orange-primary inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Updating...' : 'Save Pipeline Changes'}</span>
                </button>
              )}

              <div className="border-t border-[#EFF5FE] pt-3 text-[11px] text-[#4C6285]">
                <p>
                  Submitted:{' '}
                  <strong className="text-[#002060]">
                    {new Date(lead.submittedAt).toLocaleString()}
                  </strong>
                </p>
                <p className="mt-1">
                  Updated:{' '}
                  <strong className="text-[#002060]">
                    {new Date(lead.updatedAt).toLocaleString()}
                  </strong>
                </p>
              </div>
            </form>

            <section className="rounded-2xl border border-[#DCE7F5] bg-white p-5 text-xs shadow-xs">
              <div className="mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#1274C0]" />
                <h3 className="font-display text-sm font-bold text-[#002060]">
                  Activity Timeline
                </h3>
              </div>
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-[#4C6285]">No activity events recorded.</p>
                ) : (
                  activities.map((a) => (
                    <div
                      key={a.id}
                      className="border-l-2 border-[#1274C0]/30 pl-3"
                    >
                      <p className="font-bold text-[#002060]">{a.action}</p>
                      <p className="mt-0.5 text-[11px] text-[#4C6285]">
                        {a.details}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#4C6285]">
                        {a.actorName} · {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
