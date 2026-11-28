import {Pagination} from "../../components/ui/HistoryUI";
import {X as IHActionX,ChevronLeft as IHActionChevronLeft,ChevronRight as IHActionChevronRight} from "lucide-react";
import Dropdown from "../../components/ui/Dropdown";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Filter,
  ChevronDown,
  RefreshCw,
  Loader2,
  Check,
  X,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import api from "../../services/api";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getApplicantId(applicant) {
  return String(applicant?._id || applicant?.id || "").trim();
}

function getApplicantName(applicant) {
  return (
    applicant?.name ||
    applicant?.fullName ||
    applicant?.email ||
    "Unknown Applicant"
  );
}

function getApplicantStatus(applicant) {
  return String(
    applicant?.approvalStatus || applicant?.status || "PENDING",
  ).toUpperCase();
}

function getApplicantRole(applicant) {
  return String(applicant?.role || "MEMBER").toUpperCase();
}

function deduplicateApplicants(records) {
  const seen = new Set();

  return records.filter((applicant) => {
    if (!applicant || typeof applicant !== "object") {
      return false;
    }

    const id = getApplicantId(applicant);
    const email = String(applicant.email || "")
      .trim()
      .toLowerCase();

    const key = id ? `id:${id}` : email ? `email:${email}` : null;

    if (!key) return true;

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

function getApplicants(payload) {
  const result = payload?.data ?? payload;

  let records = [];

  if (Array.isArray(result)) records = result;
  else if (Array.isArray(result?.approvals)) records = result.approvals;
  else if (Array.isArray(result?.applicants)) records = result.applicants;
  else if (Array.isArray(result?.users)) records = result.users;
  else if (Array.isArray(result?.members)) records = result.members;
  else if (Array.isArray(result?.results)) records = result.results;
  else if (Array.isArray(result?.docs)) records = result.docs;

  return deduplicateApplicants(records);
}

function getPagination(payload) {
  const result = payload?.data ?? payload;
  const pagination = result?.pagination || result || {};

  return {
    page: Math.max(1, Number(pagination.page) || 1),
    pages: Math.max(
      1,
      Number(
        pagination.pages || pagination.totalPages || pagination.total_pages,
      ) || 1,
    ),
  };
}

function getBackendStats(payload, records, totalPages) {
  const result = payload?.data ?? payload;

  const returnedStats =
    result?.stats || result?.statistics || result?.counts || null;

  if (returnedStats) {
    return {
      pending:
        returnedStats.pending ?? returnedStats.pendingRegistrations ?? null,
      approved: returnedStats.approved ?? null,
      rejected: returnedStats.rejected ?? null,
    };
  }

  // Local counts are accurate only when all records
  // are available on a single page.
  if (totalPages <= 1) {
    return {
      pending: records.filter((item) => getApplicantStatus(item) === "PENDING")
        .length,
      approved: records.filter(
        (item) => getApplicantStatus(item) === "APPROVED",
      ).length,
      rejected: records.filter(
        (item) => getApplicantStatus(item) === "REJECTED",
      ).length,
    };
  }

  return {
    pending: null,
    approved: null,
    rejected: null,
  };
}

// --------------------------------------------------
// AVATAR
// --------------------------------------------------

function Avatar({ name }) {
  const initials = String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-sm font-semibold text-white">
      {initials || "?"}
    </div>
  );
}

// --------------------------------------------------
// STATUS TEXT
// --------------------------------------------------

function StatusText({ status }) {
  const value = String(status || "PENDING").toUpperCase();

  const colors = {
    APPROVED: "text-green-400",
    PENDING: "text-yellow-400",
    REJECTED: "text-red-400",
  };

  return (
    <span
      className={`text-xs font-semibold tracking-wide ${
        colors[value] || "text-[#A1A1AA]"
      }`}
    >
      {value}
    </span>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({ title, value, icon: Icon, loading }) {
  return (
    <div className="ih-stat-hover rounded-xl border border-[#30343B] bg-[#1C1F24] p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h2 className="font-heading text-lg font-semibold text-[#FF7417]">
            {title}
          </h2>

          {loading ? (
            <Loader2 size={27} className="animate-spin text-[#FF7417]" />
          ) : (
            <p className="text-3xl font-bold text-white">{value}</p>
          )}
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7417]/10">
          <Icon size={26} strokeWidth={1.8} className="text-white" />
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// CONFIRMATION MODAL
// --------------------------------------------------

function ConfirmModal({ applicant, action, onClose, onConfirm, submitting }) {
  if (!applicant || !action) return null;

  const approving = action === "approve";
  const name = getApplicantName(applicant);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="approval-confirm-title"
        className="w-full max-w-md rounded-xl border border-[#30343B] bg-[#1C1F24] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#30343B] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF7417]">
              {approving ? (
                <UserCheck size={23} className="text-white" />
              ) : (
                <UserX size={23} className="text-white" />
              )}
            </div>

            <h2
              id="approval-confirm-title"
              className="font-body text-xl font-semibold text-[#FF7417]"
            >
              {approving ? "Approve Applicant" : "Reject Applicant"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="rounded-lg p-1 text-[#A1A1AA] hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {applicant.trainerApplication&&<div className="mb-4 space-y-1 rounded-lg border border-[#30343B] p-3 text-sm"><p>Experience: {applicant.trainerApplication.experience} years</p><p>Specializations: {applicant.trainerApplication.specializations}</p><p>Qualifications: {applicant.trainerApplication.qualifications}</p>{applicant.trainerApplication.additionalInfo&&<p>Additional information: {applicant.trainerApplication.additionalInfo}</p>}</div>}
        <p className="text-sm leading-6 text-[#A1A1AA]">
          Are you sure you want to{" "}
          <span className="font-semibold text-white">
            {approving ? "approve" : "reject"}
          </span>{" "}
          <span className="font-semibold text-white">{name}</span>?
        </p>

        {approving && (
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Once approved, this applicant will be allowed to access their
            account.
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button data-compact-action
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-[#30343B] bg-[#25282D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#35383E] disabled:opacity-50"
          ><IHActionX size={16} aria-hidden="true"/>
            Cancel
          </button>

          <button data-compact-action
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
              approving
                ? "bg-[#FF7417] hover:bg-[#E9650C]"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {submitting ? (
              <Loader2 size={17} className="animate-spin" />
            ) : approving ? (
              <Check size={17} />
            ) : (
              <X size={17} />
            )}

            {submitting ? "Processing..." : approving ? "Approve" : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN APPROVALS PAGE
// --------------------------------------------------

export default function Approvals() {
  const [applicants, setApplicants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const [confirmAction, setConfirmAction] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const [backendStats, setBackendStats] = useState({
    pending: null,
    approved: null,
    rejected: null,
  });

  // ------------------------------------------------
  // FETCH REAL APPLICANTS
  // ------------------------------------------------

  const fetchApprovals = useCallback(
    async (requestedPage = 1, silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await api.get("/admin/approvals", {
          params: {
            page: requestedPage,
            limit: 100,
          },
        });

        const data = response.data;
        const records = getApplicants(data);
        const pagination = getPagination(data);

        setApplicants(records);
        setPage(pagination.page);
        setTotalPages(pagination.pages);

        setBackendStats(getBackendStats(data, records, pagination.pages));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load approval requests.",
        );

        setApplicants([]);

        setBackendStats({
          pending: null,
          approved: null,
          rejected: null,
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchApprovals(1);
  }, [fetchApprovals]);

  // ------------------------------------------------
  // FILTER APPLICANTS
  // ------------------------------------------------

  const filteredApplicants = useMemo(() => {
    const term = search.trim().toLowerCase();

    return applicants.filter((applicant) => {
      const name = getApplicantName(applicant).toLowerCase();

      const email = String(applicant.email || "").toLowerCase();

      const role = getApplicantRole(applicant);
      const status = getApplicantStatus(applicant);

      const matchesSearch =
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        role.toLowerCase().includes(term);

      const matchesStatus = statusFilter === "ALL" || status === statusFilter;

      const matchesRole = roleFilter === "ALL" || role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [applicants, search, statusFilter, roleFilter]);

  // ------------------------------------------------
  // APPROVE / REJECT
  // ------------------------------------------------

  const openConfirmation = (applicant, action) => {
    setSelectedApplicant(applicant);
    setConfirmAction(action);
    setError("");
    setSuccess("");
  };

  const closeConfirmation = () => {
    if (submitting) return;

    setSelectedApplicant(null);
    setConfirmAction(null);
  };

  const handleConfirm = async () => {
    const applicantId = getApplicantId(selectedApplicant);

    if (!applicantId || !confirmAction || submitting) {
      return;
    }

    const applicant = selectedApplicant;
    const action = confirmAction;

    const applicantName = getApplicantName(applicant);

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await api.patch(
        `/admin/approvals/${encodeURIComponent(applicantId)}/${action}`,
      );

      setSelectedApplicant(null);
      setConfirmAction(null);

      setSuccess(
        `${applicantName} ${
          action === "approve" ? "approved" : "rejected"
        } successfully. ${data.emailSent === true ? "Email accepted by mail server." : "Email not confirmed; check backend logs."}`,
      );

      window.dispatchEvent(new Event("ironhouse:approvals-changed"));
      await fetchApprovals(page, true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update approval status.",
      );

      setSelectedApplicant(null);
      setConfirmAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = () => {
    setSuccess("");
    fetchApprovals(page, true);
  };

  // ------------------------------------------------
  // STATISTICS
  // ------------------------------------------------

  const statsCards = [
    {
      title: "Pending Approvals",
      value: backendStats.pending,
      icon: Users,
    },
    {
      title: "Approved",
      value: backendStats.approved,
      icon: UserCheck,
    },
    {
      title: "Rejected",
      value: backendStats.rejected,
      icon: UserX,
    },
  ];

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-[#111317] p-6 font-body text-[#F5F5F5]">
      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold text-white">
            Approvals Management
          </h1>

          <p className="text-sm text-[#A1A1AA]">
            Review registration requests and manage member and trainer
            approvals.
          </p>
        </div>

        <button data-compact-action
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={19} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {statsCards.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={
              item.value === null || item.value === undefined
                ? "—"
                : Number(item.value).toLocaleString("en-IN")
            }
            icon={item.icon}
            loading={loading}
          />
        ))}
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={19}
            strokeWidth={2}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
          />

          <input
            type="search"
            placeholder="Search by name, email or role"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white pl-11 pr-4 text-sm font-medium text-[#18181B] placeholder:text-[#71717A] outline-none transition-all hover:border-[#FF7417] focus:border-[#FF7417] focus:ring-2 focus:ring-[#FF7417]/20"
          />
        </div>

        <div className="relative w-full sm:w-auto sm:min-w-[190px]">
          <Filter
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />

          <Dropdown
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by approval status"
            className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-[#D1D5DB] bg-white pl-10 pr-10 text-sm font-medium text-[#18181B] outline-none hover:border-[#FF7417] focus:border-[#FF7417]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </Dropdown>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />
        </div>

        <div className="relative w-full sm:w-auto sm:min-w-[170px]">
          <ShieldCheck
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />

          <Dropdown
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filter by role"
            className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-[#D1D5DB] bg-white pl-10 pr-10 text-sm font-medium text-[#18181B] outline-none hover:border-[#FF7417] focus:border-[#FF7417]"
          >
            <option value="ALL">All Roles</option>
            <option value="MEMBER">Member</option>
            <option value="TRAINER">Trainer</option>
          </Dropdown>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle size={19} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-[#30343B] bg-[#1C1F24] p-4 text-sm text-green-400"
        >
          <Check size={19} />
          {success}
        </div>
      )}

      {/* APPLICANTS TABLE */}

      <div className="overflow-hidden rounded-xl border border-[#30343B]">
        <div className="ih-table-scroll overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#1C1F24]">
              <tr className="text-sm font-semibold text-white">
                <th className="px-4 py-4">Applicant</th>
                <th className="px-4 py-4">Role</th>
                <th className="px-4 py-4">Approval</th>
                <th className="px-4 py-4">Registered</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredApplicants.map((applicant, index) => {
                  const name = getApplicantName(applicant);

                  const status = getApplicantStatus(applicant);

                  const pending = status === "PENDING";

                  const applicantId = getApplicantId(applicant);

                  return (
                    <tr
                      key={applicantId || applicant.email || index}
                      className="border-t border-[#30343B] transition-colors hover:bg-[#212429]"
                    >
                      {/* APPLICANT */}

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={name} />

                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-sm font-semibold text-white">
                              {name}
                            </p>

                            <p className="mt-1 text-xs text-[#A1A1AA]">
                              {applicant.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ROLE */}

                      <td className="px-4 py-3 text-sm text-white">
                        {getApplicantRole(applicant)}
                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-3">
                        <StatusText status={status} />
                      </td>

                      {/* DATE */}

                      <td className="px-4 py-3 text-sm text-[#A1A1AA]">
                        {applicant.createdAt &&
                        !Number.isNaN(new Date(applicant.createdAt).getTime())
                          ? new Date(applicant.createdAt).toLocaleDateString(
                              "en-IN",
                            )
                          : "—"}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-4 py-3">
                        {pending ? (
                          <div data-action-row className="flex items-center gap-2">
                            <button data-compact-action
                              type="button"
                              onClick={() =>
                                openConfirmation(applicant, "approve")
                              }
                              disabled={!applicantId}
                              className="flex items-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#E9650C] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Check size={17} />
                              Approve
                            </button>

                            <button data-compact-action
                              type="button"
                              onClick={() =>
                                openConfirmation(applicant, "reject")
                              }
                              disabled={!applicantId}
                              className="flex items-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#35383E] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <X size={17} />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-[#71717A]">
                            No actions
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex items-center justify-center gap-3 border-t border-[#30343B] py-8 text-[#A1A1AA]">
            <Loader2 size={22} className="animate-spin text-[#FF7417]" />

            <span className="text-sm">Loading approval requests...</span>
          </div>
        )}

        {/* EMPTY */}

        {!loading && filteredApplicants.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 border-t border-[#30343B] py-12 text-center">
            <Users size={32} strokeWidth={1.5} className="text-[#71717A]" />

            <p className="text-sm text-[#A1A1AA]">
              {search || statusFilter !== "ALL" || roleFilter !== "ALL"
                ? "No applicants match your filters."
                : "No approval requests found."}
            </p>
          </div>
        )}
      </div>

      {/* PAGINATION */}

      {!loading&&<Pagination page={page} totalPages={totalPages} onChange={refreshing?()=>{}:fetchApprovals} label="approvals"/>}
      {/* CONFIRMATION MODAL */}

      <ConfirmModal
        applicant={selectedApplicant}
        action={confirmAction}
        submitting={submitting}
        onClose={closeConfirmation}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
