import {X as IHClose,Trash2 as IHRemove,Check as IHSave} from "lucide-react";
import {Plus as IHActionPlus} from "lucide-react";
import Dropdown from "../../components/ui/Dropdown";
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  Search,
  Copy,
  Plus,
  Edit,
  Eye,
  Trash2,
  Users,
  ListFilter,
  ChevronDown,
  ClipboardList,
  Target,
  Utensils,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  RefreshCw,
} from "lucide-react";

import {Pagination} from "../../components/ui/HistoryUI";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import api from "../../services/api";

const inputClass =
  "w-full rounded-lg border border-[#30343B] bg-[#111317] px-3 py-3 text-sm text-white outline-none placeholder:text-[#71717A] focus:border-[#FF7417]";

const whiteInputClass =
  "h-11 w-full rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-[#18181B] outline-none focus:border-[#FF7417] focus:ring-2 focus:ring-[#FF7417]/20";

const emptyPlan = () => ({
  name: "",
  description: "",
  goal: "",
  dailyNutritionTargets: "",
  meals: [],
});

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || "");
};

const getName = (member) =>
  member?.name || member?.fullName || "Unknown Member";

const nutrientFields = [["calories","Calories","kcal","minCalories","maxCalories"],["protein","Protein","g","minProtein","maxProtein"],["carbs","Carbohydrates","g","carbs"],["fat","Fats","g","fat"],["fiber","Fiber","g","fiber"],["sugar","Sugar","g"]];
function nutrientTotal(plan, key) {
  const meals = plan.meals || [];
  const values = meals.map(m => m[key]).filter(v => v != null && v !== "" && Number.isFinite(Number(v)));
  return {value: values.length ? values.reduce((a,b)=>a+Number(b),0) : null, complete: meals.length > 0 && values.length === meals.length};
}
function nutrientText(plan,key,unit) {
  const t = nutrientTotal(plan,key);
  return t.value === null ? "Not specified" : `${Number(t.value.toFixed(2))} ${unit}${t.complete ? "" : " (partial)"}`;
}
const targetDefs=[['minCalories','Minimum calories','kcal'],['maxCalories','Maximum calories','kcal'],['minProtein','Minimum protein','g'],['maxProtein','Maximum protein','g'],['carbs','Carbohydrates','g'],['fat','Fats','g'],['fiber','Fiber','g'],['water','Water','L']];
const mealDefs=nutrientFields.map(([key,name,unit])=>[key,name,unit]);
function NutritionEditor({data={},defs,onChange}) {
 const [adding,setAdding]=useState(false),[name,setName]=useState(''),[unit,setUnit]=useState(''),[kind,setKind]=useState('number');
 const custom=data.customFields||[], hidden=data.hiddenFields||[];
 const change=(i,patch)=>onChange({...data,customFields:custom.map((f,j)=>j===i?{...f,...patch}:f)});
 return <div className="space-y-3"><div className="grid gap-3 sm:grid-cols-2">{defs.filter(([k])=>!hidden.includes(k)).map(([k,label,u])=><div key={k}><div className="flex justify-between"><label>{label} ({u})</label><button type="button" aria-label={'Remove '+label} className="text-red-400" onClick={()=>onChange({...data,[k]:null,hiddenFields:[...hidden,k]})}>×</button></div><input aria-label={label} className={inputClass} type="number" min="0" step="any" value={data[k]??''} onChange={e=>onChange({...data,[k]:e.target.value===''?null:Number(e.target.value)})}/></div>)}{custom.map((f,i)=><div key={i} className="space-y-1"><div className="flex gap-2"><input aria-label="Field name" className={inputClass} value={f.name} onChange={e=>change(i,{name:e.target.value})}/><button type="button" aria-label="Remove field" className="text-red-400" onClick={()=>onChange({...data,customFields:custom.filter((_,j)=>j!==i)})}>×</button></div><input aria-label="Unit" className={inputClass} value={f.unit||''} onChange={e=>change(i,{unit:e.target.value})} placeholder="Unit (optional)"/><input aria-label={f.name+' value'} className={inputClass} type={f.type==='number'?'number':'text'} min="0" step="any" value={f.value??''} onChange={e=>change(i,{value:e.target.value===''?null:f.type==='number'?Number(e.target.value):e.target.value})}/></div>)}</div>{hidden.length>0&&<div className="flex flex-wrap gap-2">{defs.filter(([k])=>hidden.includes(k)).map(([k,n])=><button key={k} type="button" className="text-sm text-[#FF7417]" onClick={()=>onChange({...data,hiddenFields:hidden.filter(x=>x!==k)})}>+ Restore {n}</button>)}</div>}<button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF7417] hover:underline" onClick={()=>setAdding(!adding)}><Plus size={16}/> Add New Field</button>{adding&&<div className="space-y-2 rounded-lg border border-[#30343B] p-3"><input className={inputClass} placeholder="Field name" value={name} onChange={e=>setName(e.target.value)}/><input className={inputClass} placeholder="Unit (optional)" value={unit} onChange={e=>setUnit(e.target.value)}/><Dropdown className={inputClass} value={kind} onChange={e=>setKind(e.target.value)}><option value="number">Number</option><option value="text">Text</option></Dropdown><button data-compact-action type="button" className="rounded-lg bg-[#FF7417] px-4 py-2 text-white" disabled={!name.trim()||[...custom.map(f=>f.name),...defs.map(d=>d[1])].some(n=>n.trim().toLowerCase()===name.trim().toLowerCase())} onClick={()=>{onChange({...data,customFields:[...custom,{name:name.trim(),unit:unit.trim(),type:kind,value:null}]});setName('');setUnit('');setAdding(false)}}><IHActionPlus size={16} aria-hidden="true"/>Add Field</button></div>}</div>;
}
function CustomValues({fields=[]}) {return <div className="space-y-1">{fields.map((f,i)=><p key={i} className="text-sm text-zinc-300">{f.name}: {f.value??'Not specified'} {f.unit}</p>)}</div>}
function CustomTotals({plan}) {const totals=new Map();for(const meal of plan.meals||[]){const seen=new Set();for(const f of meal.customFields||[]){if(f.type!=='number'||f.value==null||f.value===''||!Number.isFinite(Number(f.value)))continue;const k=f.name.trim().toLowerCase()+'|'+(f.unit||'').trim().toLowerCase();if(seen.has(k))continue;seen.add(k);const t=totals.get(k)||{name:f.name,unit:f.unit,total:0,count:0};t.total+=Number(f.value);t.count++;totals.set(k,t)}}return <div className="space-y-2"><CustomValues fields={plan.nutritionTargets?.customFields}/>{[...totals.values()].map((t,i)=><p key={i}>{t.name}: {Number(t.total.toFixed(2))} {t.unit}{t.count!==(plan.meals||[]).length?' (partial)':''}</p>)}</div>}
function NutritionSummary({plan}) {
  return <section className="rounded-lg border border-[#30343B] p-4 space-y-3"><h3 className="font-semibold text-[#FF7417]">Daily Nutrition Summary</h3><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{nutrientFields.map(([key,label,unit,min,max])=>{
    const t=nutrientTotal(plan,key), low=plan.nutritionTargets?.[min], high=plan.nutritionTargets?.[max];
    const warning=t.value!==null && high!=null && t.value>high ? "Above maximum" : t.complete && low!=null && t.value<low ? "Below target" : null;
    return <div key={key} className="rounded-lg bg-[#111317] p-3"><p className="text-sm text-[#A1A1AA]">{label}</p><p className="font-semibold text-white">{nutrientText(plan,key,unit)}</p>{(low!=null||high!=null)&&<p className="text-xs text-[#A1A1AA]">Target: {low!=null?`≥ ${low}`:""} {high!=null?`≤ ${high}`:""} {unit}</p>}{warning&&<p className="text-xs text-amber-400">{warning}</p>}</div>;
  })}</div><CustomTotals plan={plan}/><p className="text-xs text-[#A1A1AA]">Partial totals exclude meals with missing values. Water target: {plan.nutritionTargets?.water == null ? "Not specified" : `${plan.nutritionTargets.water} L`}</p></section>;
}

function Modal({ children, onClose, maxWidth = "max-w-2xl" }) {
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
        className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-xl border border-[#30343B] bg-[#1C1F24] p-6 shadow-2xl`}
      >
        {children}
      </div>
    </div>
  );
}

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

function Message({ type, children, onClose }) {
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-5 flex items-start gap-3 rounded-lg border p-4 text-sm ${
        isError
          ? "border-red-500/30 bg-red-500/10 text-red-400"
          : "border-green-500/30 bg-green-500/10 text-green-400"
      }`}
    >
      {isError ? (
        <AlertCircle size={19} className="shrink-0" />
      ) : (
        <CheckCircle2 size={19} className="shrink-0" />
      )}

      <span className="flex-1">{children}</span>

      <button type="button" onClick={onClose} aria-label="Dismiss message">
        <X size={17} />
      </button>
    </div>
  );
}

export default function DietPlans({ portal = "admin" } = {}) {
  const endpoint = path => `/${portal}/${path}`;
  const [dietPlans, setDietPlans] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignmentsError, setAssignmentsError] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [goalFilter, setGoalFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [currentPlan, setCurrentPlan] = useState(null);
  const [saving, setSaving] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignMembers, setAssignMembers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");

  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [viewAssignedPlan, setViewAssignedPlan] = useState(null);

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get(endpoint("diet-plans"));

      setDietPlans(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load diet plans.",
      );
    } finally {
      setLoading(false);
    }
  }, [portal]);

  const fetchAssignments = useCallback(async () => {
    try {
      setAssignmentsLoading(true);
      setAssignmentsError("");

      const { data } = await api.get(endpoint("diet-assignments"));

      const records = Array.isArray(data?.data) ? data.data : [];
      setAssignments(records);
      return records;
    } catch (err) {
      setAssignmentsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load diet assignments.",
      );
    } finally {
      setAssignmentsLoading(false);
    }
  }, [portal]);

  useEffect(() => {
    fetchPlans();
    fetchAssignments();
  }, [fetchPlans, fetchAssignments]);

  const fetchMembers = useCallback(async () => {
    try {
      setMembersLoading(true);
      setMembersError("");

      const allMembers = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const { data } = await api.get(endpoint("members"), {
          params: {
            page: currentPage,
            limit: 100,
          },
        });

        const payload = data?.data;

        const records = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.members)
            ? payload.members
            : [];

        allMembers.push(...records);

        totalPages = Number(payload?.pages || 1);
        currentPage += 1;
      } while (currentPage <= totalPages);

      const approvedMembers = allMembers.filter(
        (member) =>
          member.role === "MEMBER" && member.approvalStatus === "APPROVED" && member.emailVerified && member.active !== false && !member.hold?.active,
      );

      setAssignMembers(approvedMembers);
    } catch (err) {
      setMembersError(
        err.response?.data?.message || err.message || "Unable to load members.",
      );
      setAssignMembers([]);
    } finally {
      setMembersLoading(false);
    }
  }, [portal]);

  useEffect(() => {
    if (assignOpen) fetchMembers();
  }, [assignOpen, fetchMembers]);

  // Only ACTIVE assignments prevent reassignment.
  const activeAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.status === "ACTIVE"),
    [assignments],
  );

  const getPlanAssignments = useCallback(
    (planId) =>
      activeAssignments.filter(
        (assignment) => getId(assignment.dietPlan) === String(planId),
      ),
    [activeAssignments],
  );

  const assignedMemberIds = useMemo(() => {
    if (!currentPlan?._id) return new Set();

    return new Set(
      getPlanAssignments(currentPlan._id)
        .map((assignment) => getId(assignment.member))
        .filter(Boolean),
    );
  }, [currentPlan, getPlanAssignments]);

  const totalPlans = dietPlans.length;

  const uniqueGoals = new Set(
    dietPlans.map((plan) => plan.goal).filter(Boolean),
  ).size;

  const totalMeals = dietPlans.reduce(
    (sum, plan) => sum + (plan.meals?.length || 0),
    0,
  );

  const stats = [
    {
      label: "Total Plans",
      value: totalPlans,
      icon: ClipboardList,
    },
    {
      label: "Goals Defined",
      value: uniqueGoals,
      icon: Target,
    },
    {
      label: "Total Meals",
      value: totalMeals,
      icon: Utensils,
    },
  ];

  const filtered = useMemo(
    () =>
      dietPlans.filter((plan) => {
        const matchesSearch = String(plan.name || "")
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesGoal = goalFilter ? plan.goal === goalFilter : true;

        return matchesSearch && matchesGoal;
      }),
    [dietPlans, search, goalFilter],
  );

  const pageCount = Math.max(1,Math.ceil(filtered.length / pageSize));

  const currentPage=Math.min(page,pageCount);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const availableGoals = Array.from(
    new Set(dietPlans.map((plan) => plan.goal).filter(Boolean)),
  );

  const visibleMembers = useMemo(() => {
    const term = memberSearch.trim().toLowerCase();

    return assignMembers.filter((member) => {
      const name = getName(member).toLowerCase();
      const email = String(member.email || "").toLowerCase();

      return !term || name.includes(term) || email.includes(term);
    });
  }, [assignMembers, memberSearch]);

  const eligibleVisibleMembers = visibleMembers.filter(
    (member) => true,
  );

  const allVisibleSelected =
    eligibleVisibleMembers.length > 0 &&
    eligibleVisibleMembers.every((member) =>
      selectedMembers.includes(getId(member)),
    );

  const toggleMember = (memberId) => {


    setSelectedMembers((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId],
    );
  };

  const toggleSelectAll = () => {
    const ids = eligibleVisibleMembers.map((member) => getId(member));

    setSelectedMembers((previous) =>
      allVisibleSelected
        ? previous.filter((id) => !ids.includes(id))
        : Array.from(new Set([...previous, ...ids])),
    );
  };

  const openCreate = () => {
    setModalMode("create");
    setCurrentPlan(emptyPlan());
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setModalMode("edit");
    setCurrentPlan({
      ...plan,
      meals: Array.isArray(plan.meals) ? plan.meals : [],
    });
    setModalOpen(true);
  };

  const openDuplicate = (plan) => {
    const {name,description,goal,dailyNutritionTargets,nutritionTargets,meals} = plan;
    setCurrentPlan({name: `${name} (Copy)`,description,goal,dailyNutritionTargets,nutritionTargets,meals:(meals||[]).map(({_id,...meal})=>({...meal,foodItems:(meal.foodItems||[]).map(({_id,...item})=>item)}))});
    setModalMode("create"); setModalOpen(true);
  };

  const openView = (plan) => {
    setModalMode("view");
    setCurrentPlan({ ...plan });
    setModalOpen(true);
  };

  const openAssign = async (plan) => {
    setCurrentPlan(plan);
    setSelectedMembers([]);
    setMemberSearch("");
    setMembersError("");
    setAssignOpen(true);
    const records = await fetchAssignments();
    if (records) setSelectedMembers(records.filter(a => a.status === "ACTIVE" && getId(a.dietPlan) === String(plan._id)).map(a => getId(a.member)).filter(Boolean));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!currentPlan?.name?.trim()) {
      setError("Diet plan name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (modalMode === "create") {
        const { data } = await api.post(endpoint("diet-plans"), currentPlan);

        if (data?.data) {
          setDietPlans((previous) => [...previous, data.data]);
        }

        setSuccess("Diet plan created successfully.");
      } else {
        const { data } = await api.patch(
          endpoint(`diet-plans/${currentPlan._id}`),
          currentPlan,
        );

        if (data?.data) {
          setDietPlans((previous) =>
            previous.map((plan) =>
              plan._id === currentPlan._id ? data.data : plan,
            ),
          );
        }

        setSuccess("Diet plan updated successfully.");
      }

      setModalOpen(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save diet plan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete diet plan "${plan.name}"?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(endpoint(`diet-plans/${plan._id}`));

      setDietPlans((previous) =>
        previous.filter((item) => item._id !== plan._id),
      );

      setAssignments((previous) =>
        previous.filter(
          (assignment) => getId(assignment.dietPlan) !== String(plan._id),
        ),
      );

      setSuccess("Diet plan deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete diet plan.",
      );
    }
  };

  const handleAssign = async (event) => {
    event.preventDefault();
    if (!currentPlan?._id || assignmentsError || assignmentsLoading || membersLoading || assigning) return;
    const adds = selectedMembers.filter(id => !assignedMemberIds.has(id));
    const removes = [...assignedMemberIds].filter(id => !selectedMembers.includes(id));
    setAssigning(true); setMembersError("");
    const results = await Promise.allSettled([...adds.map(memberId => api.post(endpoint("assign-diet"), {memberId,dietPlanId:currentPlan._id})), ...removes.map(memberId => api.post(endpoint("unassign-diet"), {memberId,dietPlanId:currentPlan._id}))]);
    const records = await fetchAssignments();
    setAssigning(false);
    const failed = results.filter(r => r.status === "rejected");
    if (failed.length) { if(records) setSelectedMembers(records.filter(a => a.status === "ACTIVE" && getId(a.dietPlan) === String(currentPlan._id)).map(a => getId(a.member)).filter(Boolean)); setMembersError(failed.map(r => r.reason?.response?.data?.message || r.reason?.message).join(" | ")); }
    else {setAssignOpen(false);setSelectedMembers([]);setSuccess("Diet assignments saved.");}
  };

  const addMeal = () => {
    setCurrentPlan((previous) => ({
      ...previous,
      meals: [
        ...(previous.meals || []),
        {
          name: "",
          time: "",
          foodItems: [],
        },
      ],
    }));
  };

  const updateMeal = (index, field, value) => {
    setCurrentPlan((previous) => {
      const updatedMeals = [...(previous.meals || [])];

      updatedMeals[index] = {
        ...updatedMeals[index],
        [field]: value,
      };

      return {
        ...previous,
        meals: updatedMeals,
      };
    });
  };

  const removeMeal = (index) => {
    setCurrentPlan((previous) => ({
      ...previous,
      meals: (previous.meals || []).filter((_, i) => i !== index),
    }));
  };

  const closeAssignment = () => {
    if (!assigning) setAssignOpen(false);
  };

  const assignedForViewedPlan = viewAssignedPlan
    ? getPlanAssignments(viewAssignedPlan._id)
    : [];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-[#111317] text-white">
        <Loader2 size={24} className="animate-spin text-[#FF7417]" />
        Loading diet plans...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111317] p-6 font-body text-[#F5F5F5]">
      {/* HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">
            Diet Plans
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Create, manage and assign nutrition plans to gym members.
          </p>
        </div>

        <button data-compact-action
          type="button"
          onClick={() => {
            fetchPlans();
            fetchAssignments();
          }}
          className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={19} />
          Refresh
        </button>
      </div>

      {error && (
        <Message type="error" onClose={() => setError("")}>
          {error}
        </Message>
      )}

      {success && (
        <Message type="success" onClose={() => setSuccess("")}>
          {success}
        </Message>
      )}

      {assignmentsError && (
        <Message type="error" onClose={() => setAssignmentsError("")}>
          {assignmentsError}
        </Message>
      )}

      {/* STATISTICS */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card
            key={label}
            className="ih-stat-hover border border-[#30343B] bg-[#1C1F24] p-5"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-heading text-lg font-semibold text-[#FF7417]">
                  {label}
                </h3>
                <p className="mt-2 text-3xl font-bold text-white">{value}</p>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7417]/10">
                <Icon size={26} strokeWidth={1.8} className="text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* SEARCH AND FILTER */}
      <div className="mb-5 flex flex-col gap-5 md:flex-row md:items-center">
        <div className="relative w-full md:w-1/3">
          <Search
            size={19}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />
          <input
            type="search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className={`${whiteInputClass} pl-10 pr-4`}
          />
        </div>

        <div className="relative w-full md:w-1/4">
          <ListFilter
            size={19}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />

          <Dropdown
            value={goalFilter}
            onChange={(event) => {
              setGoalFilter(event.target.value);
              setPage(1);
            }}
            className={`${whiteInputClass} appearance-none pl-10 pr-10`}
          >
            <option value="">All Goals</option>
            {availableGoals.map((goal) => (
              <option key={goal} value={goal}>
                {goal}
              </option>
            ))}
          </Dropdown>

          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B]"
          />
        </div>

        <Button data-compact-action
          onClick={openCreate}
          className="flex h-11 items-center justify-center bg-[#FF7417] hover:bg-[#FF8F3C]"
        >
          <Plus size={18} className="mr-2" />
          Create New
        </Button>
      </div>

      {/* TABLE */}
      <Card className="ih-table-scroll overflow-x-auto bg-[#1C1F24]">
        <table className="w-full table-auto text-left">
          <thead className="bg-[#15171B] text-sm text-white">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Goal</th>
              <th className="p-3">Calories</th><th className="p-3">Protein</th>
              <th className="p-3">Meals</th>
              <th className="p-3">Assigned Members</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginated.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-8 text-center text-sm text-[#A1A1AA]"
                >
                  No diet plans found.
                </td>
              </tr>
            )}

            {paginated.map((plan) => {
              const assigned = getPlanAssignments(plan._id);
              const uniqueCount = new Set(
                assigned.map((item) => getId(item.member)),
              ).size;

              return (
                <tr
                  key={plan._id}
                  className="border-b border-[#30343B] transition-colors hover:bg-[#212429]"
                >
                  <td className="p-3 font-medium text-white"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#30343B] bg-[#25282D]"><Utensils size={18}/></span>{plan.name}</div></td>

                  <td className="p-3 text-sm text-[#D4D4D8]">
                    {plan.goal || "—"}
                  </td>

                  <td className="p-3 text-sm">{nutrientText(plan,"calories","kcal")}</td><td className="p-3 text-sm">{nutrientText(plan,"protein","g")}</td>
                  <td className="p-3 text-sm text-[#D4D4D8]">
                    {plan.meals?.length || 0}
                  </td>

                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => {
                        setViewAssignedPlan(plan);
                        fetchAssignments();
                      }}
                      disabled={assignmentsLoading || !!assignmentsError}
                      className="inline-flex whitespace-nowrap items-center gap-2 text-sm font-semibold text-[#FF7417] hover:underline disabled:opacity-50"
                    >
                      <Users size={16} />
                      {assignmentsLoading
                        ? "Loading..."
                        : assignmentsError
                          ? "Unavailable"
                          : `${uniqueCount} ${uniqueCount===1?"Member":"Members"}`}
                    </button>
                  </td>

                  <td className="p-3">
                    <div data-action-row className="flex items-center gap-2">
 {[[Eye,'View diet plan',()=>openView(plan),'bg-[#FF7417] hover:bg-[#E9650C]'],[Edit,'Edit diet plan',()=>openEdit(plan),'bg-[#25282D] hover:bg-[#30343B]'],[Copy,'Duplicate diet plan',()=>openDuplicate(plan),'bg-blue-600 hover:bg-blue-700'],[Trash2,'Delete diet plan',()=>handleDelete(plan),'bg-red-600 hover:bg-red-700'],[Users,'Assign to members',()=>openAssign(plan),'bg-green-600 hover:bg-green-700']].map(([Icon,label,fn,cls])=><button key={label} type="button" title={label} aria-label={label} onClick={fn} className={'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#30343B] text-white '+cls}><Icon size={17}/></button>)}
 </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* PAGINATION */}
      <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} total={filtered.length} pageSize={pageSize} label="diet plans"/>
      {/* CREATE / EDIT */}
      {modalOpen && modalMode !== "view" && currentPlan && (
        <Modal
          onClose={() => {
            if (!saving) setModalOpen(false);
          }}
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#30343B] pb-5">
            <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><Utensils size={22} strokeWidth={1.8} /></div><h2 className="font-body text-xl font-semibold text-[#FF7417]">
              {modalMode === "create" ? "Create Diet Plan" : "Edit Diet Plan"}
            </h2></div>

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="text-[#A1A1AA] hover:text-white"
            >
              <X size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-white">
                  Plan Name
                </label>

                <input
                  required
                  placeholder="Enter diet plan name"
                  value={currentPlan.name || ""}
                  onChange={(event) =>
                    setCurrentPlan({
                      ...currentPlan,
                      name: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">
                  Goal
                </label>

                <input
                  placeholder="e.g. Weight Loss"
                  value={currentPlan.goal || ""}
                  onChange={(event) =>
                    setCurrentPlan({
                      ...currentPlan,
                      goal: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">
                  Description
                </label>

                <textarea
                  rows={3}
                  placeholder="Describe this diet plan"
                  value={currentPlan.description || ""}
                  onChange={(event) =>
                    setCurrentPlan({
                      ...currentPlan,
                      description: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">
                  Optional Diet Guidance
                </label>

                <textarea
                  rows={2}
                  placeholder="Optional dietary guidance"
                  value={currentPlan.dailyNutritionTargets || ""}
                  onChange={(event) =>
                    setCurrentPlan({
                      ...currentPlan,
                      dailyNutritionTargets: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <section className="space-y-3">
                <h3 className="font-semibold text-[#FF7417]">Nutrition Targets</h3>
                <p className="text-sm text-[#A1A1AA]">Optional daily targets</p>
<NutritionEditor data={currentPlan.nutritionTargets} defs={targetDefs} onChange={nutritionTargets=>setCurrentPlan(prev=>({...prev,nutritionTargets}))}/>
              </section>
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#FF7417]">Meals · {nutrientText(currentPlan,"calories","kcal")}</h3>

                  <Button data-compact-action
                    type="button"
                    onClick={addMeal}
                    className="flex items-center bg-[#FF7417] hover:bg-[#FF8F3C]"
                  >
                    <Plus size={15} className="mr-1" />
                    Add Meal
                  </Button>
                </div>

                {(currentPlan.meals || []).map((meal, index) => (
                  <details open key={index} className="mb-3 rounded-lg border border-[#30343B] p-3"><summary className="ih-record-summary cursor-pointer text-[#FF7417] font-semibold">{meal.name || `Meal ${index+1}`}{meal.time ? ` · ${meal.time}` : ""}</summary><div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <label className="block space-y-2 text-sm text-white"><span>Meal name</span><input
                      placeholder="Meal Name"
                      value={meal.name || ""}
                      onChange={(event) =>
                        updateMeal(index, "name", event.target.value)
                      }
                      className={inputClass}
                    /></label>

                    <label className="block space-y-2 text-sm text-white"><span>Time</span><input
                      type="time"
                      aria-label="Meal time"
                      value={/^([01]\d|2[0-3]):[0-5]\d$/.test(meal.time||"")?meal.time:""}
                      onChange={(event) =>
                        updateMeal(index, "time", event.target.value)
                      }
                      className={inputClass}
                    /></label>

<label className="block space-y-2 text-sm text-white"><span>Primary nutrient type</span><input className={inputClass} value={meal.nutrientType||""} onChange={e=>updateMeal(index,"nutrientType",e.target.value)}/></label><div className="md:col-span-3"><NutritionEditor data={meal} defs={mealDefs} onChange={updated=>setCurrentPlan(prev=>({...prev,meals:prev.meals.map((m,i)=>i===index?updated:m)}))}/></div>
                    <input placeholder="Meal instructions / food and quantity" value={meal.instructions || ""} onChange={e => updateMeal(index,"instructions",e.target.value)} className={inputClass} />
                    <Button data-compact-action
                      type="button"
                      onClick={() => removeMeal(index)}
                      className="bg-[#30343B] hover:bg-red-500/20"
                    ><IHRemove size={16} aria-hidden="true"/>
                      Remove
                    </Button>
                  </div></details>
                ))}
              </div>
            </div>

            <div className="mt-4"><NutritionSummary plan={currentPlan}/></div>
            <div className="mt-6 flex justify-end gap-3">
              <Button data-compact-action
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="bg-[#30343B]"
              ><IHClose size={16} aria-hidden="true"/>
                Cancel
              </Button>

              <Button data-compact-action
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-[#FF7417] hover:bg-[#FF8F3C]"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <IHSave size={16} aria-hidden="true"/>}
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* VIEW PLAN */}
      {modalOpen && modalMode === "view" && currentPlan && (
        <Modal onClose={() => setModalOpen(false)}>
          <div className="mb-5 flex items-center justify-between border-b border-[#30343B] pb-5 gap-3">
            <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><Utensils size={22} strokeWidth={1.8} /></div><h2 className="font-body text-xl font-semibold text-[#FF7417]">
              {currentPlan.name}
            </h2></div>

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="text-[#A1A1AA] hover:text-white"
            >
              <X size={21} />
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <NutritionSummary plan={currentPlan}/>
            <div>
              <p className="mb-1 font-semibold text-[#FF7417]">Goal</p>
              <p className="text-white">{currentPlan.goal || "—"}</p>
            </div>

            <div>
              <p className="mb-1 font-semibold text-[#FF7417]">Description</p>
              <p className="text-[#D4D4D8]">{currentPlan.description || "—"}</p>
            </div>

            <div>
              <p className="mb-1 font-semibold text-[#FF7417]">
                Diet Guidance
              </p>
              <p className="whitespace-pre-wrap text-[#D4D4D8]">
                {currentPlan.dailyNutritionTargets || "—"}
              </p>
            </div>

            <div>
              <p className="mb-3 font-semibold text-[#FF7417]">Meals</p>

              {currentPlan.meals?.length > 0 ? (
                <div className="space-y-2">
                  {currentPlan.meals.map((meal, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-[#30343B] bg-[#111317] p-3"
                    >
                      <p className="font-medium text-white">
                        {meal.name || `Meal ${index + 1}`}
                      </p>

                      {meal.calories != null && <p className="text-sm text-[#FF7417]">{meal.calories} kcal</p>}
                      <CustomValues fields={meal.customFields}/>{meal.instructions && <p className="text-sm text-[#A1A1AA]">{meal.instructions}</p>}
                      {meal.time && (
                        <p className="mt-1 text-xs text-[#A1A1AA]">
                          {meal.time}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#A1A1AA]">No meals defined.</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button data-compact-action
              onClick={() => setModalOpen(false)}
              className="bg-[#30343B]"
            ><IHClose size={16} aria-hidden="true"/>
              Close
            </Button>
          </div>
        </Modal>
      )}

      {/* MULTIPLE MEMBER ASSIGNMENT */}
      {assignOpen && currentPlan && (
        <Modal maxWidth="max-w-xl" onClose={closeAssignment}>
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#30343B] pb-5">
            <div>
              <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><Utensils size={22} strokeWidth={1.8} /></div><h2 className="font-body text-xl font-semibold text-[#FF7417]">
                Assign Diet Plan
              </h2></div>

              <p className="mt-1 text-sm text-[#A1A1AA]">
                Select multiple members to receive this plan.
              </p>
            </div>

            <button
              type="button"
              onClick={closeAssignment}
              disabled={assigning}
              className="text-[#A1A1AA] hover:text-white"
            >
              <X size={21} />
            </button>
          </div>

          <div className="mb-5 rounded-lg border border-[#30343B] bg-[#111317] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-[#A1A1AA]">
              Selected Diet Plan
            </p>

            <div className="flex items-center gap-3">
              <Utensils size={23} className="text-[#FF7417]" />

              <div>
                <p className="font-semibold text-white">{currentPlan.name}</p>

                <p className="text-xs text-[#A1A1AA]">
                  {currentPlan.goal || "No goal specified"}
                </p>
              </div>
            </div>
          </div>

          {membersError && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {membersError}
            </div>
          )}

          <form onSubmit={handleAssign}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <label className="text-sm font-semibold text-white">
                Select Members
              </label>

              <span className="text-xs text-[#FF7417]">
                {selectedMembers.length} selected
              </span>
            </div>

            <div className="relative mb-3">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]"
              />

              <input
                type="search"
                placeholder="Search members by name or email"
                value={memberSearch}
                onChange={(event) => setMemberSearch(event.target.value)}
                className={`${whiteInputClass} pl-10 pr-4`}
              />
            </div>

            <div className="mb-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleSelectAll}
                disabled={
                  membersLoading ||
                  assignmentsLoading ||
                  !!assignmentsError ||
                  eligibleVisibleMembers.length === 0 ||
                  assigning
                }
                className="text-xs font-semibold text-[#FF7417] hover:underline disabled:opacity-40"
              >
                {allVisibleSelected
                  ? "Deselect Visible"
                  : "Select All Available"}
              </button>

              <span className="text-xs text-[#A1A1AA]">
                {assignedMemberIds.size} already assigned
              </span>
            </div>

            {membersLoading || assignmentsLoading ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-[#30343B] p-8 text-sm text-[#A1A1AA]">
                <Loader2 size={19} className="animate-spin text-[#FF7417]" />
                Loading members...
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto rounded-lg border border-[#30343B] bg-[#111317]">
                {visibleMembers.length === 0 ? (
                  <p className="p-5 text-center text-sm text-[#A1A1AA]">
                    {assignMembers.length === 0
                      ? "No approved members found."
                      : "No members match your search."}
                  </p>
                ) : (
                  visibleMembers.map((member) => {
                    const memberId = getId(member);
                    const alreadyAssigned = assignedMemberIds.has(memberId);
                    const checked =
                      selectedMembers.includes(memberId);

                    return (
                      <label
                        key={memberId}
                        className={`flex items-center gap-3 border-b border-[#30343B] p-3 last:border-b-0 ${
                          "cursor-pointer hover:bg-[#25282D]"
                        } ${
                          selectedMembers.includes(memberId)
                            ? "bg-[#FF7417]/10"
                            : ""
                        }`}
                      >
                        <input
                          type="checkbox" data-iron-check="true"
                          checked={checked}
                          disabled={
                            assigning || !!assignmentsError
                          }
                          onChange={() => toggleMember(memberId)}
                          className="h-4 w-4" style={{accentColor:"#FF7417"}}
                        />

                        <Avatar name={getName(member)} />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">
                            {getName(member)}
                          </p>

                          <p className="mt-1 flex items-center gap-1 truncate text-xs text-[#A1A1AA]">
                            <Mail size={12} />
                            {member.email || "—"}
                          </p>
                        </div>

                        {alreadyAssigned && (
                          <span className="shrink-0 text-xs font-semibold text-green-400">
                            Assigned
                          </span>
                        )}
                      </label>
                    );
                  })
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <Button data-compact-action
                type="button"
                onClick={closeAssignment}
                disabled={assigning}
                className="bg-[#30343B]"
              ><IHClose size={16} aria-hidden="true"/>
                Cancel
              </Button>

              <Button data-compact-action
                type="submit"
                disabled={
                  assigning ||
                  membersLoading ||
                  assignmentsLoading ||
                  !!assignmentsError ||
                  (!selectedMembers.some(id => !assignedMemberIds.has(id)) && ![...assignedMemberIds].some(id => !selectedMembers.includes(id)))
                }
                className="flex items-center gap-2 bg-[#FF7417] hover:bg-[#FF8F3C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Users size={17} />
                )}

                {assigning
                  ? "Assigning..."
                  : "Save Assignments"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ALREADY ASSIGNED MEMBERS */}
      {viewAssignedPlan && (
        <Modal maxWidth="max-w-lg" onClose={() => setViewAssignedPlan(null)}>
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#30343B] pb-5">
            <div>
              <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><Utensils size={22} strokeWidth={1.8} /></div><h2 className="font-body text-xl font-semibold text-[#FF7417]">
                Assigned Members
              </h2></div>

              <p className="mt-1 text-sm text-[#A1A1AA]">
                {viewAssignedPlan.name}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setViewAssignedPlan(null)}
              className="text-[#A1A1AA] hover:text-white"
            >
              <X size={21} />
            </button>
          </div>

          {assignmentsLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin text-[#FF7417]" />
            </div>
          ) : assignmentsError ? (
            <p className="text-sm text-red-400">{assignmentsError}</p>
          ) : assignedForViewedPlan.length === 0 ? (
            <div className="rounded-lg border border-[#30343B] bg-[#111317] p-8 text-center">
              <Users size={30} className="mx-auto mb-3 text-[#A1A1AA]" />
              <p className="text-sm text-[#A1A1AA]">
                No members currently assigned.
              </p>
            </div>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {assignedForViewedPlan.map((assignment) => {
                const member = assignment.member;

                return (
                  <div
                    key={assignment._id}
                    className="flex items-center gap-3 rounded-lg border border-[#30343B] bg-[#111317] p-3"
                  >
                    <Avatar name={getName(member)} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {getName(member)}
                      </p>

                      <p className="truncate text-xs text-[#A1A1AA]">
                        {member?.email || "—"}
                      </p>

                      <p className="mt-1 text-xs text-[#71717A]">
                        Assigned{" "}
                        {assignment.assignmentDate
                          ? new Date(
                              assignment.assignmentDate,
                            ).toLocaleDateString("en-IN")
                          : "—"}
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-green-400">
                      ACTIVE
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button data-compact-action
              onClick={() => setViewAssignedPlan(null)}
              className="bg-[#30343B]"
            ><IHClose size={16} aria-hidden="true"/>
              Close
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
