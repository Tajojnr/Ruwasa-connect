import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapView } from "@/components/Map";
import { FacilityRegistry, FieldWorkbench, InformationHub, PilotAnalytics, ResidentEnhancedReport, ServiceRequestCentre } from "@/pages/PilotUpgrade";
import { FacilityRequestForms, FieldCheckIn, NotificationCentre } from "@/pages/PilotExpansion";
import { FacilityRegistryEnhanced, PilotAnalyticsEnhanced } from "@/pages/InteractiveUpgrade";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpenCheck,
  Building2,
  Camera,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CircleDot,
  Clock3,
  Droplet,
  Download,
  FilePlus,
  Filter,
  Flag,
  FileLock2,
  FolderKanban,
  HeartPulse,
  ImagePlus,
  LayoutDashboard,
  LifeBuoy,
  LocateFixed,
  MapPin,
  MapPinned,
  Megaphone,
  Menu,
  Navigation,
  Radio,
  Search,
  Send,
  ShieldCheck,
  School,
  Stethoscope,
  UploadCloud,
  UserRoundCheck,
  UsersRound,
  Waves,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  caseStatusOrder,
  casesToOperationsCsv,
  communityUpdates,
  createTrackingReference,
  demoCases,
  getCaseStatusProgress,
  getCsvDownloadPayload,
  getRoleNavigation,
  isActiveCase,
  mapPoints,
  performanceWeeks,
  reportCategories,
  serviceAreas,
  type CasePriority,
  type CaseRecord,
  type CaseStatus,
} from "@shared/demoData";
import { fieldTasks, getFacilityHealthSummary, hygieneResources, pilotFacilities, type FieldTask } from "@shared/pilotData";

const viewLabels: Record<string, string> = {
  "/": "Operations overview",
  "/analytics": "Pilot analytics",
  "/report": "Resident report",
  "/requests": "Specialised requests",
  "/facility-requests": "Facility WASH forms",
  "/cases": "Case management",
  "/field": "Field workboard",
  "/field-checkin": "Field check-in",
  "/facilities": "Facility registry",
  "/updates": "Community updates",
  "/notifications": "Notification centre",
  "/resources": "WASH information",
  "/coverage": "Service coverage",
};

const navItems = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/analytics", label: "Pilot analytics", icon: Activity },
  { path: "/report", label: "Report issue", icon: FilePlus },
  { path: "/requests", label: "Service requests", icon: HeartPulse },
  { path: "/facility-requests", label: "Facility WASH forms", icon: Building2 },
  { path: "/cases", label: "Case management", icon: FolderKanban },
  { path: "/field", label: "Field workboard", icon: ClipboardCheck },
  { path: "/field-checkin", label: "Field check-in", icon: LocateFixed },
  { path: "/facilities", label: "Facility registry", icon: Building2 },
  { path: "/updates", label: "Community updates", icon: Megaphone },
  { path: "/notifications", label: "Notification centre", icon: Bell },
  { path: "/resources", label: "WASH information", icon: BookOpenCheck },
  { path: "/coverage", label: "Coverage map", icon: MapPinned },
];

type DemoRole = "Resident" | "Field Team" | "Manager";

const demoRoles: Array<{ role: DemoRole; description: string; defaultPath: string; initials: string }> = [
  { role: "Resident", description: "Submit reports and follow community notices", defaultPath: "/report", initials: "R" },
  { role: "Field Team", description: "Review assigned work and field coverage", defaultPath: "/cases", initials: "FT" },
  { role: "Manager", description: "Coordinate service performance and response", defaultPath: "/", initials: "M" },
];

function downloadOperationsCsv(cases: CaseRecord[]) {
  const payload = getCsvDownloadPayload(cases);
  const blob = new Blob([payload.contents], { type: payload.contentType });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = payload.filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(href);
  toast.success("CSV report downloaded", { description: "Pilot case triage and resolution data is ready to share." });
}

function RoleSwitcher({ role, onChange }: { role: DemoRole; onChange: (role: DemoRole) => void }) {
  const active = demoRoles.find(item => item.role === role) ?? demoRoles[2];
  return <DropdownMenu><DropdownMenuTrigger asChild><button className="flex h-10 items-center gap-2 rounded-xl border border-teal-950/10 bg-white px-2.5 text-left shadow-sm transition-colors hover:bg-teal-50"><span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#d8eeea] px-1 text-[9px] font-bold text-[#286372]">{active.initials}</span><span className="hidden sm:block"><span className="block text-[9px] leading-none text-slate-500">Demo view</span><span className="mt-0.5 block text-xs font-semibold text-[#315563]">{active.role}</span></span><ChevronRight className="h-3.5 w-3.5 rotate-90 text-slate-400" /></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-72 rounded-2xl border-teal-950/10 p-1.5 shadow-xl"><div className="px-3 pb-2 pt-2"><p className="mono-label text-[9px] uppercase text-teal-700">Meeting role switcher</p><p className="mt-1 text-xs text-slate-500">Choose a perspective for the demo.</p></div>{demoRoles.map(item => <DropdownMenuItem key={item.role} onClick={() => onChange(item.role)} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${item.role === role ? "bg-[#eaf6f3]" : ""}`}><span className={`flex h-8 min-w-8 items-center justify-center rounded-lg text-[10px] font-bold ${item.role === role ? "bg-[#1d6574] text-white" : "bg-slate-100 text-slate-600"}`}>{item.initials}</span><span><span className="block text-sm font-semibold text-[#294f5f]">{item.role}</span><span className="mt-0.5 block text-[11px] leading-4 text-slate-500">{item.description}</span></span>{item.role === role && <Check className="ml-auto h-4 w-4 text-[#247879]" />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}

function StatusPill({ status }: { status: CaseStatus }) {
  const tone = {
    Submitted: "bg-slate-100 text-slate-700",
    Received: "bg-sky-100 text-sky-800",
    "Under Review": "bg-violet-100 text-violet-800",
    Assigned: "bg-cyan-100 text-cyan-800",
    "In Progress": "bg-amber-100 text-amber-900",
    Resolved: "bg-emerald-100 text-emerald-800",
    Closed: "bg-slate-200 text-slate-700",
  }[status];

  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone}`}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{status}</span>;
}

function PriorityPill({ priority }: { priority: CasePriority }) {
  const tone = {
    Emergency: "border-red-200 bg-red-50 text-red-800",
    High: "border-orange-200 bg-orange-50 text-orange-800",
    Medium: "border-teal-200 bg-teal-50 text-teal-800",
    Low: "border-slate-200 bg-slate-50 text-slate-700",
  }[priority];

  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{priority}</span>;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <p className="mono-label mb-2 text-[10px] font-medium uppercase text-teal-700">{eyebrow}</p>
        <h1 className="display-serif text-3xl leading-tight tracking-tight text-[#17394c] sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, detail, accent, icon: Icon }: { label: string; value: string; detail: string; accent: string; icon: typeof Activity }) {
  return (
    <div className="app-card rise-in relative overflow-hidden rounded-2xl p-5">
      <div className={`absolute right-0 top-0 h-20 w-20 -translate-y-7 translate-x-7 rounded-full opacity-80 ${accent}`} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-[10px] font-medium uppercase text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#183b4c]">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{detail}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/65 shadow-sm"><Icon className="h-4 w-4 text-[#286b78]" /></div>
      </div>
    </div>
  );
}

function SectionTitle({ overline, title, right }: { overline?: string; title: string; right?: ReactNode }) {
  return <div className="mb-4 flex items-end justify-between gap-4"><div>{overline && <p className="mono-label mb-1 text-[10px] uppercase text-teal-700">{overline}</p>}<h2 className="text-base font-semibold tracking-tight text-[#1d4052]">{title}</h2></div>{right}</div>;
}

function OperationsOverview({ cases, onNavigate, role }: { cases: CaseRecord[]; onNavigate: (path: string) => void; role: DemoRole }) {
  const activeCases = cases.filter(caseItem => isActiveCase(caseItem.status));
  const priorityCases = activeCases.filter(caseItem => caseItem.priority === "Emergency" || caseItem.priority === "High");
  const maxCount = Math.max(...performanceWeeks.flatMap(point => [point.received, point.resolved]));

  return (
    <>
      <PageHeader
        eyebrow="RUWASA operations workspace · demo scenario"
        title="Make every water-service issue visible, actionable, and accountable."
        description="An illustrative pilot view for coordinating community reports, field response, and service coverage across Jere, Konduga, and Mafa LGAs."
        action={<div className="flex flex-wrap gap-2">{role === "Manager" && <Button onClick={() => downloadOperationsCsv(cases)} variant="outline" className="h-11 rounded-xl border-[#b9d8d3] bg-white px-4 text-[#236473] hover:bg-teal-50"><Download className="mr-2 h-4 w-4" />Export CSV</Button>}<Button onClick={() => onNavigate("/report")} className="h-11 rounded-xl bg-[#1d6574] px-5 text-white shadow-[0_10px_22px_rgba(29,101,116,0.2)] hover:bg-[#155766]"><FilePlus className="mr-2 h-4 w-4" />Log a service issue</Button></div>}
      />

      <div className="mb-6 rounded-2xl border border-amber-200 bg-[linear-gradient(90deg,#fff8e9,#fffdf8)] p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100"><AlertTriangle className="h-4 w-4 text-amber-800" /></div><div><p className="text-sm font-semibold text-amber-950">1 emergency issue requires field attention</p><p className="mt-0.5 text-xs text-amber-800">Gongulong Health Post Borehole in Jere is currently without water.</p></div></div>
          <button onClick={() => onNavigate("/cases")} className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 hover:text-amber-700">Open priority queue <ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Service coverage" value="91%" detail="174 monitored facilities" accent="bg-teal-100" icon={MapPinned} />
        <MetricCard label="Active cases" value={String(activeCases.length).padStart(2, "0")} detail={`${priorityCases.length} priority issues in queue`} accent="bg-orange-100" icon={FolderKanban} />
        <MetricCard label="Resolution rate" value="86%" detail="Up 4.2% from last week" accent="bg-emerald-100" icon={CheckCircle2} />
        <MetricCard label="First response" value="2h 18m" detail="Median, last 7 days" accent="bg-sky-100" icon={Clock3} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
        <section className="app-card rounded-2xl p-5 sm:p-6">
          <SectionTitle overline="Weekly service pulse" title="Reports received and resolved" right={<span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-800">7-day view</span>} />
          <div className="mt-5 flex h-48 items-end gap-2 sm:gap-3">
            {performanceWeeks.map(point => <div key={point.label} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="flex flex-1 items-end justify-center gap-1.5"><div className="w-[35%] rounded-t-md bg-[#9dd5d0] transition-all" style={{ height: `${Math.round((point.received / maxCount) * 100)}%` }} title={`${point.received} received`} /><div className="w-[35%] rounded-t-md bg-[#276a78] transition-all" style={{ height: `${Math.round((point.resolved / maxCount) * 100)}%` }} title={`${point.resolved} resolved`} /></div><span className="text-center text-[10px] font-medium text-slate-500">{point.label}</span></div>)}
          </div>
          <div className="mt-4 flex items-center gap-5 border-t border-teal-950/5 pt-4 text-[11px] text-slate-600"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#9dd5d0]" />Reports received</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#276a78]" />Cases resolved</span><span className="ml-auto font-medium text-emerald-700">+17% closure momentum</span></div>
        </section>

        <section className="app-card rounded-2xl p-5 sm:p-6">
          <SectionTitle overline="Coverage health" title="Service-area signal" right={<button onClick={() => onNavigate("/coverage")} className="text-xs font-semibold text-teal-800 hover:text-teal-700">Map view</button>} />
          <div className="space-y-4">
            {serviceAreas.slice(0, 3).map(area => <div key={area.name}><div className="mb-1.5 flex items-center justify-between gap-3"><div><p className="text-xs font-semibold text-[#294b5a]">{area.name}</p><p className="mt-0.5 text-[10px] text-slate-500">{area.coordination}</p></div><span className="text-sm font-semibold text-[#1d6574]">{area.coverage}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-teal-50"><div className="h-full rounded-full bg-[#54a6a1]" style={{ width: `${area.coverage}%` }} /></div></div>)}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
        <section className="app-card overflow-hidden rounded-2xl">
          <div className="flex flex-col gap-3 border-b border-teal-950/5 p-5 sm:flex-row sm:items-center sm:justify-between"><SectionTitle overline="Live workload" title="Priority case queue" /><button onClick={() => onNavigate("/cases")} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-teal-700">View all cases <ArrowRight className="h-3.5 w-3.5" /></button></div>
          <div className="divide-y divide-teal-950/5">
            {priorityCases.slice(0, 3).map(caseItem => <button key={caseItem.id} onClick={() => onNavigate("/cases")} className="grid w-full gap-3 p-4 text-left transition-colors hover:bg-teal-50/50 sm:grid-cols-[1.25fr_1fr_auto] sm:items-center sm:px-5"><div><p className="font-mono text-[10px] text-slate-500">{caseItem.id}</p><p className="mt-1 text-sm font-semibold text-[#244757]">{caseItem.category}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" />{caseItem.location}</p></div><div className="flex flex-wrap gap-2"><PriorityPill priority={caseItem.priority} /><StatusPill status={caseItem.status} /></div><ChevronRight className="hidden h-4 w-4 text-slate-400 sm:block" /></button>)}
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl bg-[#1d4c60] p-5 text-white shadow-[0_14px_35px_rgba(27,69,88,0.18)] sm:p-6">
          <div className="flex items-center justify-between"><span className="mono-label text-[10px] text-teal-100">Community signal</span><Bell className="h-4 w-4 text-teal-200" /></div>
          <p className="display-serif mt-6 text-2xl leading-snug">Community updates help people plan with confidence.</p>
          <p className="mt-3 text-sm leading-6 text-teal-50/80">Share planned maintenance, supply notices, and service alerts from one operational channel.</p>
          <Button onClick={() => onNavigate("/updates")} variant="outline" className="mt-6 h-10 rounded-xl border-white/25 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white">View updates <ArrowUpRight className="ml-2 h-4 w-4" /></Button>
        </section>
      </div>
    </>
  );
}

function ResidentReport({ cases, onSubmitted }: { cases: CaseRecord[]; onSubmitted: (item: CaseRecord) => void }) {
  const [stage, setStage] = useState(1);
  const [complete, setComplete] = useState<CaseRecord | null>(null);
  const [form, setForm] = useState({ category: reportCategories[0].title, priority: "High" as CasePriority, location: "", detail: "", description: "" });
  const steps = ["Issue type", "Location", "Details"];
  const canAdvance = stage === 1 || (stage === 2 ? Boolean(form.location) : Boolean(form.description.trim()));

  const submitReport = () => {
    const id = createTrackingReference(new Date(), 840 + cases.length + 1);
    const newCase: CaseRecord = {
      id,
      category: form.category,
      location: form.location,
      lga: "Maiduguri",
      priority: form.priority,
      status: "Submitted",
      reportedAt: "Just now",
      reporter: "Resident report",
      description: form.description,
      assignedTo: "Triage queue",
      coordinate: { lat: 11.8384, lng: 13.1512 },
      update: "Your report has been received by the RUWASA triage desk.",
    };
    onSubmitted(newCase);
    setComplete(newCase);
    toast.success("Report submitted", { description: `${id} is ready to share with the resident.` });
  };

  if (complete) {
    return <div className="mx-auto max-w-3xl"><PageHeader eyebrow="Resident reporting · demo flow" title="Your report is now in the service queue." description="This confirmation view gives residents a simple reference to use whenever they need an update." /><div className="app-card rise-in overflow-hidden rounded-3xl"><div className="bg-[radial-gradient(circle_at_top_right,#72b8b2,transparent_40%),linear-gradient(135deg,#1c4e61,#285f72)] p-7 text-white sm:p-9"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><CheckCircle2 className="h-6 w-6" /></div><p className="mono-label mt-7 text-[10px] text-teal-100">Your tracking reference</p><p className="mt-2 font-mono text-3xl font-medium tracking-[0.08em] sm:text-4xl">{complete.id}</p><p className="mt-4 max-w-xl text-sm leading-6 text-teal-50/85">Keep this reference to follow the progress of your {complete.category.toLowerCase()} report at {complete.location}.</p></div><div className="p-6 sm:p-8"><div className="grid gap-4 rounded-2xl bg-[#f1f8f6] p-5 sm:grid-cols-3"><div><p className="mono-label text-[9px] uppercase text-slate-500">Status</p><div className="mt-2"><StatusPill status={complete.status} /></div></div><div><p className="mono-label text-[9px] uppercase text-slate-500">Response target</p><p className="mt-2 text-sm font-semibold text-[#214759]">Within 4 hours</p></div><div><p className="mono-label text-[9px] uppercase text-slate-500">Next step</p><p className="mt-2 text-sm font-semibold text-[#214759]">Triage review</p></div></div><div className="mt-7 flex flex-col gap-3 sm:flex-row"><Button onClick={() => { setComplete(null); setStage(1); setForm({ category: reportCategories[0].title, priority: "High", location: "", detail: "", description: "" }); }} className="h-11 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]"><FilePlus className="mr-2 h-4 w-4" />Submit another report</Button><Button onClick={() => toast.info("Demo tracking view", { description: "In the complete platform, residents can enter a reference to view live case updates." })} variant="outline" className="h-11 rounded-xl border-[#bddbd7] bg-white px-5 text-[#1d6574] hover:bg-teal-50">Check report status <ArrowRight className="ml-2 h-4 w-4" /></Button></div></div></div></div>;
  }

  return <div className="mx-auto max-w-5xl"><PageHeader eyebrow="Community portal · demo flow" title="Report a water-service issue in a few clear steps." description="Designed for community members, schools, and health facilities to make service needs visible to the right team." /><div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]"><aside className="rounded-3xl bg-[#1d4c60] p-6 text-white sm:p-7"><Droplet className="h-7 w-7 text-teal-200" /><h2 className="display-serif mt-10 text-2xl leading-snug">A simple report can activate a response.</h2><p className="mt-4 text-sm leading-6 text-teal-50/80">Every submission is given a visible tracking reference and added to the operational triage queue.</p><div className="mt-10 space-y-5">{steps.map((label, index) => <div key={label} className="flex gap-3"><div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${stage > index + 1 ? "border-teal-200 bg-teal-200 text-[#1d4c60]" : stage === index + 1 ? "border-white bg-white text-[#1d4c60]" : "border-white/30 text-white/60"}`}>{stage > index + 1 ? <Check className="h-3.5 w-3.5" /> : index + 1}</div><div><p className="text-sm font-semibold">{label}</p><p className="mt-1 text-xs text-teal-100/65">{["Classify the service need", "Tell us where help is needed", "Add context for the field team"][index]}</p></div></div>)}</div><div className="mt-10 rounded-2xl border border-white/12 bg-white/8 p-4"><p className="mono-label text-[9px] text-teal-200">Demo scenario</p><p className="mt-2 text-xs leading-5 text-teal-50/85">Illustrative data is used throughout this presentation workspace. It does not represent live service records.</p></div></aside>
  <section className="app-card rounded-3xl p-5 sm:p-7"><div className="mb-7 flex items-center justify-between"><div><p className="mono-label text-[10px] uppercase text-teal-700">Step {stage} of 3</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-[#1d4052]">{steps[stage - 1]}</h2></div><span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800">About 2 minutes</span></div><div className="mb-7 flex gap-1.5">{steps.map((_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < stage ? "bg-[#2e7d83]" : "bg-teal-950/10"}`} />)}</div>
    {stage === 1 && <div><p className="mb-4 text-sm font-medium text-slate-700">What best describes the issue?</p><div className="grid gap-3 sm:grid-cols-2">{reportCategories.map((category, index) => { const Icon = [Wrench, Droplet, Waves, LifeBuoy][index]; const selected = form.category === category.title; return <button key={category.title} onClick={() => setForm(current => ({ ...current, category: category.title }))} className={`rounded-2xl border p-4 text-left transition-all ${selected ? "border-[#4c9c99] bg-[#eef9f7] shadow-[0_6px_15px_rgba(42,116,121,0.1)]" : "border-slate-200 bg-white hover:border-[#9bcbc6] hover:bg-[#fbfefd]"}`}><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${selected ? "bg-[#2d7f81] text-white" : "bg-slate-100 text-[#2d6977]"}`}><Icon className="h-4 w-4" /></div><p className="mt-4 text-sm font-semibold text-[#254858]">{category.title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{category.description}</p></button> })}</div><div className="mt-7"><p className="mb-3 text-sm font-medium text-slate-700">How urgent is it?</p><div className="flex flex-wrap gap-2">{(["Emergency", "High", "Medium", "Low"] as CasePriority[]).map(priority => <button key={priority} onClick={() => setForm(current => ({ ...current, priority }))} className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${form.priority === priority ? "border-[#2e7d83] bg-[#2e7d83] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#8cbfba]"}`}>{priority}</button>)}</div></div></div>}
    {stage === 2 && <div className="space-y-5"><div><label className="text-sm font-medium text-slate-700">Service location or facility name</label><Input value={form.location} onChange={event => setForm(current => ({ ...current, location: event.target.value }))} placeholder="e.g. Bulumkutu Primary Health Centre" className="mt-2 h-12 rounded-xl border-slate-200 bg-white px-4" /></div><div><label className="text-sm font-medium text-slate-700">Landmark or nearest community</label><Input value={form.detail} onChange={event => setForm(current => ({ ...current, detail: event.target.value }))} placeholder="e.g. near the main gate / Block C" className="mt-2 h-12 rounded-xl border-slate-200 bg-white px-4" /></div><div className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4"><div className="flex items-start gap-3"><Navigation className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" /><div><p className="text-sm font-semibold text-[#275362]">Location-aware reporting</p><p className="mt-1 text-xs leading-5 text-slate-600">The full product can capture a map point alongside this description to help field teams route a response.</p></div></div></div></div>}
    {stage === 3 && <div className="space-y-5"><div><label className="text-sm font-medium text-slate-700">Describe what happened</label><Textarea value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} placeholder="Tell the service team what you can see, when it began, and who is affected." className="mt-2 min-h-36 rounded-xl border-slate-200 bg-white p-4 leading-6" /></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-medium text-slate-700">Contact number <span className="font-normal text-slate-400">(optional)</span></label><Input placeholder="0800 000 0000" className="mt-2 h-12 rounded-xl border-slate-200 bg-white px-4" /></div><div className="rounded-xl border border-dashed border-[#9dc8c3] bg-[#f8fcfb] p-3"><p className="text-xs font-semibold text-[#285a66]">Photo evidence</p><p className="mt-1 text-[11px] leading-4 text-slate-500">Available in the full mobile app workflow.</p></div></div><label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3"><input type="checkbox" defaultChecked className="mt-0.5 accent-[#2e7d83]" /><span className="text-xs leading-5 text-slate-600">I confirm that this report is accurate to the best of my knowledge.</span></label></div>}
    <div className="mt-8 flex items-center justify-between border-t border-teal-950/5 pt-5"><Button onClick={() => setStage(current => Math.max(1, current - 1))} disabled={stage === 1} variant="ghost" className="h-10 rounded-xl px-3 text-slate-600 disabled:opacity-30">Back</Button>{stage < 3 ? <Button onClick={() => setStage(current => current + 1)} disabled={!canAdvance} className="h-10 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]">Continue <ArrowRight className="ml-2 h-4 w-4" /></Button> : <Button onClick={submitReport} disabled={!canAdvance} className="h-10 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]"><Send className="mr-2 h-4 w-4" />Submit report</Button>}</div>
  </section></div></div>;
}

function CaseManagement({ cases, onChange, role }: { cases: CaseRecord[]; onChange: (cases: CaseRecord[]) => void; role: DemoRole }) {
  const [selectedId, setSelectedId] = useState(cases[0]?.id ?? "");
  const [priorityFilter, setPriorityFilter] = useState<"All" | CasePriority>("All");
  const selected = cases.find(item => item.id === selectedId) ?? cases[0];
  const filtered = priorityFilter === "All" ? cases : cases.filter(item => item.priority === priorityFilter);
  const updateCase = (patch: Partial<CaseRecord>) => { if (!selected) return; onChange(cases.map(item => item.id === selected.id ? { ...item, ...patch } : item)); toast.success("Case updated", { description: `${selected.id} has been updated in the demo queue.` }); };

  if (!selected) return null;
  const stage = getCaseStatusProgress(selected.status);

  return <><PageHeader eyebrow="Pilot operations workflow · Jere, Konduga & Mafa" title="Triage reports with context, ownership, and a visible resolution path." description="Review community-submitted reports from the pilot LGAs, update case status and priority, and keep every stakeholder aligned on progress." action={<div className="flex flex-wrap gap-2">{role === "Manager" && <Button onClick={() => downloadOperationsCsv(cases)} variant="outline" className="h-11 rounded-xl border-[#b9d8d3] bg-white px-4 text-[#236473] hover:bg-teal-50"><Download className="mr-2 h-4 w-4" />Export CSV</Button>}<Button onClick={() => toast.info("Demo assignment", { description: "In the complete platform, managers can assign named field officers and schedules." })} className="h-11 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]"><UsersRound className="mr-2 h-4 w-4" />Assign field team</Button></div>} />
  <div className="mb-5 flex flex-wrap items-center gap-2"><span className="mono-label mr-1 text-[10px] uppercase text-slate-500">Filter priority</span>{(["All", "Emergency", "High", "Medium", "Low"] as const).map(filter => <button key={filter} onClick={() => setPriorityFilter(filter)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${priorityFilter === filter ? "border-[#2d7f81] bg-[#2d7f81] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#9fc7c3]"}`}>{filter}</button>)}</div>
  <div className="grid gap-6 xl:grid-cols-[1.13fr_0.87fr]"><section className="app-card overflow-hidden rounded-2xl"><div className="flex items-center justify-between border-b border-teal-950/5 px-5 py-4"><div><p className="text-sm font-semibold text-[#254b5d]">Active report register</p><p className="mt-0.5 text-xs text-slate-500">{filtered.length} illustrative records</p></div><button onClick={() => toast.info("Filters ready", { description: "Priority filtering is active in this demo view." })} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"><Filter className="h-3.5 w-3.5" /></button></div><div className="divide-y divide-teal-950/5">{filtered.map(item => <button key={item.id} onClick={() => setSelectedId(item.id)} className={`grid w-full gap-3 p-4 text-left transition-colors sm:grid-cols-[1.15fr_auto] sm:items-center sm:px-5 ${selected.id === item.id ? "bg-teal-50/80" : "hover:bg-slate-50"}`}><div><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[10px] text-slate-500">{item.id}</span><PriorityPill priority={item.priority} /></div><p className="mt-2 text-sm font-semibold text-[#244757]">{item.category}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" />{item.location}</p></div><div className="flex items-center gap-2"><StatusPill status={item.status} /><ChevronRight className="h-4 w-4 text-slate-400" /></div></button>)}</div></section>
  <aside className="app-card rounded-2xl p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-mono text-[10px] text-slate-500">{selected.id}</p><h2 className="mt-1 text-lg font-semibold tracking-tight text-[#214454]">{selected.category}</h2></div><PriorityPill priority={selected.priority} /></div><div className="mt-5 rounded-2xl bg-[#f3f9f8] p-4"><p className="text-sm leading-6 text-slate-700">{selected.description}</p><div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#2b6472]"><MapPin className="h-3.5 w-3.5" />{selected.location} · {selected.lga} LGA</div></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="block"><span className="mono-label text-[9px] uppercase text-slate-500">Priority</span><select value={selected.priority} onChange={event => updateCase({ priority: event.target.value as CasePriority })} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#254b5d] outline-none focus:border-[#519b98] focus:ring-2 focus:ring-[#519b98]/20">{(["Emergency", "High", "Medium", "Low"] as CasePriority[]).map(priority => <option key={priority} value={priority}>{priority}</option>)}</select></label><label className="block"><span className="mono-label text-[9px] uppercase text-slate-500">Workflow status</span><select value={selected.status} onChange={event => updateCase({ status: event.target.value as CaseStatus, update: `Status updated to ${event.target.value} in the demo workflow.` })} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#254b5d] outline-none focus:border-[#519b98] focus:ring-2 focus:ring-[#519b98]/20">{caseStatusOrder.map(status => <option key={status} value={status}>{status}</option>)}</select></label></div><div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-[#b7d9d3] px-3 py-3"><UsersRound className="h-4 w-4 text-[#2d7f81]" /><div><p className="text-xs font-semibold text-[#254b5d]">Current owner · {selected.assignedTo}</p><p className="mt-0.5 text-[11px] text-slate-500">{selected.update}</p></div></div><div className="mt-6"><SectionTitle overline="Resolution timeline" title="End-to-end accountability" /><div className="space-y-0">{caseStatusOrder.map((status, index) => { const complete = index <= stage; const current = index === stage; return <div key={status} className="flex gap-3"><div className="flex flex-col items-center"><div className={`flex h-6 w-6 items-center justify-center rounded-full ${complete ? "bg-[#2d7f81] text-white" : "border border-slate-200 bg-white text-slate-300"}`}>{complete ? <Check className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</div>{index < caseStatusOrder.length - 1 && <div className={`h-5 w-px ${index < stage ? "bg-[#7ebbb5]" : "bg-slate-200"}`} />}</div><div className="pb-4"><p className={`text-xs font-semibold ${complete ? "text-[#275362]" : "text-slate-400"}`}>{status}{current && <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 text-[9px] text-teal-800">Current</span>}</p><p className="mt-0.5 text-[10px] text-slate-500">{complete ? index === stage ? selected.update : "Workflow checkpoint completed" : "Pending next action"}</p></div></div> })}</div></div></aside></div></>;
}

function CommunityUpdates() {
  const [filter, setFilter] = useState<"All" | "Alert" | "Maintenance" | "Water Supply">("All");
  const updates = filter === "All" ? communityUpdates : communityUpdates.filter(item => item.type === filter);
  const style = { Alert: { icon: AlertTriangle, tone: "bg-red-50 text-red-800 border-red-100", badge: "bg-red-100 text-red-800" }, Maintenance: { icon: Wrench, tone: "bg-amber-50 text-amber-800 border-amber-100", badge: "bg-amber-100 text-amber-800" }, "Water Supply": { icon: Waves, tone: "bg-teal-50 text-teal-800 border-teal-100", badge: "bg-teal-100 text-teal-800" } };
  return <><PageHeader eyebrow="Community communication · demo scenario" title="Keep communities informed before, during, and after service activity." description="A coordinated noticeboard for maintenance plans, water-supply announcements, and immediate service alerts." action={<Button onClick={() => toast.info("Demo publish flow", { description: "In the live system, authorised staff can publish a notice to selected communities." })} className="h-11 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]"><Megaphone className="mr-2 h-4 w-4" />Create update</Button>} /><div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]"><aside className="overflow-hidden rounded-3xl bg-[#e5f4f1]"><div className="bg-[#1d4c60] p-6 text-white"><Radio className="h-6 w-6 text-teal-200" /><p className="display-serif mt-8 text-2xl leading-snug">Clear updates build trust in every service response.</p><p className="mt-4 text-sm leading-6 text-teal-50/80">Use a consistent channel to reduce uncertainty and help communities plan around temporary disruption.</p></div><div className="p-6"><p className="mono-label text-[10px] uppercase text-teal-800">Notice reach · demo</p><div className="mt-5 space-y-4"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#285262]">LGAs addressed</span><span className="text-lg font-semibold text-[#245363]">04</span></div><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#285262]">Active notices</span><span className="text-lg font-semibold text-[#245363]">03</span></div><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#285262]">Priority alerts</span><span className="text-lg font-semibold text-[#b05241]">01</span></div></div></div></aside><section><div className="mb-4 flex flex-wrap gap-2">{(["All", "Alert", "Maintenance", "Water Supply"] as const).map(item => <button key={item} onClick={() => setFilter(item)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${filter === item ? "border-[#2d7f81] bg-[#2d7f81] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#9fc7c3]"}`}>{item}</button>)}</div><div className="space-y-4">{updates.map(update => { const type = style[update.type]; const Icon = type.icon; return <article key={update.id} className={`app-card rise-in rounded-2xl border p-5 ${type.tone}`}><div className="flex flex-col gap-4 sm:flex-row sm:items-start"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70"><Icon className="h-4 w-4" /></div><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${type.badge}`}>{update.type}</span><span className="text-[11px] text-slate-500">{update.publishedAt}</span></div><h2 className="mt-3 text-base font-semibold tracking-tight text-[#274b5b]">{update.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{update.body}</p><div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#306879]"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{update.area}</span><span className="flex items-center gap-1"><Flag className="h-3.5 w-3.5" />{update.urgency}</span></div></div><button onClick={() => toast.info("Update detail", { description: "This demo card can link to a full, shareable community notice." })} className="hidden text-xs font-semibold text-[#2d7180] hover:text-[#185e6e] sm:inline-flex">Open <ArrowUpRight className="ml-1 h-3.5 w-3.5" /></button></div></article> })}</div></section></div></>;
}

function ServiceCoverage({ cases }: { cases: CaseRecord[] }) {
  const [layer, setLayer] = useState<"All" | "Priority cases" | "Facilities">("All");
  const [query, setQuery] = useState("");
  const [mapReady, setMapReady] = useState(false);
  const visibleFacilities = serviceAreas.filter(area => area.name.toLowerCase().includes(query.toLowerCase()) || area.coordination.toLowerCase().includes(query.toLowerCase()));
  const renderMap = (map: google.maps.Map) => {
    map.setOptions({ mapTypeControl: false, streetViewControl: false, fullscreenControl: true, zoomControl: true });
    const visiblePointIds = new Set(layer === "All" ? mapPoints.map(point => point.id) : layer === "Priority cases" ? mapPoints.filter(point => point.type === "case" && (point.priority === "Emergency" || point.priority === "High")).map(point => point.id) : mapPoints.filter(point => point.type === "facility").map(point => point.id));
    mapPoints.filter(point => visiblePointIds.has(point.id)).forEach(point => {
      const pin = document.createElement("div");
      pin.className = `map-pin ${point.type === "facility" ? "map-pin-facility" : `map-pin-${point.priority.toLowerCase()}`}`;
      pin.textContent = point.type === "facility" ? "F" : point.priority === "Emergency" ? "!" : "•";
      new google.maps.marker.AdvancedMarkerElement({ map, position: point.position, title: point.title, content: pin });
    });
    [
      { center: { lat: 11.84, lng: 13.15 }, radius: 16000, color: "#3d8c92" },
      { center: { lat: 11.66, lng: 13.42 }, radius: 11000, color: "#6ba89f" },
    ].forEach(area => new google.maps.Circle({ map, center: area.center, radius: area.radius, strokeColor: area.color, strokeOpacity: 0.7, strokeWeight: 1.5, fillColor: area.color, fillOpacity: 0.09 }));
  };
  const liveCaseCount = cases.filter(caseItem => isActiveCase(caseItem.status)).length;
  return <><PageHeader eyebrow="GIS service intelligence · demo scenario" title="See where cases concentrate and where service coverage needs attention." description="A location-aware operational view to support prioritisation, field-team coordination, and facility oversight." action={<Button onClick={() => toast.info("Demo export", { description: "The complete dashboard can export the current map view for field coordination." })} variant="outline" className="h-11 rounded-xl border-[#b9d8d3] bg-white px-5 text-[#236473] hover:bg-teal-50"><ArrowUpRight className="mr-2 h-4 w-4" />Export map view</Button>} />
  <div className="grid gap-6 xl:grid-cols-[1.42fr_0.58fr]"><section className="app-card relative overflow-hidden rounded-2xl"><div className="absolute left-5 top-5 z-20 flex max-w-[calc(100%-2.5rem)] flex-wrap gap-2 rounded-2xl bg-white/95 p-2 shadow-lg backdrop-blur"><span className="px-2 py-1.5 text-[10px] font-semibold text-slate-500">Map layers</span>{(["All", "Priority cases", "Facilities"] as const).map(item => <button key={item} onClick={() => { setMapReady(false); setLayer(item); }} className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${layer === item ? "bg-[#1d6574] text-white" : "text-slate-600 hover:bg-teal-50"}`}>{item}</button>)}</div><div className={`absolute inset-0 z-10 transition-opacity duration-300 ${mapReady ? "pointer-events-none opacity-0" : "opacity-100"}`} aria-hidden={mapReady}><div className="h-full w-full bg-[linear-gradient(135deg,#dcefeb,#f5f8ef_48%,#d9e9e4)]"><svg viewBox="0 0 760 490" className="h-full w-full" preserveAspectRatio="none"><path d="M-30 408C91 328 140 354 229 286S356 257 424 170S609 151 789 31" fill="none" stroke="#8ebeb8" strokeWidth="2" opacity=".42" /><path d="M-31 123C78 156 150 108 250 157S419 249 516 199S655 113 790 145" fill="none" stroke="#a3c8c1" strokeWidth="1.3" opacity=".55" strokeDasharray="7 6" /><path d="M96 -20C166 60 104 151 186 216S269 292 233 484" fill="none" stroke="#9dc6be" strokeWidth="1.2" opacity=".42" /><path d="M579 -20C539 72 601 124 551 211S618 360 548 510" fill="none" stroke="#9dc6be" strokeWidth="1.2" opacity=".42" /><path d="M173 379C265 287 342 337 420 286S536 251 628 290" fill="none" stroke="#2e7d83" strokeWidth="3" opacity=".62" /><path d="M360 111C401 149 437 174 465 217" fill="none" stroke="#2e7d83" strokeWidth="3" opacity=".62" /><circle cx="319" cy="303" r="78" fill="#5da8a0" opacity=".12" /><circle cx="465" cy="217" r="62" fill="#5da8a0" opacity=".13" /><circle cx="319" cy="303" r="4" fill="#b93f35" /><circle cx="465" cy="217" r="4" fill="#d38337" /><circle cx="553" cy="250" r="4" fill="#3d8c92" /><circle cx="384" cy="371" r="4" fill="#3d8c92" /><circle cx="357" cy="264" r="5" fill="#214a60" /><circle cx="479" cy="220" r="5" fill="#214a60" /><text x="280" y="288" fill="#254f60" fontFamily="DM Mono, monospace" fontSize="10" letterSpacing="1.4">MAIDUGURI</text><text x="439" y="201" fill="#254f60" fontFamily="DM Mono, monospace" fontSize="10" letterSpacing="1.4">KONDUGA</text><text x="49" y="446" fill="#557b84" fontFamily="DM Sans, sans-serif" fontSize="11">Illustrative operational coverage layer</text></svg></div></div><MapView key={layer} initialCenter={{ lat: 11.835, lng: 13.15 }} initialZoom={8} onMapReady={map => { setMapReady(true); renderMap(map); }} className="h-[490px] min-h-[490px] bg-transparent" /><div className="absolute bottom-5 left-5 z-20 flex flex-wrap gap-2 rounded-xl bg-white/95 p-2 shadow-md backdrop-blur"><span className="flex items-center gap-1.5 px-1.5 text-[10px] font-medium text-slate-600"><i className="h-2 w-2 rounded-full bg-[#b93f35]" />Emergency</span><span className="flex items-center gap-1.5 px-1.5 text-[10px] font-medium text-slate-600"><i className="h-2 w-2 rounded-full bg-[#d38337]" />High priority</span><span className="flex items-center gap-1.5 px-1.5 text-[10px] font-medium text-slate-600"><i className="h-2 w-2 rounded-full bg-[#214a60]" />Facility</span></div></section><aside className="space-y-4"><div className="app-card rounded-2xl p-5"><p className="mono-label text-[10px] uppercase text-teal-700">Operational snapshot</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#eef8f6] p-3"><p className="text-2xl font-semibold text-[#245363]">{liveCaseCount}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">active cases on map</p></div><div className="rounded-xl bg-[#eef8f6] p-3"><p className="text-2xl font-semibold text-[#245363]">{serviceAreas.reduce((total, area) => total + area.facilities, 0)}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">monitored facilities</p></div></div></div><div className="app-card rounded-2xl p-5"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-[#254b5d]">Service areas</p><p className="mt-1 text-xs text-slate-500">Filter the coverage register</p></div><Search className="h-4 w-4 text-slate-400" /></div><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search areas" className="mt-4 h-10 rounded-xl border-slate-200 bg-white text-xs" /><div className="mt-4 space-y-3">{visibleFacilities.map(area => <div key={area.name} className="rounded-xl border border-teal-950/5 bg-[#fbfefd] p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold text-[#275362]">{area.name}</p><p className="mt-1 text-[10px] text-slate-500">{area.facilities} facilities · {area.coordination}</p></div><span className="text-sm font-semibold text-[#2d7f81]">{area.coverage}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-teal-100"><div className="h-full rounded-full bg-[#57a9a1]" style={{ width: `${area.coverage}%` }} /></div></div>)}</div></div></aside></div></>;
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const [cases, setCases] = useState<CaseRecord[]>(demoCases);
  const [role, setRole] = useState<DemoRole>("Manager");
  const currentPath = viewLabels[location] ? location : "/";
  const navigate = (path: string) => { setLocation(path); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const view = currentPath === "/" ? <OperationsOverview cases={cases} onNavigate={navigate} role={role} /> : currentPath === "/analytics" ? <PilotAnalyticsEnhanced /> : currentPath === "/report" ? <ResidentEnhancedReport cases={cases} onSubmitted={item => setCases(current => [item, ...current])} /> : currentPath === "/requests" ? <ServiceRequestCentre /> : currentPath === "/facility-requests" ? <FacilityRequestForms cases={cases} onSubmitted={item => setCases(current => [item, ...current])} /> : currentPath === "/cases" ? <CaseManagement cases={cases} onChange={setCases} role={role} /> : currentPath === "/field" ? <FieldWorkbench cases={cases} /> : currentPath === "/field-checkin" ? <FieldCheckIn /> : currentPath === "/facilities" ? <FacilityRegistryEnhanced /> : currentPath === "/updates" ? <CommunityUpdates /> : currentPath === "/notifications" ? <NotificationCentre cases={cases} /> : currentPath === "/resources" ? <InformationHub /> : <ServiceCoverage cases={cases} />;
  const roleNav = navItems.filter(item => getRoleNavigation(role).includes(item.path));
  const handleRoleChange = (nextRole: DemoRole) => { setRole(nextRole); navigate(demoRoles.find(item => item.role === nextRole)?.defaultPath ?? "/"); };

  return <AppShell currentPath={currentPath} role={role} navItems={roleNav} onNavigate={navigate} onRoleChange={handleRoleChange}>{view}</AppShell>;
}

function AppShell({ currentPath, role, navItems: visibleNav, onNavigate, onRoleChange, children }: { currentPath: string; role: DemoRole; navItems: typeof navItems; onNavigate: (path: string) => void; onRoleChange: (role: DemoRole) => void; children: ReactNode }) {
  const roleMessage = role === "Resident" ? "Submit a report and follow service notices in the pilot LGAs." : role === "Field Team" ? "Coordinate current tasks and coverage across the pilot service areas." : "Monitor pilot service performance and maintain accountability from report through closure.";
  return <div className="min-h-screen bg-[#f8f7f1] pb-16 text-[#254554] lg:pb-0"><header className="sticky top-0 z-40 border-b border-teal-950/10 bg-[#f8f7f1]/92 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6"><button onClick={() => onNavigate("/")} className="flex items-center gap-3 text-left"><div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-[#1b5668] shadow-[0_7px_15px_rgba(22,76,93,0.18)]"><Droplet className="h-5 w-5 fill-teal-200 text-teal-100" /><span className="absolute bottom-0 h-1 w-full bg-[#8bd0c5]" /></div><div><p className="text-sm font-bold tracking-[0.02em] text-[#19485b]">RUWASA <span className="font-normal">CONNECT</span></p><p className="mono-label mt-0.5 text-[8px] uppercase text-slate-500">Water service operations</p></div></button><div className="hidden items-center gap-4 lg:flex"><span className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />Illustrative pilot</span><span className="nav-rule w-8" /><span className="text-xs font-medium text-[#315967]">Jere · Konduga · Mafa</span></div><div className="flex items-center gap-2"><button onClick={() => toast.info("Pilot notifications", { description: "1 priority issue and 3 active community notices across Jere, Konduga, and Mafa." })} className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-teal-100"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#cc5445]" /></button><RoleSwitcher role={role} onChange={onRoleChange} /></div></div></header><div className="mx-auto flex max-w-[1600px]"><aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[238px] shrink-0 flex-col border-r border-teal-950/10 px-4 py-6 lg:flex"><p className="mono-label mb-3 px-3 text-[9px] uppercase text-slate-500">{role} workspace</p><nav className="space-y-1">{visibleNav.map(item => { const Icon = item.icon; const active = currentPath === item.path; return <button key={item.path} onClick={() => onNavigate(item.path)} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${active ? "bg-[#1d6574] text-white shadow-[0_7px_15px_rgba(29,101,116,0.18)]" : "text-slate-600 hover:bg-teal-100/70 hover:text-[#225b69]"}`}><Icon className={`h-4 w-4 ${active ? "text-teal-100" : "text-slate-400 group-hover:text-[#2d7f81]"}`} />{item.label}{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-200" />}</button> })}</nav><div className="mt-auto overflow-hidden rounded-2xl bg-[#e8f5f2] p-4"><ShieldCheck className="h-5 w-5 text-[#267578]" /><p className="mt-3 text-xs font-semibold text-[#245262]">{role} demo view</p><p className="mt-1 text-[11px] leading-5 text-slate-600">{roleMessage}</p><button onClick={() => onNavigate(role === "Resident" ? "/report" : role === "Field Team" ? "/cases" : "/")} className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[#23707b] hover:text-[#155864]">Open key workflow <ArrowRight className="h-3 w-3" /></button></div></aside><main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-9 lg:py-10 xl:px-12"><div className="mx-auto max-w-[1230px]">{children}</div></main></div><nav className={`fixed bottom-0 left-0 right-0 z-40 grid border-t border-teal-950/10 bg-[#f9f8f3]/95 px-1 py-1.5 backdrop-blur lg:hidden ${visibleNav.length === 2 ? "grid-cols-2" : "grid-cols-4"}`}>{visibleNav.map(item => { const Icon = item.icon; const active = currentPath === item.path; return <button key={item.path} onClick={() => onNavigate(item.path)} className={`flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[9px] font-semibold ${active ? "text-[#1e7079]" : "text-slate-500"}`}><Icon className={`h-4 w-4 ${active ? "fill-teal-100" : ""}`} />{item.label.split(" ")[0]}</button> })}</nav></div>;
}
