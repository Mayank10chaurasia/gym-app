import {PersonName} from "../../components/ui/PersonIdentity";
import {Pagination} from "../../components/ui/HistoryUI";
import {FilterX as IHActionFilterX,X as IHActionX,Eye as IHActionEye} from "lucide-react";
import AccountHistory,{FormerLabel} from "../../components/ui/AccountHistory";
import DateField from '../../components/ui/DateField';
import Dropdown from "../../components/ui/Dropdown";
import {MemberPicker} from "../../components/ui/PortalUI";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  ClipboardCheck,
  Search,
  Filter,
  ChevronDown,
  CalendarDays,
  Plus,
  RefreshCw,
  Loader2,
  Eye,
  X,
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";

const PAGE_SIZE = 8;

function extractArray(payload, keys = []) {
  const result = payload?.data ?? payload;

  if (Array.isArray(result)) return result;

  for (const key of keys) {
    if (Array.isArray(result?.[key])) return result[key];
  }

  return [];
}

function getError(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function localDate() {
  const now = new Date();

  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value,
  );

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Avatar({ name }) {
  const initials =
    String(name || "?")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-sm font-semibold text-white">
      {initials}
    </div>
  );
}

function StatusText({ status }) {
  const value = String(status || "UNKNOWN").toUpperCase();

  const colors = {
    PRESENT: "text-green-400",
    ABSENT: "text-red-400",
    LATE: "text-yellow-400",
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

function Modal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg rounded-xl border border-[#30343B] bg-[#1C1F24] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#30343B] p-6">
          <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><ClipboardCheck size={22} strokeWidth={1.8} /></div><div>
            <h2 className="font-heading text-xl font-semibold text-[#FF7417]">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-2 text-sm text-[#A1A1AA]">{subtitle}</p>
            )}
          </div></div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#A1A1AA] hover:text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");

  const [role, setRole] = useState("MEMBER");
  const [monthFilter,setMonthFilter]=useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [historyId,setHistoryId]=useState(null);

  const [form, setForm] = useState({
    memberId: "",
    date: localDate(),
    status: "PRESENT",
  });

  const fetchAttendance = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/admin/attendance");

      const records = extractArray(response.data, [
        "attendance",
        "records",
        "results",
        "docs",
      ]);

      // Remove duplicate records by MongoDB document ID.
      const uniqueRecords = Array.from(
        new Map(
          records.map((record, index) => [
            String(record._id || `record-${index}`),
            record,
          ]),
        ).values(),
      );

      setAttendance(uniqueRecords);
    } catch (err) {
      setError(getError(err, "Unable to load attendance records."));
      setAttendance([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchMembers = useCallback(async () => {
    setMembersLoading(true);
    setFormError("");

    try {
      const response = await api.get("/admin/attendance/people", {
        params: {
          page: 1,
          limit: 1000,
          approvalStatus: "APPROVED",
        },
      });

      const records = extractArray(response.data, [
        "members",
        "users",
        "results",
        "docs",
      ]);

      setMembers(
        records.filter(
          (member) =>
            ["MEMBER", "TRAINER"].includes(member.role) && member.approvalStatus === "APPROVED",
        ),
      );
    } catch (err) {
      setFormError(getError(err, "Unable to load approved members or trainers."));
    } finally {
      setMembersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, dateFilter, monthFilter, role]);

  const roleRows = useMemo(()=>attendance.filter(r=>(r.personRole||r.member?.role)===role&&(!dateFilter||String(r.date).slice(0,10)===dateFilter)&&(!monthFilter||String(r.date).slice(0,7)===monthFilter)),[attendance,role,dateFilter,monthFilter]);
  const stats = useMemo(() => {
    const total = roleRows.length;

    const present = roleRows.filter(
      (item) => String(item.status).toUpperCase() === "PRESENT",
    ).length;

    const absent = roleRows.filter(
      (item) => String(item.status).toUpperCase() === "ABSENT",
    ).length;

    return {
      total,
      present,
      absent,
      rate: total ? `${Math.round((present / total) * 100)}%` : "0%",
    };
  }, [roleRows]);

  const statsCards = [
    {
      title: "Total Records",
      value: stats.total,
      icon: ClipboardCheck,
    },
    {
      title: "Present",
      value: stats.present,
      icon: UserCheck,
    },
    {
      title: "Absent",
      value: stats.absent,
      icon: UserX,
    },
    {
      title: "Attendance Rate",
      value: stats.rate,
      icon: Users,
    },
  ];

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return roleRows.filter((record) => {
      const name = String(record.member?.name || "").toLowerCase();
      const email = String(record.member?.email || "").toLowerCase();
      const status = String(record.status || "").toUpperCase();

      return (
        (!term || name.includes(term) || email.includes(term)) &&
        (statusFilter === "ALL" || status === statusFilter) &&
        (!dateFilter || String(record.date || "").slice(0, 10) === dateFilter) && (!monthFilter || String(record.date || "").slice(0,7)===monthFilter)
      );
    });
  }, [roleRows, search, statusFilter, dateFilter,monthFilter]);

  const sortedRecords = useMemo(
    () =>
      [...filteredRecords].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [filteredRecords],
  );

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const paginatedRecords = sortedRecords.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const hasFilters = search.trim() || statusFilter !== "ALL" || dateFilter || monthFilter;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setDateFilter("");
    setMonthFilter("");
    setPage(1);
  };

  const openRecordModal = () => {
    setForm({
      memberId: "",
      date: localDate(),
      status: "PRESENT",
    });

    setMembers([]);
    setFormError("");
    setShowRecordModal(true);
    fetchMembers();
  };

  const handleRecordAttendance = async (event) => {
    event.preventDefault();

    if (!form.memberId || !form.date || !form.status) {
      setFormError("Please complete all required fields.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      await api.post("/admin/attendance", {
        memberId: form.memberId,
        date: form.date,
        status: form.status,
      });

      setShowRecordModal(false);
      setSuccess("Attendance recorded successfully.");

      await fetchAttendance(true);
    } catch (err) {
      setFormError(getError(err, "Unable to record attendance."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#111317] p-3 sm:p-6 font-body text-[#F5F5F5]">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold text-white">
            Attendance Management
          </h1>

          <p className="text-sm text-[#A1A1AA]">
            Monitor member and trainer attendance and manage daily attendance records.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button data-compact-action
            type="button"
            onClick={() => fetchAttendance(true)}
            disabled={refreshing || loading}
            className="flex items-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#35383E] disabled:opacity-50"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button data-compact-action
            type="button"
            onClick={openRecordModal}
            className="flex items-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#E9650C]"
          >
            <Plus size={18} />
            Record Attendance
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#30343B] pb-3" role="tablist" aria-label="Attendance role">{[["MEMBER","Member Attendance"],["TRAINER","Trainer Attendance"]].map(([v,label])=><button key={v} type="button" role="tab" aria-selected={role===v} onClick={()=>{setRole(v);clearFilters();setShowRecordModal(false)}} className={"rounded-lg px-4 py-2.5 font-semibold text-sm "+(role===v?"bg-[#FF7417] text-white":"bg-[#25282D] text-zinc-300")}>{label}</button>)}</div>
      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={error ? "—" : item.value}
            icon={item.icon}
            loading={loading}
          />
        ))}
      </div>

      <div className="max-w-xs"><label className="block mb-2 text-sm font-semibold">Month (optional)</label><DateField type="month" value={monthFilter} onChange={e=>setMonthFilter(e.target.value)} className="w-full rounded-lg border border-[#30343B] bg-[#25282D] px-3 py-2"/></div>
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
            placeholder="Search by name or email"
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
            className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-[#D1D5DB] bg-white pl-10 pr-10 text-sm font-medium text-[#18181B] outline-none hover:border-[#FF7417] focus:border-[#FF7417]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LATE">Late</option>
          </Dropdown>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />
        </div>

        <div className="relative w-full sm:w-auto">
          <CalendarDays
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />

          <DateField
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white pl-10 pr-4 text-sm font-medium text-[#18181B] outline-none focus:border-[#FF7417]"
          />
        </div>

        {hasFilters && (
          <button data-compact-action
            type="button"
            onClick={clearFilters}
            className="h-11 rounded-lg border border-[#30343B] bg-[#25282D] px-4 text-sm font-medium text-white hover:bg-[#35383E]"
          ><IHActionFilterX size={16} aria-hidden="true"/>
            Clear Filters
          </button>
        )}
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#30343B] bg-[#1C1F24] p-4 text-sm text-green-400">
          <div className="flex items-center gap-2">
            <Check size={19} />
            {success}
          </div>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ATTENDANCE TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#30343B]">
        <div className="ih-table-scroll overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-[#1C1F24]">
              <tr className="text-sm font-semibold text-white">
                <th className="px-4 py-4">{role==="TRAINER"?"Trainer":"Member"}</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Marked By</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRecords.map((record) => (
                <tr
                  key={record._id}
                  className="border-t border-[#30343B] transition-colors hover:bg-[#212429]"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={record.member?.name} />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {record.member?.name || "Historical person"} <FormerLabel user={record.member}/>
                        </p>

                        <p className="mt-1 text-xs text-[#A1A1AA]">
                          {[record.member?.email, record.member?.role].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-sm text-[#A1A1AA]">
                    {formatDate(record.date)}
                  </td>

                  <td className="px-4 py-3">
                    <StatusText status={record.status} />
                  </td>

                  <td className="px-4 py-3 text-sm text-white">
                    <PersonName name={record.markedBy?.name} compact/>
                  </td>

                  <td className="px-4 py-3">
                    <button data-compact-action
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      className="ih-view-action flex items-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-3 py-2 text-sm font-medium text-white hover:bg-[#35383E]"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-3 border-t border-[#30343B] py-8 text-[#A1A1AA]">
            <Loader2 size={22} className="animate-spin text-[#FF7417]" />
            <span className="text-sm">Loading attendance records...</span>
          </div>
        )}

        {!loading && !error && paginatedRecords.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 border-t border-[#30343B] py-12 text-center">
            <Users size={32} strokeWidth={1.5} className="text-[#71717A]" />

            <p className="text-sm text-[#A1A1AA]">
              {hasFilters
                ? "No attendance records match your filters."
                : "No attendance records found."}
            </p>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {!loading&&!error&&<Pagination page={currentPage} totalPages={totalPages} onChange={setPage} total={sortedRecords.length} pageSize={PAGE_SIZE}/>}
      {/* RECORD ATTENDANCE MODAL */}
      {showRecordModal && (
        <Modal
          title="Record Attendance"
          subtitle={`Mark attendance for an approved ${role.toLowerCase()}.`}
          onClose={() => {
            if (!saving) setShowRecordModal(false);
          }}
        >
          <form onSubmit={handleRecordAttendance} className="space-y-5 p-6">
            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                <AlertCircle size={18} />
                {formError}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-white">
                {role==="TRAINER"?"Trainer":"Member"}
              </label>

              <MemberPicker role={role==="TRAINER"?"Trainer":"Member"} members={members.filter(m=>m.role===role)} value={form.memberId} disabled={membersLoading || saving} onChange={memberId=>setForm(prev=>({...prev,memberId}))}/>

              {!membersLoading && members.filter(m=>m.role===role).length === 0 && !formError && (
                <p className="mt-2 text-xs text-[#A1A1AA]">
                  No approved {role.toLowerCase()}s available.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-white">
                Date
              </label>

              <DateField
                type="date"
                required
                max={localDate()}
                value={form.date}
                disabled={saving}
                onChange={(event) =>
                  setForm({ ...form, date: event.target.value })
                }
                className="w-full rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-3 text-sm text-white outline-none focus:border-[#FF7417] [color-scheme:dark]"
              />
            </div>

            <div>
              <label className="mb-3 block text-sm font-semibold text-white">
                Status
              </label>

              <div className="grid grid-cols-2 gap-3">
                {["PRESENT", "ABSENT"].map((status) => (
                  <button data-compact-action
                    key={status}
                    type="button"
                    disabled={saving}
                    onClick={() => setForm({ ...form, status })}
                    className={`rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                      form.status === status
                        ? "border-[#FF7417] bg-[#FF7417]/10 text-[#FF7417]"
                        : "border-[#30343B] bg-[#25282D] text-white hover:bg-[#35383E]"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#30343B] pt-5">
              <button data-compact-action
                type="button"
                disabled={saving}
                onClick={() => setShowRecordModal(false)}
                className="rounded-lg border border-[#30343B] bg-[#25282D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#35383E]"
              ><IHActionX size={16} aria-hidden="true"/>
                Cancel
              </button>

              <button data-compact-action
                type="submit"
                disabled={saving || membersLoading || members.filter(m=>m.role===role).length === 0}
                className="flex items-center gap-2 rounded-lg bg-[#FF7417] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#E9650C] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}

                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historyId&&<AccountHistory id={historyId} onClose={()=>setHistoryId(null)}/>}
      {/* VIEW DETAILS MODAL */}
      {selectedRecord && (
        <Modal
          title="Attendance Details"
          subtitle="Recorded attendance information"
          onClose={() => setSelectedRecord(null)}
        >
          <div className="space-y-5 p-6">
            <div className="flex items-center gap-3">
              <Avatar name={selectedRecord.member?.name} />

              <div>
                <p className="font-semibold text-white">
                  {selectedRecord.member?.name || "Historical person"} <FormerLabel user={selectedRecord.member}/>
                </p>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {selectedRecord.member?.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-[#30343B] py-3">
              <span className="text-sm text-[#A1A1AA]">Date</span>

              <span className="text-sm font-medium text-white">
                {formatDate(selectedRecord.date)}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-[#30343B] py-3">
              <span className="text-sm text-[#A1A1AA]">Status</span>

              <StatusText status={selectedRecord.status} />
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-[#A1A1AA]">Marked By</span>

              <span className="text-sm font-medium text-white">
                <PersonName name={selectedRecord.markedBy?.name} compact/>
              </span>
            </div>

            {(selectedRecord.personId||selectedRecord.member?._id)&&<button data-compact-action type="button" className="ih-view-action w-full rounded-lg border border-[#30343B] bg-[#25282D] py-3 text-sm font-semibold text-white hover:border-[#FF7417]" onClick={()=>{setHistoryId(selectedRecord.personId||selectedRecord.member._id);setSelectedRecord(null)}}><IHActionEye size={16} aria-hidden="true"/>View full profile &amp; history</button>}
            <button data-compact-action
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="w-full rounded-lg bg-[#FF7417] py-3 text-sm font-semibold text-white hover:bg-[#E9650C]"
            ><IHActionX size={16} aria-hidden="true"/>
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
