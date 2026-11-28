import {FilterX as IHActionFilterX,Copy as IHActionCopy,X as IHActionX} from "lucide-react";
import WorkoutSchedule from "../../components/ui/WorkoutSchedule";
import Dropdown from "../../components/ui/Dropdown";
import React, { useEffect, useMemo, useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Loader2,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  X,
  Dumbbell,
  ListChecks,
  Users,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Database,
  ClipboardList,
  Eye,
  ChevronDown, ChevronUp, Copy, ArrowUp, ArrowDown,
} from "lucide-react";

import api from "../../services/api";

// ======================================================
// STYLES
// ======================================================

const inputClass =
  "w-full min-h-[44px] rounded-lg border border-[#30343B] bg-[#111317] px-4 py-3 font-body text-sm text-white outline-none placeholder:text-[#71717A] transition-all focus:border-[#FF7417] focus:ring-1 focus:ring-[#FF7417]/30";

const labelClass = "mb-2 block text-sm font-medium text-[#D4D4D8]";

const primaryButton =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#FF7417] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E9650C] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#30343B] bg-[#25282D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#35383E] disabled:cursor-not-allowed disabled:opacity-50";

const dangerButton =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50";

const actionButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#30343B] bg-[#25282D] text-white transition-colors hover:border-[#FF7417] hover:text-[#FF7417]";

const difficulties = ["Beginner", "Intermediate", "Advanced"];

const goals = [
  "General Fitness",
  "Muscle Gain",
  "Fat Loss",
  "Strength",
  "Endurance",
  "Core Strength",
  "Flexibility",
  "Weight Loss",
];

// ======================================================
// INITIAL FORM VALUES
// ======================================================

const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const emptyWorkout = () => ({
  name: "",
  description: "",
  goal: "",
  difficulty: "",
  duration: "",
  restDays: [],
  exercises: [],
});

const emptyExercise = () => ({
  day: "", muscleGroup: "", weight: "", duration: "",
  name: "",
  sets: "",
  repetitions: "",
  restDuration: "",
  instructions: "",
});

// ======================================================
// SAMPLE WORKOUT DATA
// ======================================================

const exercise = (name, sets, repetitions, restDuration, instructions) => ({
  name,
  sets,
  repetitions,
  restDuration,
  instructions,
});

const sampleWorkouts = [
  {
    name: "Full Body Fundamentals",
    description:
      "[DEMO] Beginner-friendly full body workout focusing on fundamental movements.",
    goal: "General Fitness",
    difficulty: "Beginner",
    duration: 45,
    exercises: [
      exercise(
        "Bodyweight Squats",
        3,
        12,
        60,
        "Keep your back straight and lower slowly.",
      ),
      exercise("Push Ups", 3, 10, 60, "Maintain a straight body position."),
      exercise(
        "Dumbbell Rows",
        3,
        12,
        60,
        "Pull the dumbbell towards your waist.",
      ),
      exercise("Glute Bridges", 3, 15, 45, "Squeeze your glutes at the top."),
      exercise(
        "Dead Bug",
        3,
        12,
        45,
        "Keep your lower back against the floor.",
      ),
    ],
  },
  {
    name: "Push Day",
    description: "[DEMO] Chest, shoulders and triceps muscle-building workout.",
    goal: "Muscle Gain",
    difficulty: "Intermediate",
    duration: 60,
    exercises: [
      exercise("Barbell Bench Press", 4, 10, 90, "Lower the bar with control."),
      exercise(
        "Incline Dumbbell Press",
        3,
        12,
        75,
        "Keep shoulder blades stable.",
      ),
      exercise(
        "Shoulder Press",
        3,
        10,
        75,
        "Avoid excessive lower back arching.",
      ),
      exercise(
        "Lateral Raises",
        3,
        15,
        45,
        "Raise dumbbells to shoulder height.",
      ),
      exercise(
        "Triceps Pushdown",
        3,
        12,
        60,
        "Keep elbows close to your body.",
      ),
    ],
  },
  {
    name: "Pull Day",
    description: "[DEMO] Back and biceps workout for muscle development.",
    goal: "Muscle Gain",
    difficulty: "Intermediate",
    duration: 60,
    exercises: [
      exercise("Lat Pulldown", 4, 12, 75, "Pull towards your upper chest."),
      exercise("Seated Cable Row", 3, 12, 75, "Maintain an upright posture."),
      exercise("Dumbbell Row", 3, 10, 60, "Avoid rotating your torso."),
      exercise("Barbell Curl", 3, 12, 60, "Keep elbows stationary."),
      exercise("Hammer Curl", 3, 12, 45, "Maintain a neutral wrist position."),
    ],
  },
  {
    name: "Leg Day",
    description:
      "[DEMO] Lower body workout targeting quadriceps, hamstrings and glutes.",
    goal: "Strength",
    difficulty: "Intermediate",
    duration: 60,
    exercises: [
      exercise("Barbell Squat", 4, 10, 120, "Maintain proper knee alignment."),
      exercise("Leg Press", 3, 12, 90, "Avoid locking your knees."),
      exercise(
        "Romanian Deadlift",
        3,
        10,
        90,
        "Hinge at your hips with a neutral spine.",
      ),
      exercise("Leg Curl", 3, 12, 60, "Control both directions."),
      exercise(
        "Standing Calf Raise",
        4,
        15,
        45,
        "Use a comfortable full range of motion.",
      ),
    ],
  },
  {
    name: "HIIT Fat Burn",
    description:
      "[DEMO] High-intensity conditioning circuit for experienced members.",
    goal: "Fat Loss",
    difficulty: "Advanced",
    duration: 30,
    exercises: [
      exercise("Jump Squats", 4, 15, 30, "Land softly with controlled knees."),
      exercise("Mountain Climbers", 4, 20, 30, "Maintain a stable core."),
      exercise("Burpees", 4, 10, 45, "Maintain proper form throughout."),
      exercise("Jumping Jacks", 4, 30, 30, "Maintain a comfortable rhythm."),
    ],
  },
  {
    name: "Core and Abs",
    description: "[DEMO] Core stability and abdominal strengthening workout.",
    goal: "Core Strength",
    difficulty: "Beginner",
    duration: 25,
    exercises: [
      exercise("Crunches", 3, 15, 30, "Avoid pulling on your neck."),
      exercise("Russian Twists", 3, 20, 30, "Rotate slowly with control."),
      exercise("Leg Raises", 3, 12, 45, "Avoid arching your lower back."),
      exercise("Bird Dog", 3, 12, 30, "Keep your hips stable."),
    ],
  },
];

// ======================================================
// STATISTIC CARD
// ======================================================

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

// ======================================================
// SCROLLABLE MODAL
// ======================================================

function Modal({
  open,
  onClose,
  title,
  subtitle,
  headerIcon,
  children,
  footer,
  error,
  busy = false,
  maxWidth = "max-w-3xl",
}) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/75 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[90dvh] min-h-0 min-w-0 w-full ${maxWidth} flex-col overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24] shadow-2xl`}
      >
        {/* Fixed modal header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#30343B] px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {headerIcon || <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF7417] text-white"><Dumbbell size={22} strokeWidth={1.8} /></div>}
            <div className="min-w-0">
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
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#A1A1AA] transition-colors hover:bg-[#30343B] hover:text-white disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* Independently scrollable modal body */}
        <div className="min-h-0 min-w-0 max-w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {children}
        </div>

        {/* Fixed modal footer */}
        {footer && (
          <div className="shrink-0 border-t border-[#30343B] bg-[#1C1F24] px-5 py-4 sm:px-6">
            {error && (
              <div className="mb-3 max-h-[20dvh] overflow-y-auto break-words">
                <ErrorMessage message={error} />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3">
              {footer}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

// ======================================================
// ERROR MESSAGE
// ======================================================

function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
    >
      <AlertCircle size={19} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
}

// ======================================================
// WORKOUT FORM
// ======================================================

function WorkoutForm({ form, setForm, error, submitting }) {
  const tabRef=useRef(null);
  const [overflow,setOverflow]=useState(false);
  const [collapsed,setCollapsed]=useState({});
  const [selectedDay,setSelectedDay]=useState('Monday');
  const trainingDays=days.filter(d=>!(form.restDays||[]).includes(d));
  const tabs=[...trainingDays,...(form.exercises.some(e=>!e.day)?['Unscheduled']:[])];
  const activeDay=tabs.includes(selectedDay)?selectedDay:tabs[0];
  const visibleExercises=form.exercises.map((item,index)=>({item,index})).filter(({item})=>(item.day||'Unscheduled')===activeDay);

  useEffect(()=>{const el=tabRef.current;if(!el)return;const check=()=>setOverflow(el.scrollWidth>el.clientWidth+1);check();const observer=new ResizeObserver(check);observer.observe(el);return()=>observer.disconnect()},[tabs.join('|')]);
  useEffect(()=>{setCollapsed({});const el=tabRef.current;const selected=el?.querySelector('[aria-selected="true"]');if(selected)el.scrollLeft=selected.offsetLeft-el.offsetLeft-(el.clientWidth-selected.offsetWidth)/2},[activeDay]);
  const moveExercise=(index,direction)=>{const position=visibleExercises.findIndex(x=>x.index===index);const target=visibleExercises[position+direction]?.index;if(target===undefined)return;setCollapsed({});setForm(prev=>{const exercises=[...prev.exercises];[exercises[index],exercises[target]]=[exercises[target],exercises[index]];return {...prev,exercises}})};
  const duplicateExercise=index=>{setCollapsed({});setForm(prev=>{const exercises=[...prev.exercises];const {_id,...copy}=exercises[index];exercises.splice(index+1,0,copy);return {...prev,exercises}})};
  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addExercise = () => {
    setForm((previous) => ({
      ...previous,
      exercises: [...previous.exercises, {...emptyExercise(),day:activeDay==='Unscheduled'?'':activeDay}],
    }));
  };

  const removeExercise = (index) => {
    setCollapsed({});
    setForm((previous) => ({
      ...previous,
      exercises: previous.exercises.filter((_, i) => i !== index),
    }));
  };

  const updateExercise = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      exercises: previous.exercises.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const updateNumber = (index, field, value, minimum) => {
    if (value === "") {
      updateExercise(index, field, "");
      return;
    }

    const number = Number(value);

    if (Number.isInteger(number) && number >= minimum) {
      updateExercise(index, field, value);
    }
  };

  return (
    <div className="min-w-0 max-w-full space-y-6">

      <fieldset disabled={submitting} className="min-w-0 max-w-full space-y-6 disabled:opacity-60 [&_input[type=number]]:appearance-none [&_input[type=number]]:[-moz-appearance:textfield] [&_input::-webkit-inner-spin-button]:appearance-none [&_input::-webkit-outer-spin-button]:appearance-none">
        <section><h3 className={labelClass}>Weekly rest days</h3><div className="flex flex-wrap gap-3">{days.map(day=><label key={day} className="flex gap-2 items-center"><input type="checkbox" data-iron-check="true" className="accent-[#FF7417]" checked={(form.restDays||[]).includes(day)} onChange={e=>{if(e.target.checked&&form.exercises.some(x=>x.day===day)&&!window.confirm("Move exercises on this day to Unscheduled?"))return;setForm(prev=>({...prev,restDays:e.target.checked?[...(prev.restDays||[]),day]:(prev.restDays||[]).filter(d=>d!==day),exercises:e.target.checked?prev.exercises.map(x=>x.day===day?{...x,day:""}:x):prev.exercises}))}}/>{day}</label>)}</div></section>
        {/* Workout information */}
        <section>
          <h3 className="mb-4 font-body text-sm font-semibold uppercase tracking-wider text-[#FF7417]">
            Workout Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className={labelClass}>Workout Name *</span>

              <input
                className={inputClass}
                placeholder="e.g. Full Body Workout"
                value={form.name}
                maxLength={150}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </label>

            <label className="sm:col-span-2">
              <span className={labelClass}>Description</span>

              <textarea
                className={`${inputClass} min-h-[100px] resize-y`}
                placeholder="Describe the workout..."
                value={form.description}
                rows={3}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </label>

            <label>
              <span className={labelClass}>Workout Goal *</span>

              <input
                className={inputClass}
                list="workout-goals"
                placeholder="Select or enter a goal"
                value={form.goal}
                onChange={(event) => updateField("goal", event.target.value)}
              />

              <datalist id="workout-goals">
                {goals.map((goal) => (
                  <option key={goal} value={goal} />
                ))}
              </datalist>
            </label>

            <label>
              <span className={labelClass}>Difficulty *</span>

              <Dropdown
                className={inputClass}
                value={form.difficulty}
                onChange={(event) =>
                  updateField("difficulty", event.target.value)
                }
              >
                <option value="">Select difficulty</option>

                {form.difficulty && !difficulties.includes(form.difficulty) && (
                  <option value={form.difficulty}>{form.difficulty}</option>
                )}

                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </Dropdown>
            </label>

            <label>
              <span className={labelClass}>Duration (Minutes) *</span>

              <input
                type="number"
                min="1"
                step="1"
                className={inputClass}
                placeholder="e.g. 45"
                value={form.duration}
                onChange={(event) => {
                  const value = event.target.value;

                  if (
                    value === "" ||
                    (Number.isInteger(Number(value)) && Number(value) > 0)
                  ) {
                    updateField("duration", value);
                  }
                }}
              />
            </label>
          </div>
        </section>

        {/* Exercises */}
        <div className="min-w-0 max-w-full"><h3 className="mb-3 text-[#FF7417] font-semibold">Weekly Workout Schedule</h3><div className="flex min-w-0 max-w-full items-center gap-2">{overflow&&<button type="button" aria-label="Scroll days left" className="shrink-0" onClick={()=>tabRef.current?.scrollBy({left:-240,behavior:"smooth"})}><ChevronLeft size={20}/></button>}<div ref={tabRef} className="relative flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto pb-3" role="tablist" aria-label="Training days">{tabs.map(d=><button key={d} type="button" role="tab" aria-selected={activeDay===d} onClick={()=>setSelectedDay(d)} className={`shrink-0 min-w-[120px] rounded-lg border px-4 py-3 ${activeDay===d?'border-[#FF7417] bg-[#FF7417]/10 text-[#FF7417]':'border-[#30343B] bg-[#111317] text-white'}`}><span className="block font-semibold">{d}</span><span className="block text-xs">{form.exercises.filter(e=>(e.day||'Unscheduled')===d).length} exercises</span></button>)}</div>{overflow&&<button type="button" aria-label="Scroll days right" className="shrink-0" onClick={()=>tabRef.current?.scrollBy({left:240,behavior:"smooth"})}><ChevronRight size={20}/></button>}</div></div>
        <section className="border-t border-[#30343B] pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-body text-sm font-semibold uppercase tracking-wider text-[#FF7417]">
                {activeDay||"No training days"} Exercises
              </h3>

              <p className="mt-1 text-xs text-[#A1A1AA]">
                {visibleExercises.length} exercises added
              </p>
            </div>

            <button data-compact-action
              type="button"
              onClick={addExercise} disabled={!activeDay}
              className={primaryButton}
            >
              <Plus size={17} />
              Add Exercise
            </button>
          </div>

          {visibleExercises.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#30343B] bg-[#111317] p-8 text-center">
              <Dumbbell size={32} className="mx-auto mb-3 text-[#71717A]" />

              <p className="text-sm font-medium text-white">
                No exercises added
              </p>

              <p className="mt-1 text-xs text-[#A1A1AA]">
                Add exercises to build your workout.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {visibleExercises.map(({item,index},dayIndex) => (
              <div
                key={index}
                className="rounded-xl border border-[#30343B] bg-[#17191D] p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF7417]/10 text-sm font-semibold text-white">
                      {dayIndex + 1}
                    </div>

                    <h4 className="text-sm font-semibold text-white">
                      {item.name || `Exercise ${dayIndex + 1}`}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1">
                    {[[ArrowUp,"Move up",()=>moveExercise(index,-1),dayIndex===0],[ArrowDown,"Move down",()=>moveExercise(index,1),dayIndex===visibleExercises.length-1],[Copy,"Duplicate exercise",()=>duplicateExercise(index),false],[collapsed[index]?ChevronDown:ChevronUp,"Toggle exercise",()=>setCollapsed(prev=>({...prev,[index]:!prev[index]})),false]].map(([Icon,label,action,disabled])=><button key={label} type="button" title={label} aria-label={label} disabled={disabled} onClick={action} className="rounded-lg p-2 text-white hover:bg-[#30343B] disabled:opacity-30"><Icon size={17}/></button>)}
                  <button
                    type="button"
                    onClick={() => removeExercise(index)}
                    title="Remove exercise"
                    aria-label={`Remove exercise ${index + 1}`}
                    className="rounded-lg border border-red-500/20 p-2 text-red-400 transition-colors hover:bg-red-500/10"
                  >
                    <Trash2 size={17} />
                  </button></div>
                </div>
                {collapsed[index]&&<p className="text-sm text-zinc-400">{[item.sets&&`${item.sets} sets`,item.repetitions&&`${item.repetitions} reps`,item.weight!==""&&item.weight!=null?`${item.weight} kg`:null].filter(Boolean).join(" · ")||"No exercise details yet"}</p>}
                <div className={collapsed[index]?"hidden":"space-y-4"}>
                  <label className="block">
                    <span className={labelClass}>Exercise Name *</span>

                    <input
                      className={inputClass}
                      placeholder="e.g. Bench Press"
                      value={item.name}
                      onChange={(event) =>
                        updateExercise(index, "name", event.target.value)
                      }
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2"><label>Muscle group<input className={inputClass} value={item.muscleGroup||""} onChange={e=>updateExercise(index,"muscleGroup",e.target.value)}/></label>{[["weight","Weight (kg)"],["duration","Duration (minutes)"]].map(([k,label])=><label key={k}>{label}<input type="number" min="0" step="any" className={inputClass} value={item[k]??""} onChange={e=>updateExercise(index,k,e.target.value)}/></label>)}</div><div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="min-w-0">
                      <span className={labelClass}>Sets *</span>

                      <input
                        type="number"
                        min="1"
                        step="1"
                        className={inputClass}
                        placeholder="3"
                        value={item.sets}
                        onChange={(event) =>
                          updateNumber(index, "sets", event.target.value, 1)
                        }
                      />
                    </label>

                    <label className="min-w-0">
                      <span className={labelClass}>Repetitions *</span>

                      <input
                        type="number"
                        min="1"
                        step="1"
                        className={inputClass}
                        placeholder="12"
                        value={item.repetitions}
                        onChange={(event) =>
                          updateNumber(
                            index,
                            "repetitions",
                            event.target.value,
                            1,
                          )
                        }
                      />
                    </label>

                    <label className="min-w-0">
                      <span className={labelClass}>Rest (Seconds) *</span>

                      <input
                        type="number"
                        min="0"
                        step="1"
                        className={inputClass}
                        placeholder="60"
                        value={item.restDuration}
                        onChange={(event) =>
                          updateNumber(
                            index,
                            "restDuration",
                            event.target.value,
                            0,
                          )
                        }
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className={labelClass}>Instructions</span>

                    <textarea
                      className={`${inputClass} min-h-[80px] resize-y`}
                      placeholder="Exercise technique and instructions..."
                      rows={2}
                      value={item.instructions}
                      onChange={(event) =>
                        updateExercise(
                          index,
                          "instructions",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {visibleExercises.length > 0 && activeDay && (
            <button data-compact-action
              type="button"
              onClick={addExercise}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#FF7417]/50 py-3 text-sm font-medium text-[#FF7417] transition-colors hover:bg-[#FF7417]/10"
            >
              <Plus size={18} />
              Add Another Exercise
            </button>
          )}
        </section>
      </fieldset>
    </div>
  );
}

// ======================================================
// VALIDATION
// ======================================================

function validateWorkout(form) {
  if (!form.name.trim()) {
    return "Please enter a workout name.";
  }

  if (!form.goal.trim()) {
    return "Please enter a workout goal.";
  }

  if (!form.difficulty) {
    return "Please select a difficulty level.";
  }

  if (!Number.isInteger(Number(form.duration)) || Number(form.duration) <= 0) {
    return "Workout duration must be a positive whole number.";
  }

  if (form.exercises.length === 0) {
    return "Please add at least one exercise.";
  }

  for (let i = 0; i < form.exercises.length; i++) {
    const item = form.exercises[i];

    if ((form.restDays||[]).includes(item.day||"")) return `Exercise ${i+1}: Training day cannot be a rest day.`;
    if ([item.weight,item.duration].some(v=>v!==""&&v!=null&&(!Number.isFinite(Number(v))||Number(v)<0))) return "Weight and duration must be nonnegative numbers.";
    if (!item.name?.trim()) {
      return `Exercise ${i + 1}: Enter an exercise name.`;
    }

    if (!Number.isInteger(Number(item.sets)) || Number(item.sets) <= 0) {
      return `Exercise ${i + 1}: Sets must be a positive integer.`;
    }

    if (
      !Number.isInteger(Number(item.repetitions)) ||
      Number(item.repetitions) <= 0
    ) {
      return `Exercise ${i + 1}: Repetitions must be a positive integer.`;
    }

    if (
      item.restDuration === "" ||
      item.restDuration === null ||
      item.restDuration === undefined ||
      !Number.isInteger(Number(item.restDuration)) ||
      Number(item.restDuration) < 0
    ) {
      return `Exercise ${i + 1}: Rest duration must be zero or greater.`;
    }
  }

  return "";
}

function preparePayload(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    goal: form.goal.trim(),
    difficulty: form.difficulty,
    duration: Number(form.duration),
    restDays: form.restDays||[],
    exercises: form.exercises.map((item) => ({
      ...(item._id ? {_id:item._id} : {}), day:item.day||null, muscleGroup:item.muscleGroup||"", weight:item.weight===""||item.weight==null?undefined:Number(item.weight), duration:item.duration===""||item.duration==null?undefined:Number(item.duration),
      name: item.name.trim(),
      sets: Number(item.sets),
      repetitions: Number(item.repetitions),
      restDuration: Number(item.restDuration),
      instructions: item.instructions?.trim() || "",
    })),
  };
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

// ======================================================
// MAIN WORKOUTS PAGE
// ======================================================

export default function Workouts({ portal = "admin" } = {}) {
  const endpoint = path => `/${portal}/${path}`;
  const [workouts, setWorkouts] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [goalFilter, setGoalFilter] = useState("");

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [modal, setModal] = useState(null);
  const [currentWorkout, setCurrentWorkout] = useState(null);

  const [form, setForm] = useState(emptyWorkout);
  const initialForm = useRef(null);
  useEffect(() => { if (modal === "create" || modal === "edit") initialForm.current = JSON.stringify(form); else initialForm.current = null; }, [modal]);
  const [assignMemberId, setAssignMemberId] = useState([]);

  const [memberSearch, setMemberSearch] = useState("");

  const [assignedMembersCount, setAssignedMembersCount] = useState(null);

  // ====================================================
  // FETCH WORKOUTS
  // ====================================================

  const fetchWorkouts = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get(endpoint("workouts"));

      const result = Array.isArray(data?.data)
        ? data.data
        : data?.data?.workouts || [];

      setWorkouts(result);

      const count =
        data?.stats?.assignedMembers ?? data?.data?.stats?.assignedMembers;

      setAssignedMembersCount(typeof count === "number" ? count : null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ====================================================
  // FETCH APPROVED MEMBERS
  // ====================================================

  const fetchMembers = async () => {
    setMembersLoading(true);

    try {
      let allMembers = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const { data } = await api.get(endpoint("members"), {
          params: {
            approvalStatus: "APPROVED",
            page: currentPage,
            limit: 100,
          },
        });

        const result = data?.data;

        const records = Array.isArray(result) ? result : result?.members || [];

        allMembers = [...allMembers, ...records];

        totalPages = Number(result?.pages) || 1;
        currentPage++;
      } while (currentPage <= totalPages);

      const uniqueMembers = [
        ...new Map(allMembers.map((member) => [member._id, member])).values(),
      ];

      setMembers(
        uniqueMembers.filter((member) => member.approvalStatus === "APPROVED" && member.emailVerified === true),
      );
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setMembersLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, difficultyFilter, goalFilter]);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 4500);

    return () => clearTimeout(timer);
  }, [success]);

  // ====================================================
  // MODAL HANDLERS
  // ====================================================

  const closeModal = () => {
    if (submitting) return;
    if ((modal === "create" || modal === "edit") && initialForm.current !== null && initialForm.current !== JSON.stringify(form) && !window.confirm("Discard unsaved workout changes?")) return;

    setModal(null);
    setModalError("");
    setCurrentWorkout(null);
    setAssignMemberId([]);
    setMemberSearch("");
  };

  const openCreate = () => {
    setForm(emptyWorkout());
    setCurrentWorkout(null);
    setModalError("");
    setModal("create");
  };

  const openEdit = (workout, duplicate = false) => {
    setCurrentWorkout(workout);
    setModalError("");

    setForm({
      name: duplicate ? `${workout.name} (Copy)` : workout.name || "",
      description: workout.description || "",
      goal: workout.goal || "",
      difficulty: workout.difficulty || "",
      duration: workout.duration ?? "",
      restDays: workout.restDays||[],
      exercises: (workout.exercises || []).map((item) => ({
        ...(duplicate ? {} : item._id ? {_id:item._id} : {}),
        day:item.day||"",muscleGroup:item.muscleGroup||"",weight:item.weight??"",duration:item.duration??"",
        name: item.name || "",
        sets: item.sets ?? "",
        repetitions: item.repetitions ?? "",
        restDuration: item.restDuration ?? "",
        instructions: item.instructions || "",
      })),
    });

    setModal(duplicate ? "create" : "edit");
  };

  const openAssign = (workout) => {
    setCurrentWorkout(workout);
    setAssignMemberId(workout.assignedMemberIds||[]);
    setMemberSearch("");
    setModalError("");
    setModal("assign");
    fetchMembers();
  };

  const openDelete = (workout) => {
    setCurrentWorkout(workout);
    setModalError("");
    setModal("delete");
  };

  const openView = (workout) => {
    setCurrentWorkout(workout);
    setModalError("");
    setModal("view");
  };

  // ====================================================
  // CREATE AND UPDATE WORKOUT
  // ====================================================

  const handleSave = async () => {
    if (submitting) return;

    setModalError("");

    const validationError = validateWorkout(form);

    if (validationError) {
      setModalError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const payload = preparePayload(form);

      if (modal === "edit" && currentWorkout) {
        await api.patch(endpoint(`workouts/${currentWorkout._id}`), payload);

        setSuccess("Workout updated successfully.");
      } else {
        await api.post(endpoint("workouts"), payload);

        setSuccess("Workout created successfully.");
      }

      setModal(null);
      setForm(emptyWorkout());
      setCurrentWorkout(null);

      await fetchWorkouts();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // DELETE WORKOUT
  // ====================================================

  const handleDelete = async () => {
    if (!currentWorkout || submitting) return;

    setSubmitting(true);
    setModalError("");

    try {
      await api.delete(endpoint(`workouts/${currentWorkout._id}`));

      setSuccess("Workout deleted successfully.");
      setModal(null);
      setCurrentWorkout(null);

      await fetchWorkouts();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // ASSIGN WORKOUT
  // ====================================================

  const handleAssign = async () => {
    if (!currentWorkout || submitting) {
      return;
    }

    setSubmitting(true);
    setModalError("");

    try {
      await api.post(endpoint("assign-workout"), {
        workoutId: currentWorkout._id,
        memberIds: assignMemberId, previousMemberIds: currentWorkout.assignedMemberIds||[],
      });

      setSuccess("Workout assigned successfully.");

      setModal(null);
      setCurrentWorkout(null);
      setAssignMemberId([]);

      await fetchWorkouts();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // INSERT SAMPLE WORKOUTS
  // ====================================================

  const handleLoadSamples = async () => {
    if (submitting) return;

    setSubmitting(true);
    setModalError("");

    let created = 0;

    try {
      const { data } = await api.get(endpoint("workouts"));

      const existing = Array.isArray(data?.data)
        ? data.data
        : data?.data?.workouts || [];

      const existingNames = new Set(
        existing.map((item) => item.name?.trim().toLowerCase()),
      );

      for (const workout of sampleWorkouts) {
        const name = workout.name.toLowerCase();

        if (!existingNames.has(name)) {
          await api.post(endpoint("workouts"), workout);

          existingNames.add(name);
          created++;
        }
      }

      setModal(null);

      setSuccess(
        created > 0
          ? `${created} sample workouts added successfully.`
          : "Sample workouts already exist.",
      );

      await fetchWorkouts();
    } catch (err) {
      await fetchWorkouts();

      setModalError(
        `${created} sample workouts added. ${getErrorMessage(err)}`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // REMOVE SAMPLE WORKOUTS
  // ====================================================

  const handleRemoveSamples = async () => {
    if (submitting) return;

    setSubmitting(true);
    setModalError("");

    let removed = 0;

    try {
      const { data } = await api.get(endpoint("workouts"));

      const existing = Array.isArray(data?.data)
        ? data.data
        : data?.data?.workouts || [];

      const samples = existing.filter((item) =>
        sampleWorkouts.some(
          (sample) =>
            sample.name === item.name &&
            sample.description === item.description,
        ),
      );

      for (const workout of samples) {
        await api.delete(endpoint(`workouts/${workout._id}`));

        removed++;
      }

      setModal(null);

      setSuccess(`${removed} sample workouts removed.`);

      await fetchWorkouts();
    } catch (err) {
      await fetchWorkouts();

      setModalError(
        `${removed} sample workouts removed. ${getErrorMessage(err)}`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // STATISTICS
  // ====================================================

  const stats = useMemo(() => {
    return {
      total: workouts.length,

      exercises: workouts.reduce(
        (sum, workout) => sum + (workout.exercises?.length || 0),
        0,
      ),

      assigned: assignedMembersCount === null ? "—" : assignedMembersCount,
    };
  }, [workouts, assignedMembersCount]);

  const sampleCount = useMemo(() => {
    return workouts.filter((item) =>
      sampleWorkouts.some(
        (sample) =>
          sample.name === item.name && sample.description === item.description,
      ),
    ).length;
  }, [workouts]);

  // ====================================================
  // SEARCH AND FILTERS
  // ====================================================

  const availableGoals = useMemo(() => {
    return [
      ...new Set(workouts.map((workout) => workout.goal).filter(Boolean)),
    ].sort();
  }, [workouts]);

  const availableDifficulties = useMemo(() => {
    return [
      ...new Set([
        ...difficulties,
        ...workouts.map((workout) => workout.difficulty).filter(Boolean),
      ]),
    ];
  }, [workouts]);

  const filteredWorkouts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return workouts.filter((workout) => {
      const matchesSearch =
        !term ||
        [
          workout.name,
          workout.description,
          workout.goal,
          workout.difficulty,
          ...(workout.exercises || []).map((item) => item.name),
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(term),
        );

      const matchesDifficulty =
        !difficultyFilter || workout.difficulty === difficultyFilter;

      const matchesGoal = !goalFilter || workout.goal === goalFilter;

      return matchesSearch && matchesDifficulty && matchesGoal;
    });
  }, [workouts, search, difficultyFilter, goalFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWorkouts.length / PAGE_SIZE),
  );

  useEffect(() => {
    setPage((previous) => Math.min(previous, totalPages));
  }, [totalPages]);

  const paginatedWorkouts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;

    return filteredWorkouts.slice(start, start + PAGE_SIZE);
  }, [filteredWorkouts, page]);

  const filteredMembers = useMemo(() => {
    const term = memberSearch.trim().toLowerCase();

    return members.filter((member) =>
      [member.name, member.email].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(term),
      ),
    );
  }, [members, memberSearch]);

  const resetFilters = () => {
    setSearch("");
    setDifficultyFilter("");
    setGoalFilter("");
    setPage(1);
  };

  // ====================================================
  // DIFFICULTY STYLING
  // ====================================================

  const difficultyColor = (difficulty) => {
    switch (String(difficulty).toLowerCase()) {
      case "beginner":
        return "text-green-400";

      case "intermediate":
        return "text-amber-400";

      case "advanced":
        return "text-red-400";

      default:
        return "text-[#A1A1AA]";
    }
  };

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="min-h-screen bg-[#111317] p-4 font-body text-[#F5F5F5] sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-white">
            Workouts Management
          </h1>

          <p className="mt-1 text-sm text-[#A1A1AA]">
            Create, manage and assign workout plans to gym members.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button data-compact-action className={primaryButton} onClick={openCreate}>
            <Plus size={19} />
            Add Workout
          </button>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} />
            {success}
          </div>

          <button aria-label="Dismiss message" onClick={() => setSuccess("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5">
          <ErrorMessage message={error} />
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Workouts"
          value={stats.total}
          icon={Dumbbell}
          loading={loading}
        />

        <StatCard
          title="Total Exercises"
          value={stats.exercises}
          icon={ListChecks}
          loading={loading}
        />

        <StatCard
          title="Assigned Members"
          value={stats.assigned}
          icon={Users}
          loading={loading}
        />
      </div>

      {/* Sample data management disabled */}
      {false && sampleCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#30343B] bg-[#1C1F24] p-4">
          <div className="flex items-center gap-3">
            <Database size={20} className="text-[#FF7417]" />

            <p className="text-sm text-[#A1A1AA]">
              {sampleCount} development sample workouts are currently in the
              database.
            </p>
          </div>

          <button
            onClick={() => {
              setModalError("");
              setModal("removeSamples");
            }}
            className="flex items-center gap-2 text-sm font-medium text-red-400 hover:text-red-300"
          >
            <Trash2 size={16} />
            Remove Sample Data
          </button>
        </div>
      )}

      {/* Search and filters */}
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative w-full xl:max-w-sm">
          <Search
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A]"
          />

          <input
            type="search"
            placeholder="Search workouts..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[#A1A1AA] bg-white py-3 pl-11 pr-4 text-sm text-[#111317] outline-none placeholder:text-[#71717A] focus:border-[#FF7417] focus:ring-2 focus:ring-[#FF7417]/25"
          />
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            value={difficultyFilter}
            onChange={(event) => setDifficultyFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All Difficulties</option>

            {availableDifficulties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Dropdown>

          <Dropdown
            value={goalFilter}
            onChange={(event) => setGoalFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All Goals</option>

            {availableGoals.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Dropdown>
        </div>

        <div className="flex items-center gap-3">
          {(search || difficultyFilter || goalFilter) && (
            <button data-compact-action className={secondaryButton} onClick={resetFilters}>
              <X size={16} />
              Clear
            </button>
          )}

          <button data-compact-action
            className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
            onClick={fetchWorkouts}
            disabled={loading}
          >
            <RefreshCw size={19} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Workouts table */}
      <div className="overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24]">
        <div className="flex items-center justify-between border-b border-[#30343B] px-5 py-4">
          <h2 className="text-base font-semibold text-white">All Workouts</h2>

          <span className="text-sm text-[#A1A1AA]">
            {filteredWorkouts.length} workouts
          </span>
        </div>

        <div className="ih-table-scroll overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-[#30343B] bg-[#17191D]">
              <tr className="text-sm font-semibold text-[#D4D4D8]">
                <th className="px-5 py-4">Workout Name</th>
                <th className="px-5 py-4">Goal</th>
                <th className="px-5 py-4">Difficulty</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Exercises</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto mb-3 animate-spin text-[#FF7417]"
                    />

                    <p className="text-sm text-[#A1A1AA]">
                      Loading workouts...
                    </p>
                  </td>
                </tr>
              ) : paginatedWorkouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <ClipboardList
                      size={44}
                      strokeWidth={1.5}
                      className="mx-auto mb-4 text-[#71717A]"
                    />

                    <h3 className="font-semibold text-white">
                      No workouts found
                    </h3>

                    <p className="mb-5 mt-2 text-sm text-[#A1A1AA]">
                      {workouts.length === 0
                        ? "Create your first workout to get started."
                        : "Try changing your search or filters."}
                    </p>

                    {workouts.length === 0 ? (
                      <button data-compact-action className={primaryButton} onClick={openCreate}>
                        <Plus size={17} />
                        Add Workout
                      </button>
                    ) : (
                      <button data-compact-action
                        className={secondaryButton}
                        onClick={resetFilters}
                      ><IHActionFilterX size={16} aria-hidden="true"/>
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedWorkouts.map((workout) => (
                  <tr
                    key={workout._id}
                    className="border-b border-[#30343B] transition-colors last:border-b-0 hover:bg-[#25282D]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#30343B] bg-[#25282D]">
                          <Dumbbell size={19} className="text-white" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-white">
                            {workout.name}
                          </p>

                          {workout.description?.startsWith("[DEMO]") && (
                            <p className="mt-1 text-xs text-[#A1A1AA]">
                              Sample workout
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#D4D4D8]">
                      {workout.goal || "—"}
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-medium ${difficultyColor(
                        workout.difficulty,
                      )}`}
                    >
                      {workout.difficulty || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#D4D4D8]">
                      {workout.duration ? `${workout.duration} min` : "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#D4D4D8]">
                      {workout.exercises?.length || 0}
                    </td>

                    <td className="px-5 py-4">
                      <div data-action-row className="flex items-center gap-2">
                        <button
                          title="View workout"
                          aria-label="View workout"
                          className={actionButton+" !bg-[#FF7417] !border-transparent hover:!bg-[#E9650C] hover:!text-white"}
                          onClick={() => openView(workout)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Assign workout"
                          aria-label="Assign workout"
                          className={actionButton+" !bg-green-600 !border-transparent hover:!bg-green-700 hover:!text-white"}
                          onClick={() => openAssign(workout)}
                        >
                          <UserCheck size={17} />
                        </button>

                        <button type="button" title="Duplicate workout" aria-label="Duplicate workout" className={actionButton+" !bg-blue-600 !border-transparent hover:!bg-blue-700 hover:!text-white"} onClick={()=>openEdit(workout,true)}><IHActionCopy size={17} aria-hidden="true"/></button><button
                          title="Edit workout"
                          aria-label="Edit workout"
                          className={actionButton}
                          onClick={() => openEdit(workout)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          title="Delete workout"
                          aria-label="Delete workout"
                          className={actionButton+" !bg-red-600 !border-transparent hover:!bg-red-700 hover:!text-white"}
                          onClick={() => openDelete(workout)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#30343B] px-5 py-4">
          <p className="text-sm text-[#A1A1AA]">
            Showing{" "}
            {filteredWorkouts.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filteredWorkouts.length)} of{" "}
            {filteredWorkouts.length} workouts
          </p>

          <div className="flex items-center gap-2">
            <button
              className="ih-page-button"
              disabled={page <= 1}
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm text-white">
              {page} / {totalPages}
            </span>

            <button
              className="ih-page-button"
              disabled={page >= totalPages}
              onClick={() =>
                setPage((previous) => Math.min(totalPages, previous + 1))
              }
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* CREATE AND EDIT MODAL */}
      <Modal
        error={modalError}
        open={modal === "create" || modal === "edit"}
        onClose={closeModal}
        busy={submitting}
        title={modal === "edit" ? "Edit Workout" : "Add New Workout"}
        subtitle="Configure workout details and exercises."
        footer={
          <>
            <button data-compact-action
              className={secondaryButton}
              onClick={closeModal}
              disabled={submitting}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>

            <button data-compact-action
              className={primaryButton}
              onClick={handleSave}
              disabled={submitting}
            >
              {submitting && <Loader2 size={17} className="animate-spin" />}

              {modal === "edit" ? "Save Changes" : "Create Workout"}
            </button>
          </>
        }
      >
        <WorkoutForm
          form={form}
          setForm={setForm}
          submitting={submitting}
        />
      </Modal>

      {/* VIEW WORKOUT MODAL */}
      <Modal
        error={modalError}
        open={modal === "view"}
        onClose={closeModal}
        title="Workout Details"
        subtitle={currentWorkout?.name}
        footer={
          <>
            <button data-compact-action className={secondaryButton} onClick={closeModal}><IHActionX size={16} aria-hidden="true"/>
              Close
            </button>

            <button data-compact-action
              className={primaryButton}
              onClick={() => openEdit(currentWorkout)}
            >
              <Edit size={17} />
              Edit Workout
            </button>
          </>
        }
      >
        {currentWorkout && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#30343B] bg-[#111317] p-5">
              <h3 className="mb-2 text-sm font-semibold text-[#FF7417]">
                Description
              </h3>

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#D4D4D8]">
                {currentWorkout.description || "No description provided."}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Goal",
                  value: currentWorkout.goal,
                },
                {
                  label: "Difficulty",
                  value: currentWorkout.difficulty,
                },
                {
                  label: "Duration",
                  value: `${currentWorkout.duration} min`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-[#30343B] bg-[#111317] p-4"
                >
                  <p className="mb-2 text-xs text-[#FF7417]">{item.label}</p>

                  <p className="text-sm font-semibold text-white">
                    {item.value || "—"}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#FF7417]">
                Exercises
              </h3>

              <WorkoutSchedule workout={currentWorkout} />
            </div>
          </div>
        )}
      </Modal>

      {/* ASSIGN WORKOUT MODAL */}
      <Modal
        error={modalError}
        open={modal === "assign"}
        onClose={closeModal}
        busy={submitting}
        title="Assign Workout"
        subtitle="Select or unselect members to update assignments."
        maxWidth="max-w-xl"
        footer={
          <>
            <button data-compact-action
              className={secondaryButton}
              onClick={closeModal}
              disabled={submitting}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>

            <button data-compact-action
              className={primaryButton}
              onClick={handleAssign}
              disabled={submitting || membersLoading}
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <UserCheck size={17} />
              )}
              Assign Workout
            </button>
          </>
        }
      >
        <div className="space-y-4">

          <div className="rounded-lg border border-[#30343B] bg-[#111317] p-4">
            <p className="text-xs font-semibold text-[#FF7417]">
              Selected Workout
            </p>

            <p className="mt-2 font-semibold text-white">
              {currentWorkout?.name}
            </p>
          </div>

          <div>
            <label className={labelClass}>Search Members</label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
              />

              <input
                className={`${inputClass} pl-10`}
                placeholder="Search by name or email..."
                value={memberSearch}
                onChange={(event) => setMemberSearch(event.target.value)}
              />
            </div>
          </div>

          {membersLoading ? (
            <div className="flex justify-center p-6">
              <Loader2 size={26} className="animate-spin text-[#FF7417]" />
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#30343B] p-6 text-center text-sm text-[#A1A1AA]">
              No approved members found.
            </div>
          ) : (
            <div className="max-h-[300px] space-y-2 overflow-y-auto overscroll-contain">
              {filteredMembers.map((member) => (
                <label
                  key={member._id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    assignMemberId.includes(member._id)
                      ? "border-[#FF7417] bg-[#FF7417]/10"
                      : "border-[#30343B] bg-[#111317] hover:bg-[#25282D]"
                  }`}
                >
                  <input
                    type="checkbox" data-iron-check="true"
                    checked={assignMemberId.includes(member._id)} disabled={member.active!==true&&!assignMemberId.includes(member._id)}
                    onChange={()=>setAssignMemberId(prev=>prev.includes(member._id)?prev.filter(id=>id!==member._id):[...prev,member._id])}
                    className="accent-[#FF7417]"
                  />

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-sm font-semibold text-white">
                    {(member.name || "M")
                      .split(" ")
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {member.name}
                    </p>

                    <p className="truncate text-xs text-[#A1A1AA]">
                      {member.email}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* DELETE CONFIRMATION */}
      <Modal
        error={modalError}
        open={modal === "delete"}
        onClose={closeModal}
        busy={submitting}
        title="Delete Workout"
        headerIcon={
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7417]/10 text-white">
            <Trash2 size={24} strokeWidth={1.8} aria-hidden="true" />
          </div>
        }
        maxWidth="max-w-md"
        footer={
          <>
            <button data-compact-action
              className={secondaryButton}
              onClick={closeModal}
              disabled={submitting}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>

            <button data-compact-action
              className={dangerButton}
              onClick={handleDelete}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
              Delete Workout
            </button>
          </>
        }
      >
        <div className="space-y-4">


          <p className="text-sm leading-relaxed text-[#D4D4D8]">
            Are you sure you want to delete{" "}
            <strong className="text-white">{currentWorkout?.name}</strong>?
          </p>

          <p className="text-sm text-[#A1A1AA]">
            This will also remove its existing workout assignments. This action
            cannot be undone.
          </p>
        </div>
      </Modal>

      {/* LOAD SAMPLE DATA MODAL */}
      <Modal
        error={modalError}
        open={false}
        onClose={closeModal}
        busy={submitting}
        title="Load Sample Workouts"
        subtitle="Development and testing data"
        maxWidth="max-w-xl"
        footer={
          <>
            <button data-compact-action
              className={secondaryButton}
              onClick={closeModal}
              disabled={submitting}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>

            <button data-compact-action
              className={primaryButton}
              onClick={handleLoadSamples}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Database size={17} />
              )}
              Load Sample Data
            </button>
          </>
        }
      >
        <div className="space-y-4">

          <p className="text-sm leading-relaxed text-[#A1A1AA]">
            The following sample workouts will be saved to your database using
            the existing API. Workouts with matching names will be skipped.
          </p>

          {sampleWorkouts.map((workout) => (
            <div
              key={workout.name}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#30343B] bg-[#111317] p-4"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {workout.name}
                </p>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {workout.difficulty} · {workout.duration} min
                </p>
              </div>

              <span className="shrink-0 text-xs text-[#FF7417]">
                {workout.exercises.length} exercises
              </span>
            </div>
          ))}
        </div>
      </Modal>

      {/* REMOVE SAMPLE DATA MODAL */}
      <Modal
        error={modalError}
        open={false}
        onClose={closeModal}
        busy={submitting}
        title="Remove Sample Data"
        maxWidth="max-w-md"
        footer={
          <>
            <button data-compact-action
              className={secondaryButton}
              onClick={closeModal}
              disabled={submitting}
            ><IHActionX size={16} aria-hidden="true"/>
              Cancel
            </button>

            <button data-compact-action
              className={dangerButton}
              onClick={handleRemoveSamples}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
              Remove Samples
            </button>
          </>
        }
      >
        <div className="space-y-4">

          <p className="text-sm leading-relaxed text-[#D4D4D8]">
            This will remove workouts matching the original sample names and
            descriptions, including their assignments.
          </p>

          <p className="text-sm text-[#A1A1AA]">
            Modified sample workouts and other workout records will not be
            removed unless their names and descriptions match the samples.
          </p>
        </div>
      </Modal>
    </div>
  );
}
