import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Droplet,
  FileLock2,
  ImagePlus,
  LocateFixed,
  UploadCloud,
  X,
} from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { createTrackingReference, type CasePriority, type CaseRecord } from "@shared/demoData";
import { evaluatePhotoPreviewFile } from "@shared/interactionState";

export function ResidentEnhancedReport({ cases, onSubmitted }: { cases: CaseRecord[]; onSubmitted: (caseItem: CaseRecord) => void }) {
  const photoInput = useRef<HTMLInputElement>(null);
  const [serviceType, setServiceType] = useState("Water point repair");
  const [facilityType, setFacilityType] = useState("Community water point");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [gpsCaptured, setGpsCaptured] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [confidential, setConfidential] = useState(false);
  const [complete, setComplete] = useState<CaseRecord | null>(null);
  const requestTypes = ["Water point repair", "New facility request", "Rehabilitation", "School WASH", "Health facility WASH"];

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setPhotoName("");
    if (photoInput.current) photoInput.current.value = "";
  };

  const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast.error("Choose an image file", { description: "No image was selected." });
      return;
    }
    const decision = evaluatePhotoPreviewFile(file);
    if (!decision.accepted) {
      toast.error("Choose an image file", { description: decision.message });
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoName(decision.fileName);
    toast.success("Photo preview added", { description: "This image stays in the browser for the demo and is not uploaded to a server." });
  };

  const submit = () => {
    if (!location.trim() || !description.trim()) {
      toast.error("Add a location and brief description", { description: "These details help the service team screen and assign the request." });
      return;
    }
    const newCase: CaseRecord = {
      id: createTrackingReference(new Date(), 880 + cases.length),
      category: serviceType,
      location,
      lga: "Jere",
      priority: (serviceType === "Health facility WASH" ? "High" : "Medium") as CasePriority,
      status: "Submitted",
      reportedAt: "Just now",
      reporter: confidential ? "Confidential resident feedback" : "Resident report",
      description,
      assignedTo: "Pilot triage queue",
      coordinate: { lat: 11.8854, lng: 13.1963 },
      update: `${facilityType} report received with ${gpsCaptured ? "GPS context" : "location description"}${photoPreview ? " and photo evidence" : ""}.`,
    };
    onSubmitted(newCase);
    setComplete(newCase);
    toast.success("Request received", { description: `${newCase.id} is ready for tracking.` });
  };

  if (complete) {
    return <div className="mx-auto max-w-3xl"><div className="mb-7"><p className="mono-label mb-2 text-[10px] font-medium uppercase text-teal-700">Resident submission · pilot demo</p><h1 className="display-serif text-3xl leading-tight text-[#17394c] sm:text-4xl">Your service request has entered the pilot triage queue.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">The confirmation includes the information needed to follow the request from screening through field response and closure.</p></div><section className="app-card water-edge overflow-hidden rounded-3xl"><div className="water-ribbon p-7 text-white sm:p-9"><CheckCircle2 className="h-8 w-8 text-teal-100" /><p className="mono-label mt-7 text-[10px] uppercase text-teal-100">Tracking reference</p><p className="mt-2 font-mono text-3xl font-medium tracking-[0.1em] sm:text-4xl">{complete.id}</p><p className="mt-4 max-w-xl text-sm leading-6 text-teal-50/85">{complete.category} at {complete.location} has been received. The next visible step is triage and assignment.</p></div><div className="p-6 sm:p-8"><div className="grid gap-3 sm:grid-cols-3">{[{ label: "Status", value: "Submitted" }, { label: "Facility", value: facilityType }, { label: "Evidence", value: photoPreview ? "Photo preview added" : "No photo added" }].map(item => <div key={item.label} className="rounded-2xl bg-[#f2f9f7] p-4"><p className="mono-label text-[9px] uppercase text-slate-500">{item.label}</p><p className="mt-2 text-xs font-semibold leading-5 text-[#315364]">{item.value}</p></div>)}</div><Button onClick={() => { setComplete(null); setLocation(""); setDescription(""); setGpsCaptured(false); clearPhoto(); }} className="mt-6 h-10 rounded-xl bg-[#1d6574] text-white hover:bg-[#155766]">Submit another request <ArrowRight className="ml-2 h-4 w-4" /></Button></div></section></div>;
  }

  return <><div className="mb-7"><p className="mono-label mb-2 text-[10px] font-medium uppercase text-teal-700">Resident service access · expanded pilot flow</p><h1 className="display-serif max-w-3xl text-3xl leading-tight text-[#17394c] sm:text-4xl">Report a WASH need with enough context to trigger the right response.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">This strengthened resident flow captures the service request, facility context, location, optional evidence, and confidential feedback preference described in the proposal.</p></div><div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]"><aside className="water-panel rounded-3xl p-6 text-white"><Droplet className="h-7 w-7 text-teal-200" /><h2 className="display-serif mt-8 text-2xl leading-snug">One public-service route. Context for every team.</h2><p className="mt-4 text-sm leading-6 text-teal-50/80">Structured details help the pilot triage desk decide whether the next action is a facility assessment, technical repair, rehabilitation, or service-support response.</p><div className="mt-8 space-y-3">{[{ icon: Building2, title: "Facility context", body: "Type and location are captured before assignment." }, { icon: LocateFixed, title: "GPS readiness", body: "Location context can support field routing." }, { icon: Camera, title: "Evidence readiness", body: "A local photo preview brings the demo report to life." }].map(item => <div key={item.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/7 p-3"><item.icon className="mt-0.5 h-4 w-4 shrink-0 text-teal-200" /><div><p className="text-xs font-semibold">{item.title}</p><p className="mt-1 text-[11px] leading-5 text-teal-50/70">{item.body}</p></div></div>)}</div></aside><section className="app-card water-edge rounded-3xl p-6 sm:p-8"><p className="mono-label text-[10px] uppercase text-teal-700">1. Select service need</p><div className="mt-4 flex flex-wrap gap-2">{requestTypes.map(type => <button key={type} onClick={() => setServiceType(type)} className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${serviceType === type ? "border-[#2d7f81] bg-[#2d7f81] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#9fc7c3]"}`}>{type}</button>)}</div><div className="mt-7 grid gap-5 sm:grid-cols-2"><label><span className="mono-label text-[9px] uppercase text-slate-500">2. Facility or service point</span><Input value={location} onChange={event => setLocation(event.target.value)} placeholder="e.g. Gongulong Health Post" className="mt-2 h-11 rounded-xl border-slate-200 bg-white" /></label><label><span className="mono-label text-[9px] uppercase text-slate-500">Facility type</span><select value={facilityType} onChange={event => setFacilityType(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#519b98] focus:ring-2 focus:ring-[#519b98]/20"><option>Community water point</option><option>School WASH facility</option><option>Health facility WASH point</option><option>Household / new facility request</option><option>Sanitation facility</option></select></label></div><label className="mt-5 block"><span className="mono-label text-[9px] uppercase text-slate-500">3. What should the service team know?</span><Textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Explain what is needed, who is affected, and when the issue began." className="mt-2 min-h-28 rounded-xl border-slate-200 bg-white p-3 leading-6" /></label><input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={handlePhoto} /><div className="mt-6 grid gap-3 sm:grid-cols-3"><button onClick={() => setGpsCaptured(current => !current)} className={`rounded-2xl border p-3 text-left transition-colors ${gpsCaptured ? "border-teal-200 bg-teal-50" : "border-slate-200 bg-white hover:border-[#a8ccc7]"}`}><LocateFixed className="h-4 w-4 text-[#2b777c]" /><p className="mt-3 text-xs font-semibold text-[#315364]">{gpsCaptured ? "GPS captured" : "Capture GPS"}</p><p className="mt-1 text-[10px] text-slate-500">{gpsCaptured ? "Map context ready" : "Optional location point"}</p></button><button onClick={() => photoInput.current?.click()} className={`rounded-2xl border p-3 text-left transition-colors ${photoPreview ? "border-teal-200 bg-teal-50" : "border-slate-200 bg-white hover:border-[#a8ccc7]"}`}><ImagePlus className="h-4 w-4 text-[#2b777c]" /><p className="mt-3 text-xs font-semibold text-[#315364]">{photoPreview ? "Photo preview added" : "Add photo"}</p><p className="mt-1 text-[10px] text-slate-500">Local demo preview only</p></button><button onClick={() => setConfidential(current => !current)} className={`rounded-2xl border p-3 text-left transition-colors ${confidential ? "border-teal-200 bg-teal-50" : "border-slate-200 bg-white hover:border-[#a8ccc7]"}`}><FileLock2 className="h-4 w-4 text-[#2b777c]" /><p className="mt-3 text-xs font-semibold text-[#315364]">{confidential ? "Confidential" : "Private feedback"}</p><p className="mt-1 text-[10px] text-slate-500">Optional protection</p></button></div>{photoPreview && <div className="mt-4 overflow-hidden rounded-2xl border border-teal-200 bg-[#f4fbf9]"><div className="flex items-center justify-between border-b border-teal-100 px-4 py-3"><div><p className="text-xs font-semibold text-[#315364]">Resident evidence preview</p><p className="mt-0.5 max-w-48 truncate text-[10px] text-slate-500">{photoName}</p></div><button onClick={clearPhoto} className="flex h-8 items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-2.5 text-[11px] font-semibold text-[#276f75] hover:bg-teal-50"><X className="h-3.5 w-3.5" />Remove</button></div><div className="relative h-48 bg-[#dcefeb]"><img src={photoPreview} alt="Selected resident report evidence" className="h-full w-full object-cover" /></div></div>}<div className="mt-7 flex flex-col justify-between gap-4 border-t border-teal-950/5 pt-5 sm:flex-row sm:items-center"><p className="max-w-xl text-xs leading-5 text-slate-500">This pilot flow demonstrates data capture; any image preview stays local to the browser and does not create a live service record.</p><Button onClick={submit} className="h-11 rounded-xl bg-[#1d6574] px-5 text-white hover:bg-[#155766]"><UploadCloud className="mr-2 h-4 w-4" />Submit service request</Button></div></section></div></>;
}
