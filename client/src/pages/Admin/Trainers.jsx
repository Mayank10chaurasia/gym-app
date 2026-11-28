import {Pagination} from "../../components/ui/HistoryUI";
import {ChevronLeft as IHActionChevronLeft,ChevronRight as IHActionChevronRight,X as IHActionX,Check as IHActionCheck,RefreshCw as IHActionRefreshCw,Archive as IHActionArchive} from "lucide-react";
import AccountHistory,{FormerLabel,isFormer} from "../../components/ui/AccountHistory";
import Dropdown from "../../components/ui/Dropdown";
import AccountStatus from "../../components/ui/AccountStatus";
import React, { useEffect, useState, useMemo } from "react";
import {
  Users,
  Mail,
  Dumbbell,
  AlertCircle,
  Search,
  RefreshCw,
  Loader2,
  Plus,
  Edit,
  Archive,
  Eye,
  UserCheck,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";

import api from "../../services/api";

// UI helpers
const inputClass =
  "w-full rounded-lg border border-[#30343B] bg-[#111317] px-4 py-3 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#FF7417] focus:ring-1 focus:ring-[#FF7417]/30";
const searchInputClass =
  "w-full rounded-lg border border-[#30343B] bg-white py-3 pl-11 pr-4 font-body text-sm text-[#111317] placeholder:text-[#71717A] outline-none transition-all duration-200 hover:border-[#FF7417]/60 focus:border-[#FF7417] focus:ring-2 focus:ring-[#FF7417]/25";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#E9650C] disabled:cursor-not-allowed disabled:opacity-50";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#35383E] disabled:cursor-not-allowed disabled:opacity-50";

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

function Avatar({ name }) {
  const initials = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-sm font-semibold text-white">
      {initials}
    </div>
  );
}

function trainerStatus(t) {
 if (isFormer(t)) return t.archiveSource==='SELF'?'Left Gym':'Former Trainer';
 if(t.hold?.active) return 'On Hold';
 if(t.active===false)return 'Inactive';
 if(t.approvalStatus==='REJECTED')return 'Rejected';
 if(t.approvalStatus==='PENDING')return 'Pending Approval';
 if(!t.emailVerified)return new Date(t.invitationExpires)>new Date()?'Invitation Pending':'Invitation Expired';
 return 'Active';
}
function StatusText({trainer:t}){
 if(isFormer(t))return <FormerLabel user={t}/>;
 const status=trainerStatus(t);
 const color=status==='Active'?'text-green-400':['Invitation Expired','Rejected'].includes(status)?'text-red-400':['On Hold','Inactive'].includes(status)?'text-amber-400':'text-[#FF7417]';
 return <span className={color+' whitespace-nowrap bg-transparent p-0 text-sm font-medium'}>{status}</span>
}

function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  error,
  footer,
  busy,
  icon: Icon,
  maxWidth = "max-w-lg",
}) {
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[90dvh] w-full ${maxWidth} flex-col overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24] font-body shadow-2xl`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#30343B] px-6 py-5">
          <div className="flex items-center gap-3">
            {Icon && (
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"
              >
                <Icon size={22} />
              </div>
            )}
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#FF7417]">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1 text-sm text-[#A1A1AA]">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-3">{children}</div>

        {(error || footer) && (
          <div className="shrink-0 space-y-3 border-t border-[#30343B] bg-[#181B20] px-6 py-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {footer && (
              <div className="flex items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [historyId,setHistoryId]=useState(null),[archiveFilter,setArchiveFilter]=useState("all");
  const [showDelete, setShowDelete] = useState(false);
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const displayed = trainers;
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Modal state
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [currentTrainer, setCurrentTrainer] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [assignMemberId, setAssignMemberId] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [originalMembers, setOriginalMembers] = useState([]);
  const locked = m => !!m.trainer && !isFormer(m.trainer) && String(m.trainer._id || m.trainer) !== String(currentTrainer?._id);
  const changed = assignMemberId.some(id => !originalMembers.includes(id)) || originalMembers.some(id => !assignMemberId.includes(id));
  const [submitting, setSubmitting] = useState(false);

  // Fetch trainers
  const fetchTrainers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/trainers",{params:{archive:"all"}});
      setTrainers(data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load trainers",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch approved members for assignment dropdown
  const fetchMembers = async (trainerId) => {
    setMembersLoading(true);
    setMembersError("");
    try {
      let page = 1,
        pages = 1,
        all = [];
      do {
        const { data } = await api.get("/admin/members", {
          params: { approvalStatus: "APPROVED", page, limit: 100 },
        });
        all.push(...(data.data.members || []));
        pages = data.data.pages;
        page++;
      } while (page <= pages);
      const eligible = all.filter(
          (m) =>
            m.emailVerified &&
            m.active === true &&
            !m.hold?.active &&
            !m.deletedAt,
        );
      setMembers(all.filter(m => eligible.includes(m) || String(m.trainer?._id || m.trainer) === String(trainerId)));
      if (typeof trainerId === "string") { const ids = all.filter(m => String(m.trainer?._id || m.trainer) === trainerId).map(m => m._id); setOriginalMembers(ids); setAssignMemberId(ids); }
    } catch (e) {
      setMembers([]);
      setMembersError(
        e.response?.data?.message || e.message || "Failed to load members",
      );
    } finally {
      setMembersLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
    fetchMembers();
  }, []);

  // CRUD operations
  const handleCreate = async () => {
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setModalError("Enter a name and valid email.");
      return;
    }
    setModalError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/admin/trainers", form);
      await fetchTrainers();
      setShowCreate(false);
      setSuccess(
        data.data?.emailSent
          ? "Trainer created and invitation sent."
          : "Account created; email failed. Use Resend Invitation.",
      );
      setForm({ name: "", email: "", phone: "" });
    } catch (e) {
      setModalError(e.response?.data?.message || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!currentTrainer) return;
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setModalError("Enter a name and valid email.");
      return;
    }
    setModalError("");
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
      };
      await api.patch(`/admin/trainers/${currentTrainer._id}`, payload);
      await fetchTrainers();
      setShowEdit(false);
      setSuccess("Trainer updated successfully.");
    } catch (e) {
      setModalError(e.response?.data?.message || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const [deleteReason,setDeleteReason]=useState("");
  const handleDelete = async () => {
    if (!currentTrainer || submitting) return;
    setSubmitting(true);
    setModalError("");
    try {
      const {data}=await api.delete(`/admin/trainers/${currentTrainer._id}`,{data:{reason:deleteReason}});
      setDeleteReason("");
      setShowDelete(false);
      setSuccess(data.message);
      await fetchTrainers();
    } catch (e) {
      setModalError(e.response?.data?.message || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async () => {
    if (!currentTrainer || !changed || submitting) return;
    setSubmitting(true); setModalError("");
    const adds = assignMemberId.filter(id => !originalMembers.includes(id));
    const removes = originalMembers.filter(id => !assignMemberId.includes(id));
    const results = await Promise.allSettled([...adds.map(memberId => api.post("/admin/assign-trainer", {memberId, trainerId:currentTrainer._id})), ...removes.map(memberId => api.post("/admin/unassign-trainer", {memberId, trainerId:currentTrainer._id}))]);
    await fetchTrainers(); await fetchMembers(String(currentTrainer._id));
    const failed = results.filter(r => r.status === "rejected");
    if (failed.length) setModalError(failed.map(r => r.reason?.response?.data?.message || r.reason?.message).join(" | "));
    else {setShowAssign(false); setSuccess("Assignments saved.");}
    setSubmitting(false);
  };

  const visibleMembers = members.filter((m) =>
    `${m.name || ""} ${m.email || ""}`
      .toLowerCase()
      .includes(memberSearch.trim().toLowerCase()),
  );

  // Filtering & pagination
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return displayed.filter(
      (t) => (archiveFilter==="all"||(archiveFilter==="former"&&isFormer(t))||(archiveFilter==="current"&&!isFormer(t))||archiveFilter===trainerStatus(t)) &&
        (!term || (t.name && t.name.toLowerCase().includes(term)) || (t.email && t.email.toLowerCase().includes(term))),
    );
  }, [displayed, search, archiveFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;

  useEffect(() => {
    setPage(1);
  }, [search,archiveFilter]);

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  // Statistics
  const stats = useMemo(() => {
    const total = displayed.filter(t=>!isFormer(t)).length;
    const former = displayed.filter(isFormer).length;
    const active = displayed.filter(
      (t) =>
        t.approvalStatus === "APPROVED" &&
        t.emailVerified &&
        t.active === true &&
        !t.hold?.active,
    ).length;
    const assigned = displayed.reduce(
      (sum, t) => sum + (t.assignedMembersCount || 0),
      0,
    );
    return { total, former, active, assigned };
  }, [displayed]);

  const modalFields = showEdit
    ? [
        ["name", "Full Name", "text"],
        ["email", "Email", "email"],
        ["phone", "Phone (optional)", "tel"],
      ]
    : [
        ["name", "Full Name", "text"],
        ["email", "Email", "email"],
        ["phone", "Phone (optional)", "tel"],
      ];

  return (
    <div className="min-h-screen bg-[#111317] p-6 font-body text-[#F5F5F5]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold text-white">
          Trainers Management
        </h1>
        <div className="flex flex-wrap gap-3">
          <button data-compact-action
            className={primaryButton}
            onClick={() => {
              setForm({ name: "", email: "", phone: "" });
              setModalError("");
              setSuccess("");
              setShowCreate(true);
            }}
          >
            <Plus size={18} className="mr-1 inline-block" /> Add Trainer
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Current Trainers"
          value={stats.total}
          icon={Dumbbell}
          loading={loading}
        />
        <StatCard
          title="Active Trainers"
          value={stats.active}
          icon={UserCheck}
          loading={loading}
        />
        <StatCard
          title="Assigned Members"
          value={stats.assigned}
          icon={Users}
          loading={loading}
        />
        <StatCard title="Former Trainers" value={stats.former} icon={Archive} loading={loading}/>
      </div>

      {historyId&&<AccountHistory id={historyId} onClose={()=>setHistoryId(null)}/>}
      {success && <p className="mb-4 text-green-400">{success}</p>}

      {/* Search & Refresh */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={19}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
          />
          <input
            type="search"
            placeholder="Search trainers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={searchInputClass}
          />
        </div>
        <Dropdown aria-label="Trainer account filter" className={inputClass+" lg:w-56"} value={archiveFilter} onChange={e=>setArchiveFilter(e.target.value)}><option value="all">All Trainers</option><option value="current">Current Trainers</option><option value="Active">Active</option><option value="On Hold">On Hold</option><option value="Inactive">Inactive</option><option value="Invitation Pending">Invitation Pending</option><option value="Invitation Expired">Invitation Expired</option><option value="former">Former Trainers</option><option value="Left Gym">Left Gym</option></Dropdown>
        <button data-compact-action
          className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
          onClick={fetchTrainers}
          disabled={loading}
        >
          <RefreshCw size={19} className={loading ? "animate-spin" : ""} />{" "}
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#30343B]">
        <div className="ih-table-scroll overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-[#1C1F24]">
              <tr className="text-sm font-semibold text-white">
                <th className="px-4 py-3">Trainer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Members Assigned</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#A1A1AA]">
                    <div className="inline-flex items-center gap-2">
                      <Loader2
                        size={24}
                        className="animate-spin text-[#FF7417]"
                      />
                      <span>Loading trainers...</span>
                    </div>
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-[#A1A1AA]">
                    No trainers found.
                  </td>
                </tr>
              ) : (
                paginated.map((t) => (
                  <tr
                    key={t._id}
                    className="border-t border-[#30343B] hover:bg-[#212429]"
                  >
                    <td className="px-4 py-3"><div className="flex w-max items-center gap-3 min-w-[145px]">
                      <Avatar name={t.name} />
                      <div>
                        <p className="whitespace-nowrap text-sm font-semibold text-white">
                          {t.name}
                        </p>
                        <p className="text-xs font-medium text-[#FF7417]">{t.role}</p>
                      </div></div>
                    </td>
                    <td className="px-4 py-3 text-sm text-white">{t.email}</td>
                    <td className="px-4 py-3 text-sm text-white">
                      {t.phone || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusText trainer={t} />
                      {!isFormer(t)&&!t.emailVerified && t.approvalStatus==="APPROVED" && (
                        <button data-compact-action
                          className={secondary}
                          disabled={submitting}
                          onClick={async () => {
                            setSubmitting(true);
                            try {
                              const { data } = await api.post(
                                `/admin/trainers/${t._id}/resend-invitation`,
                                {},
                              );
                              setSuccess(
                                data.data?.emailSent
                                  ? "Invitation sent."
                                  : data.data?.message ||
                                      "Invitation email failed.",
                              );
                              await fetchTrainers();
                            } catch (e) {
                              setError(e.response?.data?.message || e.message);
                            } finally {
                              setSubmitting(false);
                            }
                          }}
                        >
                          <Mail size={15}/> Resend Invitation
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-white">
                      {t.assignedMembersCount ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <div data-action-row className="flex flex-wrap gap-2">
                        <button data-compact-action type="button" onClick={()=>setHistoryId(t._id)} className={(secondary)+" ih-view-action"}><Eye size={16}/> View</button>
                        {!isFormer(t)&&<>
                          <button data-compact-action
                            className="flex items-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#E9650C] disabled:opacity-50"
                            disabled={
                              !t.emailVerified ||
                              t.active !== true ||
                              t.hold?.active ||
                              t.approvalStatus !== "APPROVED"
                            }
                            onClick={() => {
                              setCurrentTrainer(t);
                              setAssignMemberId([]);
                              setOriginalMembers([]);
                              setMemberSearch("");
                              setModalError("");
                              setSuccess("");
                              fetchMembers(String(t._id));
                              setShowAssign(true);
                            }}
                          >
                            <UserCheck size={17} /> Assign
                          </button>
                          <button data-compact-action
                            className="flex items-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#35383E] disabled:opacity-50"
                            onClick={() => {
                              setModalError("");
                              setSuccess("");
                              setCurrentTrainer(t);
                              setForm({
                                name: t.name,
                                email: t.email,
                                phone: t.phone || "",
                              });
                              setShowEdit(true);
                            }}
                          >
                            <Edit size={17} /> Edit
                          </button>
                          <button data-compact-action
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            onClick={() => {
                              setCurrentTrainer(t);
                              setModalError("");
                              setSuccess("");
                              setShowDelete(true);
                            }}
                          >
                            <Archive size={17} /> Archive
                          </button>
                        </>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} totalPages={totalPages} onChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} label="trainers"/></div>
      </div>

      {/* Modals */}
      <Modal
        open={showCreate || showEdit}
        title={showEdit ? "Edit Trainer" : "Add New Trainer"}
        subtitle={
          showEdit
            ? "Update trainer details."
            : "Create an account and send an invitation."
        }
        icon={showEdit ? Edit : Plus}
        busy={submitting}
        error={modalError}
        onClose={() => {
          if (!submitting) {
            setShowCreate(false);
            setShowEdit(false);
          }
        }}
        footer={
          <>
            <button data-compact-action
              className={secondary}
              disabled={submitting}
              onClick={() => {
                setShowCreate(false);
                setShowEdit(false);
              }}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>
            <button data-compact-action
              className={primaryButton}
              disabled={submitting}
              onClick={showEdit ? handleUpdate : handleCreate}
            ><IHActionCheck size={16} aria-hidden="true"/>
              {submitting
                ? "Saving..."
                : showEdit
                  ? "Save Changes"
                  : "Create & Invite"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {showEdit && <AccountStatus user={currentTrainer} onChange={async(status,reason)=>{try{const {data}=await api.patch(`/admin/trainers/${currentTrainer._id}/status`,{status,reason});setSuccess(data.message);setShowEdit(false);await fetchTrainers()}catch(e){setModalError(e.response?.data?.message||e.message)}}}/>}
          {modalFields.map(([key, label, type]) => (
            <label key={key} className="block">
              <span className="mb-2 block text-sm font-medium text-[#D4D4D8]">
                {label}
              </span>
              <input
                className={inputClass}
                type={type}
                value={form[key]}
                disabled={submitting || (showEdit && key === "email")}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
      </Modal>

      <Modal
        open={showAssign}
        title="Assign Members to Trainer"
        subtitle="Select multiple approved members to assign."
        icon={Users}
        busy={submitting}
        error={modalError || membersError}
        onClose={() => setShowAssign(false)}
        footer={
          <>
            <button data-compact-action
              className={secondary}
              disabled={submitting}
              onClick={() => setShowAssign(false)}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>
            <button data-compact-action
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              disabled={
                submitting ||
                membersLoading ||
                !!membersError ||
                !changed
              }
              onClick={handleAssign}
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Users size={17} />
              )}
              {submitting
                ? "Assigning..."
                : "Save Assignments"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-white">
              <Dumbbell size={30} />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-[#A1A1AA]">Selected Trainer</p>
              <p className="truncate text-[22px] font-semibold text-[#FF7417]">
                {currentTrainer?.name}
              </p>
              <p className="truncate text-xs text-[#A1A1AA]">
                <Mail size={14} className="mr-1 inline" />{currentTrainer?.email}
              </p>
            </div>
          </div>
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="search"
              aria-label="Search members"
              className={searchInputClass}
              placeholder="Search approved members..."
              value={memberSearch}
              disabled={submitting}
              onChange={(e) => setMemberSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-[#30343B] bg-[#25282D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#35383E] disabled:opacity-40"
                disabled={
                  submitting || membersLoading || !visibleMembers.length
                }
                onClick={() =>
                  setAssignMemberId((old) =>
                    Array.from(
                      new Set([...old, ...visibleMembers.filter(m => !locked(m)).map((m) => m._id)]),
                    ),
                  )
                }
              >
                Select All Available
              </button>
              <button
                type="button"
                className="rounded-lg border border-[#30343B] bg-[#25282D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#35383E] disabled:opacity-40"
                disabled={submitting || !assignMemberId.length}
                onClick={() => setAssignMemberId([])}
              >
                Clear
              </button>
            </div>
            <span className="text-xs font-semibold text-[#FF7417]">
              {assignMemberId.length} selected
            </span>
          </div>
          {membersLoading ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-[#30343B] bg-[#111317] p-8 text-sm text-[#A1A1AA]">
              <Loader2 size={22} className="animate-spin text-[#FF7417]" />
              Loading approved members...
            </div>
          ) : membersError ? (
            <button data-compact-action type="button" className={secondary} onClick={() => fetchMembers(String(currentTrainer._id))}><IHActionRefreshCw size={16} aria-hidden="true"/>
              Retry loading members
            </button>
          ) : (
            <div className="divide-y divide-[#30343B] overflow-hidden rounded-lg border border-[#30343B] bg-[#111317]">
              {!visibleMembers.length && (
                <p className="rounded-lg border border-[#30343B] bg-[#111317] py-8 text-center text-sm text-[#A1A1AA]">
                  {members.length
                    ? "No matching members found."
                    : "No approved members found."}
                </p>
              )}
              {visibleMembers.map((m) => {
                const selected = assignMemberId.includes(m._id);
                const isLocked = locked(m);
                return (
                  <label
                    key={m._id}
                    className={`flex items-center gap-3 p-3 transition-colors ${selected ? "bg-[#FF7417]/10" : "hover:bg-[#25282D]"} ${submitting || isLocked ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                  >
                    <input
                      type="checkbox" data-iron-check="true"
                      className="h-4 w-4 shrink-0 rounded !accent-[#FF7417]" style={{accentColor:"#FF7417"}}
                      checked={selected}
                      disabled={submitting || isLocked}
                      onChange={(e) =>
                        setAssignMemberId((old) =>
                          e.target.checked
                            ? [...old, m._id]
                            : old.filter((id) => id !== m._id),
                        )
                      }
                    />
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-sm font-semibold text-white">{(m.name || "M").split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {m.name}
                      </p>
                      <p className="truncate text-xs text-[#A1A1AA]">
                        <Mail size={13} className="mr-1 inline" />{m.email}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#A1A1AA]">
                        <UserCheck size={13} className="mr-1 inline" />Current trainer:{" "}
                        {m.trainer?.name ||
                          (m.trainer ? "Assigned" : "Unassigned")} <FormerLabel user={m.trainer}/>
                      </p>
                    </div>
                    {isLocked && <span className="text-xs text-[#A1A1AA]">Assigned · Locked</span>}
                  </label>
                );
              })}
            </div>
          )}

        </div>
      </Modal>

      <Modal
        open={showDelete}
        title="Archive Trainer"
        icon={Archive}
        busy={submitting}
        error={modalError}
        onClose={() => setShowDelete(false)}
        footer={
          <>
            <button data-compact-action
              className={secondary}
              disabled={submitting}
              onClick={() => setShowDelete(false)}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>
            <button data-compact-action
              className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              disabled={submitting}
              onClick={handleDelete}
            ><IHActionArchive size={16} aria-hidden="true"/>
              {submitting ? "Archiving..." : "Archive Trainer"}
            </button>
          </>
        }
      >
        <p className="text-sm text-[#D4D4D8]">
          Are you sure you want to archive{" "}
          <strong className="text-white">{currentTrainer?.name}</strong>? Their login will be disabled; their profile, attendance, salary and assignment history will be retained.
        </p>
        <textarea className={inputClass} value={deleteReason} onChange={e=>setDeleteReason(e.target.value)} placeholder="Optional reason for email"/>
      </Modal>

      {error && (
        <div className="mt-4 rounded border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}
