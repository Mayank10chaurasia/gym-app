import {PersonName} from "../../components/ui/PersonIdentity";
import {X as IHActionX,Archive as IHActionArchive,Check as IHActionCheck} from "lucide-react";
import AccountHistory,{FormerLabel,isFormer} from "../../components/ui/AccountHistory";
import ModalHeader from "../../components/ui/ModalHeader";
import Dropdown from "../../components/ui/Dropdown";
import AccountStatus from "../../components/ui/AccountStatus";
import React, { useEffect, useState } from "react";
import {
  Search,
  Loader2,
  Users,
  Activity,
  AlertCircle,
  RefreshCw,
  X,
  Eye,
  Edit,
  Archive,
} from "lucide-react";

import api from "../../services/api";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

// Initials avatar
function Avatar({ name }) {
  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7417] font-heading text-sm font-semibold text-white">
      {initials}
    </div>
  );
}

// Reusable modal
function Modal({ open, onClose, title, children }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24] shadow-2xl"
      >
        <ModalHeader title={title} description="Review or manage member information." icon={Users} onClose={onClose}/>
        <div className="min-h-0 overflow-y-auto p-5">
        {children}
        </div>
      </div>
    </div>
  );
}

// Dark modal inputs
const inputClass =
  "w-full rounded-lg border border-[#30343B] bg-[#111317] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#FF7417] focus:ring-1 focus:ring-[#FF7417]/30";

// White search input
const searchInputClass =
  "w-full rounded-lg border border-[#30343B] bg-white py-3 pl-11 pr-4 font-body text-sm text-[#111317] placeholder:text-[#71717A] outline-none transition-all duration-200 hover:border-[#FF7417]/60 focus:border-[#FF7417] focus:ring-2 focus:ring-[#FF7417]/25";

const primaryButton =
  "rounded-lg bg-[#FF7417] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#E9650C]";

function StatusText({ status }) {
  const normalizedStatus = String(status || "").toUpperCase();

  const colorClass =
    normalizedStatus === "APPROVED"
      ? "text-green-400"
      : normalizedStatus === "PENDING"
        ? "text-[#FF7417]"
        : normalizedStatus === "REJECTED"
          ? "text-red-400"
          : "text-[#A1A1AA]";

  return (
    <span className={`text-xs font-semibold ${colorClass}`}>
      {normalizedStatus || "—"}
    </span>
  );
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [historyId,setHistoryId]=useState(null);

  const [stats, setStats] = useState({
    totalMembers: "—",
    activeMemberships: "—",
    expiring: "—",
  });

  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedMember, setSelectedMember] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);

  // Fetch members
  const fetchMembers = async (requestedPage = 1, append = false) => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: requestedPage,
        limit: 20,
        search: search || undefined,
        archive: statusFilter==="FORMER"?"former":statusFilter?"current":"all",
        accountStatus: ["ACTIVE","INACTIVE"].includes(statusFilter)?statusFilter:undefined,
      };

      const { data } = await api.get("/admin/members", {
        params,
      });

      const result = data?.data || {};
      const newMembers = result.members || [];

      setMembers((previous) =>
        append ? [...previous, ...newMembers] : newMembers,
      );

      setPage(requestedPage);
      setTotalPages(result.pages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Unable to load members.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    setStatsLoading(true);

    try {
      const { data } = await api.get("/admin/members/stats");

      setStats(data?.data || {});
    } catch (err) {
      console.error("Failed to fetch member statistics:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers(1, false);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const [deleteTarget,setDeleteTarget]=useState(null);
  const [deleteReason,setDeleteReason]=useState("");
  const [actionMessage,setActionMessage]=useState("");
  const refresh = () => {
    fetchMembers(1, false);
    fetchStats();
  };

  // Open member details
  const openDetails = async (id, editing = false) => {
    try {
      const { data } = await api.get(`/admin/members/${id}`);

      const member = data?.data;

      if (!member) {
        throw new Error("Member details unavailable");
      }

      setSelectedMember(member);

      setEditData({
        name: member.name || member.fullName || "",
        email: member.email || "",
        phone: member.phone || "",
        approvalStatus: member.approvalStatus || "PENDING",
        accountStatus: member.accountStatus || "ACTIVE",
      });

      setEditMode(editing);
      setModalOpen(true);
    } catch (err) {
      alert(
        "Failed to load member details: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // Save member edits
  const handleEditSave = async () => {
    if (!selectedMember || saving) return;

    setSaving(true);

    try {
      await api.patch(`/admin/members/${selectedMember._id}`, editData);

      setModalOpen(false);
      setSelectedMember(null);
      refresh();
    } catch (err) {
      alert("Update failed: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  // Pagination
  const loadMore = () => {
    if (loading || page >= totalPages) return;

    fetchMembers(page + 1, true);
  };

  // Statistics card configuration
  const statCards = [
    {
      title: "Current Members",
      value: stats.totalMembers,
      icon: Users,
    },
    {
      title: "Active Memberships",
      value: stats.activeMemberships,
      icon: Activity,
    },
    {
      title: "Expiring (7 Days)",
      value: stats.expiring,
      icon: AlertCircle,
    },
    {title:"Former / Historical", value:stats.formerMembers, icon:Archive},
  ];

  return (
    <div className="min-h-screen space-y-6 bg-[#111317] p-6 font-body text-[#F5F5F5]">
      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold text-white">
            Member Management
          </h1>

          <p className="text-sm text-[#A1A1AA]">
            Manage your gym members, memberships, and training assignments.
          </p>
        </div>

        <button data-compact-action
          onClick={refresh}
          className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={19} />
          Refresh
        </button>
      </div>

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
              className="ih-stat-hover border border-[#30343B] bg-[#1C1F24]"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-heading text-lg font-semibold text-[#FF7417]">
                    {item.title}
                  </h2>

                  <div className="text-3xl font-bold text-[#F5F5F5]">
                    {statsLoading ? (
                      <Loader2
                        size={25}
                        className="animate-spin text-[#FF7417]"
                      />
                    ) : (
                      (item.value ?? "—")
                    )}
                  </div>
                </div>

                {/* WHITE OUTLINE ICON */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7417]/10">
                  <Icon
                    size={26}
                    strokeWidth={1.8}
                    color="#FFFFFF"
                    className="text-white"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={19}
            strokeWidth={2}
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-[#71717A]"
          />

          <input
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={searchInputClass}
          />
        </div>

        <Dropdown
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by account status"
          className="rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-3 text-sm text-white outline-none transition-colors hover:border-[#FF7417]/60 focus:border-[#FF7417]"
        >
          <option value="">All Members</option>
          <option value="CURRENT">Current Members</option>
          <option value="FORMER">Former / Historical</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </Dropdown>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* MEMBERS TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#30343B]">
        <div className="ih-table-scroll overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#1C1F24]">
              <tr className="text-sm font-semibold text-white">
                <th className="px-4 py-4">Member</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Trainer</th>
                <th className="px-4 py-4">Joined</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {members.map((member) => {
                const memberName =
                  member.name || member.fullName || "Unknown Member";

                return (
                  <tr
                    key={member._id}
                    className="border-t border-[#30343B] transition-colors hover:bg-[#212429]"
                  >
                    {/* MEMBER */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={memberName} />

                        <div className="min-w-0">
                          <div className="whitespace-nowrap font-body text-sm font-semibold text-[#F5F5F5]">
                            {memberName}
                          </div>

                          <div className="mt-1 text-xs text-[#A1A1AA]">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>


                    {/* APPROVAL STATUS - TEXT ONLY */}
                    <td className="px-4 py-3">
                      {isFormer(member)?<FormerLabel user={member}/>:member.hold?.active || member.active===false ? <span className="text-amber-400">On Hold</span> : member.emailVerified !== true ? <span className="text-amber-400 text-xs">Email Unverified</span> : member.approvalStatus === "APPROVED" && member.active === true ? <span className="text-green-400 text-xs font-semibold">Active</span> : <StatusText status={member.approvalStatus} />}
                    </td>

                    {/* TRAINER */}
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-[#A1A1AA]">
                      <PersonName name={member.trainer?.name} compact/> <FormerLabel user={member.trainer}/>
                    </td>

                    {/* JOINED */}
                    <td className="px-4 py-3 text-sm text-[#A1A1AA]">
                      {member.createdAt
                        ? new Date(member.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-3">
                      <div data-action-row className="flex items-center gap-2">
                        <button data-compact-action
                          type="button"
                          onClick={() => setHistoryId(member._id)}
                          className="flex items-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#E9650C] disabled:opacity-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        {!isFormer(member)&&<>
                        <button data-compact-action
                          type="button"
                          onClick={() => openDetails(member._id, true)}
                          className="flex items-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#35383E] disabled:opacity-50"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                        <button data-compact-action type="button" className="rounded-lg bg-red-600 px-4 py-2.5 text-white" onClick={()=>{setDeleteTarget(member);setDeleteReason("")}}><Archive size={16}/> Archive</button></>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex justify-center border-t border-[#30343B] py-8">
            <Loader2 size={28} className="animate-spin text-[#FF7417]" />
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && members.length === 0 && (
          <div className="py-12 text-center text-sm text-[#A1A1AA]">
            No members found.
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {!loading && page < totalPages && (
        <div className="flex justify-center">
          <Button data-compact-action onClick={loadMore} className={primaryButton}>
            Load More
          </Button>
        </div>
      )}

      {actionMessage && <p role="status" className="my-3 text-sm text-white">{actionMessage}</p>}
      {historyId&&<AccountHistory id={historyId} onClose={()=>setHistoryId(null)}/>}
      <Modal open={!!deleteTarget} onClose={()=>setDeleteTarget(null)} title="Archive Member"><p className="text-sm text-white">Archive {deleteTarget?.name}? Login access will end. Their profile, attendance, memberships and financial records will remain available.</p><textarea className={inputClass} value={deleteReason} onChange={e=>setDeleteReason(e.target.value)} placeholder="Optional reason for email"/><div className="mt-4 flex justify-end gap-2"><button data-compact-action className="rounded-lg bg-[#25282D] px-4 py-2" onClick={()=>setDeleteTarget(null)}><IHActionX size={16} aria-hidden="true"/>Cancel</button><button data-compact-action disabled={saving} className="rounded-lg bg-red-600 px-4 py-2 text-white" onClick={async()=>{setSaving(true);try{const {data}=await api.delete(`/admin/members/${deleteTarget._id}`,{data:{reason:deleteReason}});setActionMessage(data.message);setDeleteTarget(null);refresh()}catch(e){setActionMessage(e.response?.data?.message||e.message)}finally{setSaving(false)}}}><IHActionArchive size={16} aria-hidden="true"/>Archive Member</button></div></Modal>
      {/* VIEW / EDIT MODAL */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editMode ? "Edit Member" : "Member Details"}
      >
        {selectedMember &&
          (editMode ? (
            <div className="space-y-4">
              {[
                ["Name", "name"],
                ["Email", "email"],
                ["Phone", "phone"],
              ].map(([label, field]) => (
                <div key={field}>
                  <label className="mb-2 block text-sm text-[#A1A1AA]">
                    {label}
                  </label>

                  <input
                    type="text"
                    readOnly={field === "email"}
                    value={editData[field] || ""}
                    onChange={(e) =>
                      setEditData((prev) => ({
                        ...prev,
                        [field]: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              ))}

              <AccountStatus user={selectedMember} onChange={async(status,reason)=>{try{const {data}=await api.patch(`/admin/members/${selectedMember._id}/status`,{status,reason});setActionMessage(data.message);setModalOpen(false);refresh()}catch(e){setActionMessage(e.response?.data?.message||e.message)}}}/>
              <div className="flex gap-3 pt-3">
                <Button data-compact-action
                  onClick={handleEditSave}
                  disabled={saving}
                  className={primaryButton}
                ><IHActionCheck size={16} aria-hidden="true"/>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>

                <Button data-compact-action
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg bg-[#30343B] px-4 py-2 text-white"
                ><IHActionX size={16} aria-hidden="true"/>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3 border-b border-[#30343B] pb-4">
                <Avatar name={selectedMember.name || selectedMember.fullName} />

                <div>
                  <div className="font-semibold text-white">
                    {selectedMember.name || selectedMember.fullName}
                  </div>

                  <div className="text-[#A1A1AA]">{selectedMember.email}</div>
                </div>
              </div>

              <p>
                <span className="text-[#A1A1AA]">Phone: </span>
                {selectedMember.phone || "—"}
              </p>

              <p>
                <span className="text-[#A1A1AA]">Joined: </span>
                {selectedMember.createdAt
                  ? new Date(selectedMember.createdAt).toLocaleDateString()
                  : "—"}
              </p>

              <p>
                <span className="text-[#A1A1AA]">Plan: </span>
                {selectedMember.membership?.planName || selectedMember.membership?.plan?.name || "No Membership Assigned"}
              </p>

              <div className="space-y-2"><h3 className="font-semibold text-[#FF7417]">Assigned Workouts</h3>{(selectedMember.workouts||[]).filter(a=>a.workout).map(a=><p key={a._id}>{a.workout.name}</p>)}{!selectedMember.workouts?.length&&<p>No workouts assigned</p>}<h3 className="font-semibold text-[#FF7417]">Assigned Diet Plans</h3>{(selectedMember.diets||[]).filter(a=>a.dietPlan).map(a=><p key={a._id}>{a.dietPlan.name}</p>)}{!selectedMember.diets?.length&&<p>No diet plans assigned</p>}</div><div className="space-y-2"><h3 className="font-semibold text-[#FF7417]">Membership History</h3>{(selectedMember.membershipHistory||[]).map(m=><div key={m._id} className="rounded-lg border border-[#30343B] p-3"><p className="font-semibold">{m.planName||m.plan?.name||"Membership"}</p><p>{m.startDate?.slice(0,10)} – {m.expiryDate?.slice(0,10)}</p><p>₹{m.amount} · {m.status==='INACTIVE'?'Cancelled':new Date(m.startDate)>new Date()?'Upcoming':new Date(m.expiryDate)<=new Date()?'Expired':'Active'}</p><p>Remaining: {m.status==='INACTIVE'?0:Math.max(0,Math.ceil((new Date(m.expiryDate)-Date.now())/86400000))} days</p></div>)}</div>
              <p>
                <span className="text-[#A1A1AA]">Trainer: </span>
                <PersonName name={selectedMember.trainer?.name} compact/>
              </p>

              <p>
                <span className="text-[#A1A1AA]">Approval Status: </span>
                <StatusText status={selectedMember.approvalStatus} />
              </p>
            </div>
          ))}
      </Modal>
    </div>
  );
}
