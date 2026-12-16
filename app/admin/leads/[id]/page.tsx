'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  Save,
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

interface LeadDetailPayload {
  lead: LeadRecord;
  notes: LeadNoteRecord[];
  activities: LeadActivityRecord[];
}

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
  const leadParamId = params?.id || '';
  const { apiFetch, hasPermission } = useAdminAuth();

  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [notes, setNotes] = useState<LeadNoteRecord[]>([]);
  const [activities, setActivities] = useState<LeadActivityRecord[]>([]);
  const [staff, setStaff] = useState<SafeAdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [status, setStatus] = useState<LeadStatus>('New');
  const [assignedToId, setAssignedToId] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [serviceRequired, setServiceRequired] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [country, setCountry] = useState('');
  const [saving, setSaving] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchLeadDetail = useCallback(async () => {
    if (!leadParamId) return;
    const [detailRes, staffRes] = await Promise.all([
      apiFetch<LeadDetailPayload>(`/api/v1/leads/${leadParamId}`),
      apiFetch<SafeAdminUser[]>('/api/v1/users'),
    ]);

    if (detailRes.ok && detailRes.data) {
      const l = detailRes.data.lead;
      setLead(l);
      setNotes(detailRes.data.notes);
      setActivities(detailRes.data.activities);
      setStatus(l.status);
      setAssignedToId(l.assignedToId || '');
      setFollowUpDate(l.followUpDate || '');
      setServiceRequired(l.serviceRequired || '');
      setEstimatedBudget(l.estimatedBudget || '');
      setCountry(l.country || 'India');
      setError('');
    } else {
      setError(detailRes.error || 'Lead record could not be loaded.');
    }

    if (staffRes.ok && staffRes.data) {
      setStaff(staffRes.data.filter((u) => u.status === 'active'));
    }
    setLoading(false);
  }, [apiFetch, leadParamId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchLeadDetail();
    });
    return () => {
      active = false;
    };
  }, [fetchLeadDetail]);

  const handleSaveCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    setSaving(true);
    setFeedback('');

    const assignee = staff.find((u) => u.id === assignedToId);
    const res = await apiFetch<LeadRecord>(`/api/v1/leads/${lead.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        assignedToId: assignedToId || null,
        assignedToName: assignee?.name || null,
        followUpDate: followUpDate || null,
        serviceRequired,
        estimatedBudget,
        country,
      }),
    });
    setSaving(false);

    if (res.ok) {
      setFeedback('CRM status, assignment, and follow-up saved.');
      void fetchLeadDetail();
    } else {
      setFeedback(res.error || 'Unable to update lead.');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || !noteInput.trim()) return;
    setAddingNote(true);
    setFeedback('');
    const res = await apiFetch(`/api/v1/leads/${lead.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ note: noteInput.trim() }),
    });
    setAddingNote(false);
    if (res.ok) {
      setNoteInput('');
      setFeedback('Internal note added to timeline.');
      void fetchLeadDetail();
    } else {
      setFeedback(res.error || 'Unable to add internal note.');
    }
  };

  const handleDeleteLead = async () => {
    if (!lead) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/leads/${lead.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      router.push('/admin/leads');
    } else {
      setConfirmDeleteOpen(false);
      setFeedback(res.error || 'Unable to delete lead.');
    }
  };

  const phoneDigits = lead?.phone.replace(/[^0-9]/g, '') || '';

  return (
    <AdminShell
      title={lead ? `Lead ${lead.leadId}` : 'Lead Details'}
      subtitle="Full enquiry record, communication shortcuts, internal notes, and CRM pipeline status."
      requiredPermission="leads:read"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/admin/leads"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Leads</span>
          </Link>
          {lead && hasPermission('leads:delete') && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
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
          Loading enquiry details...
        </div>
      ) : error || !lead ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-xs text-red-700">
          <p className="font-bold">{error || 'Lead not found.'}</p>
          <Link
            href="/admin/leads"
            className="mt-4 inline-flex rounded-xl bg-[#1274C0] px-4 py-2 font-bold text-white"
          >
            Return to Leads Inbox
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Enquiry Payload & Activity */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFF5FE] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-1 font-mono text-xs font-bold text-[#1274C0]">
                      {lead.leadId}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_STYLE[lead.status] ||
                        'border-slate-200 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {lead.status}
                    </span>
                    {lead.duplicateOfLeadId && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <AlertTriangle className="h-3 w-3" />
                        Possible duplicate of {lead.duplicateOfLeadId}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-[#002060]">
                    {lead.fullName}
                  </h2>
                  {lead.companyName && (
                    <p className="text-xs font-semibold text-[#4C6285]">
                      {lead.companyName}
                    </p>
                  )}
                </div>

                {/* Quick Contact Actions */}
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 py-2 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#1274C0]" />
                    <span>Email</span>
                  </a>
                  <a
                    href={`tel:${lead.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 py-2 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#1274C0]" />
                    <span>Call</span>
                  </a>
                  {phoneDigits && (
                    <a
                      href={`https://wa.me/${phoneDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white hover:opacity-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-3">
                  <dt className="font-semibold text-[#4C6285]">Email Address</dt>
                  <dd className="mt-1 font-bold text-[#002060]">{lead.email}</dd>
                </div>
                <div className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-3">
                  <dt className="font-semibold text-[#4C6285]">Phone Number</dt>
                  <dd className="mt-1 font-bold text-[#002060] tabular-nums">
                    {lead.phone}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-3">
                  <dt className="font-semibold text-[#4C6285]">
                    Preferred Contact
                  </dt>
                  <dd className="mt-1 font-bold text-[#002060]">
                    {lead.preferredContact || 'Not specified'}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-3">
                  <dt className="font-semibold text-[#4C6285]">Submitted At</dt>
                  <dd className="mt-1 font-bold text-[#002060] tabular-nums">
                    {new Date(lead.submittedAt).toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4C6285]">
                  Project Requirements
                </p>
                <div className="mt-2 whitespace-pre-wrap rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-4 text-xs leading-relaxed text-[#002060]">
                  {lead.projectDetails}
                </div>
              </div>

              {lead.attachments && lead.attachments.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4C6285]">
                    Uploaded Attachments
                  </p>
                  <div className="mt-2 space-y-2">
                    {lead.attachments.map((att, idx) => (
                      <a
                        key={`${att.name}-${idx}`}
                        href={att.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-[#DCE7F5] bg-white px-3.5 py-2.5 text-xs hover:border-[#1274C0]"
                      >
                        <span className="flex items-center gap-2 font-semibold text-[#002060]">
                          <FileText className="h-4 w-4 text-[#1274C0]" />
                          <span>{att.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 text-[11px] text-[#4C6285] tabular-nums">
                          <span>{(att.size / 1024).toFixed(1)} KB</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#1274C0]" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Source & UTM Attribution */}
              <div className="mt-5 border-t border-[#EFF5FE] pt-4 text-xs">
                <p className="mb-2 flex items-center gap-1.5 font-bold text-[#002060]">
                  <Globe className="h-3.5 w-3.5 text-[#1274C0]" />
                  <span>Source & Attribution</span>
                </p>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-1 font-semibold text-[#1274C0]">
                    Source: {lead.leadSource}
                  </span>
                  <span className="rounded-lg bg-[#F7FAFF] px-2.5 py-1 font-medium text-[#4C6285]">
                    Page: {lead.landingPageUrl}
                  </span>
                  {lead.utmSource && (
                    <span className="rounded-lg bg-[#FFF4EB] px-2.5 py-1 font-semibold text-[#FF6C00]">
                      utm_source: {lead.utmSource}
                    </span>
                  )}
                  {lead.utmMedium && (
                    <span className="rounded-lg bg-[#F7FAFF] px-2.5 py-1 text-[#4C6285]">
                      utm_medium: {lead.utmMedium}
                    </span>
                  )}
                  {lead.utmCampaign && (
                    <span className="rounded-lg bg-[#F7FAFF] px-2.5 py-1 text-[#4C6285]">
                      utm_campaign: {lead.utmCampaign}
                    </span>
                  )}
                  {lead.gclid && (
                    <span className="rounded-lg bg-[#F7FAFF] px-2.5 py-1 font-mono text-[#4C6285]">
                      gclid: {lead.gclid}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
              <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                <Clock className="h-4 w-4 text-[#1274C0]" />
                <span>CRM Activity Timeline</span>
              </h3>
              {activities.length === 0 ? (
                <p className="text-xs text-[#4C6285]">No activity logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#002060]">
                          {act.action}{' '}
                          <span className="font-normal text-[#4C6285]">
                            by {act.actorName}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[#4C6285]">{act.details}</p>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#7A90B0] tabular-nums">
                        {new Date(act.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: CRM Controls & Internal Notes */}
          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleSaveCrm}
              className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-3">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                  <UserCheck className="h-4 w-4 text-[#1274C0]" />
                  <span>Lead Pipeline & Assignment</span>
                </h3>
                {hasPermission('leads:update') && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-orange-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{saving ? 'Saving...' : 'Update'}</span>
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#002060]">
                  Lead Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LeadStatus)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-[#002060]"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#002060]">
                  Assigned Team Member
                </label>
                <select
                  value={assignedToId}
                  onChange={(e) => setAssignedToId(e.target.value)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-[#002060]"
                >
                  <option value="">Unassigned</option>
                  {staff.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.roleSlug.replace(/_/g, ' ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 font-semibold text-[#002060]">
                  <Calendar className="h-3.5 w-3.5 text-[#1274C0]" />
                  <span>Next Follow-Up Date</span>
                </label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-[#002060]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Service Required
                  </label>
                  <input
                    value={serviceRequired}
                    onChange={(e) => setServiceRequired(e.target.value)}
                    disabled={!hasPermission('leads:update')}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Estimated Budget
                  </label>
                  <input
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    disabled={!hasPermission('leads:update')}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#002060]">
                  Country / Region
                </label>
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={!hasPermission('leads:update')}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
            </form>

            {/* Internal Team Notes */}
            <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs">
              <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                <MessageSquarePlus className="h-4 w-4 text-[#FF6C00]" />
                <span>Internal Notes</span>
              </h3>

              {hasPermission('leads:update') && (
                <form onSubmit={handleAddNote} className="mb-4 space-y-2.5">
                  <textarea
                    rows={3}
                    required
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Record call summary, quotation sent, or client feedback..."
                    className="w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3 text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={addingNote || !noteInput.trim()}
                      className="rounded-xl bg-[#1274C0] px-4 py-2 font-bold text-white disabled:opacity-50"
                    >
                      {addingNote ? 'Posting...' : 'Add Internal Note'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {notes.length === 0 ? (
                  <p className="text-[#4C6285]">
                    No internal notes added yet for this enquiry.
                  </p>
                ) : (
                  notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#002060]">
                          {n.authorName}
                        </span>
                        <span className="text-[#7A90B0] tabular-nums">
                          {new Date(n.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[#385073]">
                        {n.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && lead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#002060]">
              Delete Lead {lead.leadId}?
            </h3>
            <p className="mt-2 leading-relaxed text-[#4C6285]">
              This will permanently remove the enquiry from{' '}
              <strong>{lead.fullName}</strong> along with its notes and activity
              history. This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteLead}
                className="rounded-xl bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
