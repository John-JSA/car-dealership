import React, { useState, useEffect, useMemo } from "react";
import { Search, Plus, X, Gauge, MapPin, Phone, User, Building2, ChevronRight, Camera, Check, ClipboardList, Car, Armchair, ChevronLeft, AlertTriangle } from "lucide-react";
import { supabase, supabaseConfigured } from "./supabaseClient";

const ACCENT = "#E8A23D";
const INK = "#1C1F26";
const PAPER = "#F2EFE7";
const LINE = "#3A3F4A";
const GREEN = "#28503E";

const MAKES = ["Toyota","Honda","Ford","Nissan","Hyundai","Kia","Mercedes-Benz","BMW","Volkswagen","Chevrolet","Mazda","Jeep"];
const FUELS = ["Petrol","Diesel","Hybrid","Electric"];
const CONDITIONS = ["New","Foreign Used","Local Used"];
const PLACEHOLDER = "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800";

const SAMPLE = [
  { id: "seed-1", make: "Toyota", model: "Corolla", year: 2019, price: 68000, mileage: 42000, fuel: "Petrol", condition: "Foreign Used", vin: "JT2BF22K1W0123456", city: "Accra", sellerType: "dealer", sellerName: "Osu Motors", phone: "024 555 0110",
    photos: { exterior: ["https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800","https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=800"], interior: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800"] },
    notes: "Single owner, full service history, alloy wheels." },
  { id: "seed-2", make: "Honda", model: "CR-V", year: 2021, price: 152000, mileage: 18500, fuel: "Petrol", condition: "Foreign Used", vin: "5J6RW2H89ML012345", city: "Kumasi", sellerType: "individual", sellerName: "Kwabena A.", phone: "020 111 2233",
    photos: { exterior: ["https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800"], interior: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800","https://images.unsplash.com/photo-1541348263662-e068662d82af?w=800"] },
    notes: "Selling due to relocation. Clean interior, no accidents." },
  { id: "seed-3", make: "Ford", model: "Ranger", year: 2018, price: 98000, mileage: 61000, fuel: "Diesel", condition: "Local Used", vin: "MNCLXXMJVJH123456", city: "Tema", sellerType: "dealer", sellerName: "Tema Auto Yard", phone: "030 987 6543",
    photos: { exterior: ["https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?w=800"], interior: [] },
    notes: "Workhorse pickup, new tires fitted." },
];

const SAMPLE_REQUESTS = [
  { id: "req-seed-1", name: "Ama D.", phone: "027 400 1122", city: "Accra", make: "Any", model: "small SUV", minYear: 2016, maxBudget: 90000, notes: "Need something reliable for city driving, automatic preferred." },
];

function formatMoney(n) {
  return "GH₵ " + Number(n).toLocaleString();
}

function normalizeCar(c) {
  if (c.photos) return c;
  return { ...c, photos: { exterior: c.photo ? [c.photo] : [], interior: [] } };
}

function carRowToApp(row) {
  return {
    id: row.id, make: row.make, model: row.model, year: row.year, price: row.price,
    mileage: row.mileage, fuel: row.fuel, condition: row.condition, vin: row.vin,
    city: row.city, sellerType: row.seller_type, sellerName: row.seller_name,
    phone: row.phone, notes: row.notes, photos: row.photos || { exterior: [], interior: [] },
  };
}

function carAppToRow(car) {
  return {
    id: car.id, make: car.make, model: car.model, year: car.year, price: car.price,
    mileage: car.mileage, fuel: car.fuel, condition: car.condition, vin: car.vin,
    city: car.city, seller_type: car.sellerType, seller_name: car.sellerName,
    phone: car.phone, notes: car.notes, photos: car.photos,
  };
}

function requestRowToApp(row) {
  return {
    id: row.id, name: row.name, phone: row.phone, city: row.city, make: row.make,
    model: row.model, minYear: row.min_year, maxBudget: row.max_budget, notes: row.notes,
  };
}

function requestAppToRow(req) {
  return {
    id: req.id, name: req.name, phone: req.phone, city: req.city, make: req.make,
    model: req.model, min_year: req.minYear, max_budget: req.maxBudget, notes: req.notes,
  };
}

function coverPhoto(car) {
  return car.photos.exterior[0] || car.photos.interior[0] || PLACEHOLDER;
}

function StickerCard({ car, onOpen }) {
  const photoCount = car.photos.exterior.length + car.photos.interior.length;
  return (
    <button onClick={() => onOpen(car)} className="text-left relative border overflow-hidden transition-transform hover:-translate-y-0.5"
      style={{ borderColor: LINE, background: "#fff" }}>
      <div className="relative h-40 overflow-hidden" style={{ background: "#111" }}>
        <img src={coverPhoto(car)} alt={`${car.make} ${car.model}`} className="w-full h-full object-cover opacity-90" />
        <div className="absolute top-0 right-0 px-2 py-1 text-xs font-bold tracking-wide"
          style={{ background: ACCENT, color: INK, clipPath: "polygon(15% 0,100% 0,100% 100%,0 100%)" }}>
          {car.condition}
        </div>
        {photoCount > 0 && (
          <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: "rgba(28,31,38,0.8)", color: PAPER }}>
            <Camera size={10} /> {photoCount}
          </div>
        )}
      </div>
      <div className="p-3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold" style={{ fontFamily: "'Oswald', sans-serif", color: INK, letterSpacing: "0.02em" }}>
            {car.year} {car.make.toUpperCase()} {car.model.toUpperCase()}
          </h3>
        </div>
        <div className="mt-2 text-[15px] font-bold" style={{ color: GREEN }}>{formatMoney(car.price)}</div>
        <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]" style={{ color: "#555" }}>
          <div>MILEAGE&nbsp;&nbsp;{car.mileage.toLocaleString()} km</div>
          <div>FUEL&nbsp;&nbsp;{car.fuel}</div>
          <div className="col-span-2 truncate">VIN&nbsp;&nbsp;{car.vin}</div>
        </div>
        <div className="mt-2 pt-2 flex items-center justify-between text-[11px]" style={{ borderTop: `1px dashed ${LINE}`, color: "#555" }}>
          <span className="flex items-center gap-1"><MapPin size={11} />{car.city}</span>
          <span className="flex items-center gap-1">{car.sellerType === "dealer" ? <Building2 size={11}/> : <User size={11}/>}{car.sellerName}</span>
        </div>
      </div>
    </button>
  );
}

function Gallery({ car }) {
  const [tab, setTab] = useState(car.photos.exterior.length ? "exterior" : "interior");
  const [index, setIndex] = useState(0);
  const list = car.photos[tab].length ? car.photos[tab] : [PLACEHOLDER];
  const hasExterior = car.photos.exterior.length > 0;
  const hasInterior = car.photos.interior.length > 0;

  useEffect(() => setIndex(0), [tab]);

  if (!hasExterior && !hasInterior) {
    return <img src={PLACEHOLDER} className="w-full h-52 object-cover" alt="" />;
  }

  return (
    <div>
      <div className="relative h-52" style={{ background: "#111" }}>
        <img src={list[index]} className="w-full h-full object-cover" alt="" />
        {list.length > 1 && (
          <>
            <button onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)} className="absolute left-1 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full" style={{ background: "rgba(0,0,0,0.5)", color: "#fff" }}><ChevronLeft size={16}/></button>
            <button onClick={() => setIndex((i) => (i + 1) % list.length)} className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full" style={{ background: "rgba(0,0,0,0.5)", color: "#fff" }}><ChevronRight size={16}/></button>
          </>
        )}
        <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded" style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}>
          {index + 1}/{list.length}
        </div>
      </div>
      <div className="flex" style={{ borderBottom: `1px solid ${LINE}` }}>
        {hasExterior && (
          <button onClick={() => setTab("exterior")} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold" style={{ background: tab === "exterior" ? PAPER : "#e8e4d8", color: INK, borderBottom: tab === "exterior" ? `2px solid ${ACCENT}` : "2px solid transparent" }}>
            <Car size={13} /> Exterior ({car.photos.exterior.length})
          </button>
        )}
        {hasInterior && (
          <button onClick={() => setTab("interior")} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold" style={{ background: tab === "interior" ? PAPER : "#e8e4d8", color: INK, borderBottom: tab === "interior" ? `2px solid ${ACCENT}` : "2px solid transparent" }}>
            <Armchair size={13} /> Interior ({car.photos.interior.length})
          </button>
        )}
      </div>
    </div>
  );
}

function Detail({ car, onClose }) {
  if (!car) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
        <div className="relative">
          <Gallery car={car} />
          <button onClick={onClose} className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full" style={{ background: INK, color: PAPER }}><X size={16}/></button>
          <div className="absolute top-0 left-0 px-3 py-1 text-xs font-bold" style={{ background: ACCENT, color: INK }}>{car.condition}</div>
        </div>
        <div className="p-5">
          <h2 style={{ fontFamily: "'Oswald', sans-serif" }} className="text-2xl">{car.year} {car.make} {car.model}</h2>
          <div className="text-xl font-bold mt-1" style={{ color: GREEN }}>{formatMoney(car.price)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            <Spec label="Mileage" value={`${car.mileage.toLocaleString()} km`} />
            <Spec label="Fuel" value={car.fuel} />
            <Spec label="Condition" value={car.condition} />
            <Spec label="VIN" value={car.vin} />
          </div>
          {car.notes && <p className="mt-4 text-sm leading-relaxed" style={{ color: "#444" }}>{car.notes}</p>}
          <div className="mt-5 pt-4 flex items-center justify-between" style={{ borderTop: `1px dashed ${LINE}` }}>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-medium">{car.sellerType === "dealer" ? <Building2 size={14}/> : <User size={14}/>}{car.sellerName}</div>
              <div className="flex items-center gap-1.5 text-xs mt-0.5" style={{ color: "#666" }}><MapPin size={12}/>{car.city}</div>
            </div>
            <a href={`tel:${car.phone.replace(/\s/g,"")}`} className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold" style={{ background: INK, color: PAPER }}>
              <Phone size={14}/> {car.phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Spec({ label, value }) {
  return (
    <div>
      <div className="text-[10px] tracking-wider" style={{ color: "#888" }}>{label.toUpperCase()}</div>
      <div className="text-[13px] break-all">{value}</div>
    </div>
  );
}

function PhotoListInput({ label, icon, urls, onChange }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...urls, v]);
    setDraft("");
  };
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} className="input" placeholder="Paste a photo URL" />
        <button type="button" onClick={add} className="px-3 text-sm font-semibold" style={{ background: INK, color: PAPER }}>Add</button>
      </div>
      {urls.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {urls.map((u, i) => (
            <div key={i} className="relative">
              <img src={u} className="w-14 h-14 object-cover" style={{ border: `1px solid ${LINE}` }} onError={(e) => (e.target.style.opacity = 0.2)} alt="" />
              <button type="button" onClick={() => onChange(urls.filter((_, j) => j !== i))} className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full text-[10px]" style={{ background: INK, color: PAPER }}>✕</button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-1 text-[11px] flex items-center gap-1" style={{ color: "#888" }}>{icon} Add as many {label.toLowerCase()} photos as you like</p>
    </Field>
  );
}

function UploadForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    make: MAKES[0], model: "", year: new Date().getFullYear(), price: "", mileage: "",
    fuel: FUELS[0], condition: CONDITIONS[0], vin: "", city: "", sellerType: "individual",
    sellerName: "", phone: "", notes: ""
  });
  const [exterior, setExterior] = useState([]);
  const [interior, setInterior] = useState([]);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const canProceed1 = form.model && form.price && form.mileage && form.vin;
  const canProceed2 = form.sellerName && form.phone && form.city;

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit({
      ...form,
      id: "car-" + Date.now(),
      year: Number(form.year),
      price: Number(form.price),
      mileage: Number(form.mileage),
      photos: { exterior, interior },
    });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
          <h2 style={{ fontFamily: "'Oswald', sans-serif" }} className="text-lg">List your car</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>

        <div className="flex px-5 pt-4 gap-2 text-[11px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          {["Vehicle", "Seller", "Photos"].map((label, i) => (
            <div key={label} className="flex-1 pb-2" style={{ borderBottom: `2px solid ${step === i + 1 ? ACCENT : LINE}`, color: step === i + 1 ? INK : "#999" }}>
              {i + 1}. {label}
            </div>
          ))}
        </div>

        <div className="p-5 space-y-3">
          {step === 1 && (
            <>
              <Row>
                <Field label="Make">
                  <select value={form.make} onChange={set("make")} className="input">
                    {MAKES.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Model"><input value={form.model} onChange={set("model")} className="input" placeholder="e.g. Corolla" /></Field>
              </Row>
              <Row>
                <Field label="Year"><input type="number" value={form.year} onChange={set("year")} className="input" /></Field>
                <Field label="Price (GH₵)"><input type="number" value={form.price} onChange={set("price")} className="input" placeholder="e.g. 85000" /></Field>
              </Row>
              <Row>
                <Field label="Mileage (km)"><input type="number" value={form.mileage} onChange={set("mileage")} className="input" /></Field>
                <Field label="Fuel type">
                  <select value={form.fuel} onChange={set("fuel")} className="input">
                    {FUELS.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </Field>
              </Row>
              <Row>
                <Field label="Condition">
                  <select value={form.condition} onChange={set("condition")} className="input">
                    {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="VIN"><input value={form.vin} onChange={set("vin")} className="input" placeholder="Vehicle ID number" /></Field>
              </Row>
              <Field label="Notes (optional)"><textarea value={form.notes} onChange={set("notes")} className="input" rows={2} placeholder="Service history, accidents, extras..." /></Field>
              <button disabled={!canProceed1} onClick={() => setStep(2)} className="btn-primary w-full mt-2 flex items-center justify-center gap-1">
                Continue <ChevronRight size={16} />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Who's selling?">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setForm(f => ({...f, sellerType: "individual"}))} className="seg" style={{ background: form.sellerType === "individual" ? INK : "transparent", color: form.sellerType === "individual" ? PAPER : INK }}>
                    <User size={14}/> Individual
                  </button>
                  <button onClick={() => setForm(f => ({...f, sellerType: "dealer"}))} className="seg" style={{ background: form.sellerType === "dealer" ? INK : "transparent", color: form.sellerType === "dealer" ? PAPER : INK }}>
                    <Building2 size={14}/> Dealer
                  </button>
                </div>
              </Field>
              <Field label={form.sellerType === "dealer" ? "Dealership name" : "Your name"}>
                <input value={form.sellerName} onChange={set("sellerName")} className="input" />
              </Field>
              <Row>
                <Field label="Phone"><input value={form.phone} onChange={set("phone")} className="input" placeholder="024 000 0000" /></Field>
                <Field label="City"><input value={form.city} onChange={set("city")} className="input" placeholder="e.g. Accra" /></Field>
              </Row>
              <div className="flex gap-2 mt-2">
                <button onClick={() => setStep(1)} className="btn-ghost flex-1">Back</button>
                <button disabled={!canProceed2} onClick={() => setStep(3)} className="btn-primary flex-1">Continue</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <PhotoListInput label="Exterior" icon={<Car size={11} />} urls={exterior} onChange={setExterior} />
              <PhotoListInput label="Interior" icon={<Armchair size={11} />} urls={interior} onChange={setInterior} />
              <div className="flex gap-2 mt-4">
                <button onClick={() => setStep(2)} className="btn-ghost flex-1">Back</button>
                <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-1">
                  {submitting ? "Publishing..." : <>Publish listing <Check size={16}/></>}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RequestTicket({ req }) {
  return (
    <div className="p-4 relative" style={{ background: "#fff", border: `1px dashed ${LINE}` }}>
      <div className="absolute -top-2 left-4 px-2 text-[10px] font-bold" style={{ background: ACCENT, color: INK }}>WANTED</div>
      <h3 style={{ fontFamily: "'Oswald', sans-serif" }} className="text-base mt-1">
        {req.make === "Any" ? "Any make" : req.make}{req.model ? ` — ${req.model}` : ""}
      </h3>
      <div className="mt-1 text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#555" }}>
        {req.minYear ? `${req.minYear} or newer` : "Any year"} · up to {formatMoney(req.maxBudget)}
      </div>
      {req.notes && <p className="mt-2 text-sm" style={{ color: "#444" }}>{req.notes}</p>}
      <div className="mt-3 pt-3 flex items-center justify-between" style={{ borderTop: `1px dashed ${LINE}` }}>
        <div className="text-xs" style={{ color: "#666" }}>
          <div className="flex items-center gap-1"><User size={11}/>{req.name}</div>
          <div className="flex items-center gap-1 mt-0.5"><MapPin size={11}/>{req.city}</div>
        </div>
        <a href={`tel:${req.phone.replace(/\s/g,"")}`} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold" style={{ background: INK, color: PAPER }}>
          <Phone size={13}/> I have this
        </a>
      </div>
    </div>
  );
}

function RequestForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: "", phone: "", city: "", make: "Any", model: "", minYear: "", maxBudget: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const canSubmit = form.name && form.phone && form.city && form.maxBudget;

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit({ ...form, id: "req-" + Date.now(), minYear: form.minYear ? Number(form.minYear) : null, maxBudget: Number(form.maxBudget) });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
          <h2 style={{ fontFamily: "'Oswald', sans-serif" }} className="text-lg">Request a vehicle</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-xs" style={{ color: "#777" }}>Tell dealers and sellers what you're after. Your request goes on the Wanted board so anyone with a match can call you directly.</p>
          <Row>
            <Field label="Make">
              <select value={form.make} onChange={set("make")} className="input">
                <option>Any</option>
                {MAKES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Model (optional)"><input value={form.model} onChange={set("model")} className="input" placeholder="e.g. SUV, Corolla" /></Field>
          </Row>
          <Row>
            <Field label="Oldest year you'll accept"><input type="number" value={form.minYear} onChange={set("minYear")} className="input" placeholder="e.g. 2016" /></Field>
            <Field label="Max budget (GH₵)"><input type="number" value={form.maxBudget} onChange={set("maxBudget")} className="input" placeholder="e.g. 90000" /></Field>
          </Row>
          <Field label="Notes (optional)"><textarea value={form.notes} onChange={set("notes")} className="input" rows={2} placeholder="Automatic, low mileage, specific color..." /></Field>
          <Row>
            <Field label="Your name"><input value={form.name} onChange={set("name")} className="input" /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set("phone")} className="input" placeholder="024 000 0000" /></Field>
          </Row>
          <Field label="City"><input value={form.city} onChange={set("city")} className="input" /></Field>
          <button disabled={!canSubmit || submitting} onClick={handleSubmit} className="btn-primary w-full mt-2 flex items-center justify-center gap-1">
            {submitting ? "Posting..." : <>Post to Wanted board <Check size={16}/></>}
          </button>
        </div>
      </div>
    </div>
  );
}

function AnimatedRoad() {
  const fleet = [
    { color: ACCENT, size: 24, duration: "7s", delay: "0s", lane: "34%" },
    { color: "#C9CDD3", size: 18, duration: "10.5s", delay: "-4s", lane: "58%" },
    { color: GREEN, size: 20, duration: "8.5s", delay: "-7s", lane: "18%" },
  ];
  return (
    <div className="relative h-11 overflow-hidden" style={{ background: "#14171d", borderBottom: `1px solid ${LINE}` }} aria-hidden="true">
      <div className="absolute inset-x-0" style={{ top: "70%", height: 2, background: "repeating-linear-gradient(90deg, #565D6B 0 18px, transparent 18px 36px)" }} />
      {fleet.map((car, i) => (
        <Car
          key={i}
          size={car.size}
          className="road-car"
          style={{ color: car.color, top: car.lane, animationDuration: car.duration, animationDelay: car.delay }}
        />
      ))}
    </div>
  );
}

function Row({ children }) { return <div className="grid grid-cols-2 gap-3">{children}</div>; }
function Field({ label, children }) {
  return (
    <label className="block text-xs" style={{ color: "#555" }}>
      <span className="block mb-1 tracking-wide" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{label.toUpperCase()}</span>
      {children}
    </label>
  );
}

export default function CarLot() {
  const [cars, setCars] = useState(SAMPLE);
  const [requests, setRequests] = useState(SAMPLE_REQUESTS);
  const [view, setView] = useState("browse");
  const [query, setQuery] = useState("");
  const [makeFilter, setMakeFilter] = useState("All");
  const [sellerFilter, setSellerFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const [active, setActive] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [toast, setToast] = useState("");
  const [dbError, setDbError] = useState("");

  useEffect(() => {
    if (!supabaseConfigured) return; // falls back to SAMPLE data below
    (async () => {
      const { data: carRows, error: carErr } = await supabase.from("cars").select("*").order("created_at", { ascending: false });
      if (carErr) setDbError(carErr.message);
      else if (carRows) setCars(carRows.map(carRowToApp));

      const { data: reqRows, error: reqErr } = await supabase.from("requests").select("*").order("created_at", { ascending: false });
      if (reqErr) setDbError(reqErr.message);
      else if (reqRows) setRequests(reqRows.map(requestRowToApp));
    })();
  }, []);

  const handleNewListing = async (car) => {
    if (!supabaseConfigured) {
      setCars([car, ...cars]);
      setShowForm(false);
      setToast("Listing published (local only — connect Supabase to share it)");
      setTimeout(() => setToast(""), 3500);
      return;
    }
    const { error } = await supabase.from("cars").insert(carAppToRow(car));
    if (error) {
      setToast("Couldn't save listing: " + error.message);
      setTimeout(() => setToast(""), 4000);
      return;
    }
    setCars([car, ...cars]);
    setShowForm(false);
    setToast("Listing published");
    setTimeout(() => setToast(""), 2500);
  };

  const handleNewRequest = async (req) => {
    if (!supabaseConfigured) {
      setRequests([req, ...requests]);
      setShowRequestForm(false);
      setToast("Request posted (local only — connect Supabase to share it)");
      setTimeout(() => setToast(""), 3500);
      return;
    }
    const { error } = await supabase.from("requests").insert(requestAppToRow(req));
    if (error) {
      setToast("Couldn't post request: " + error.message);
      setTimeout(() => setToast(""), 4000);
      return;
    }
    setRequests([req, ...requests]);
    setShowRequestForm(false);
    setToast("Request posted to Wanted board");
    setTimeout(() => setToast(""), 2500);
  };

  const filtered = useMemo(() => {
    return cars.map(normalizeCar).filter((c) => {
      if (makeFilter !== "All" && c.make !== makeFilter) return false;
      if (sellerFilter !== "All" && c.sellerType !== sellerFilter) return false;
      if (maxPrice && c.price > Number(maxPrice)) return false;
      if (query) {
        const q = query.toLowerCase();
        const hay = `${c.make} ${c.model} ${c.city} ${c.sellerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cars, query, makeFilter, sellerFilter, maxPrice]);

  return (
    <div className="min-h-screen" style={{ background: PAPER, color: INK, fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap');
        .input { width: 100%; background: #fff; border: 1px solid ${LINE}; padding: 8px 10px; font-size: 13px; color: ${INK}; }
        .input:focus { outline: 2px solid ${ACCENT}; outline-offset: -1px; }
        .btn-primary { background: ${INK}; color: ${PAPER}; padding: 10px; font-weight: 600; font-size: 13px; }
        .btn-primary:disabled { opacity: 0.35; }
        .btn-ghost { border: 1px solid ${LINE}; padding: 10px; font-weight: 600; font-size: 13px; background: transparent; }
        .seg { border: 1px solid ${LINE}; padding: 8px; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 6px; }
        .road-car { position: absolute; left: -12%; transform: translateY(-50%) scaleX(-1); animation-name: drive; animation-timing-function: linear; animation-iteration-count: infinite; }
        @keyframes drive { from { left: -12%; } to { left: 108%; } }
        @media (prefers-reduced-motion: reduce) { .road-car { animation: none; left: 42%; } }
      `}</style>

      <header className="sticky top-0 z-30" style={{ background: INK }}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2" style={{ color: PAPER }}>
            <Gauge size={20} color={ACCENT} />
            <span style={{ fontFamily: "'Oswald', sans-serif", letterSpacing: "0.03em" }} className="text-lg">CARLOT</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowRequestForm(true)} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold" style={{ border: `1px solid ${ACCENT}`, color: ACCENT }}>
              <ClipboardList size={14} /> REQUEST A CAR
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold" style={{ background: ACCENT, color: INK }}>
              <Plus size={14} /> LIST YOUR CAR
            </button>
          </div>
        </div>
        <div className="max-w-5xl mx-auto px-4 flex gap-1 text-xs font-semibold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          <button onClick={() => setView("browse")} className="px-3 py-2" style={{ color: view === "browse" ? ACCENT : "#8A8F9C", borderBottom: view === "browse" ? `2px solid ${ACCENT}` : "2px solid transparent" }}>BROWSE CARS</button>
          <button onClick={() => setView("wanted")} className="px-3 py-2" style={{ color: view === "wanted" ? ACCENT : "#8A8F9C", borderBottom: view === "wanted" ? `2px solid ${ACCENT}` : "2px solid transparent" }}>WANTED BOARD ({requests.length})</button>
          <button onClick={() => setShowRequestForm(true)} className="sm:hidden ml-auto px-3 py-2" style={{ color: ACCENT }}>+ REQUEST</button>
        </div>
        {view === "browse" && (
          <div className="max-w-5xl mx-auto px-4 py-3">
            <div className="flex items-center gap-2 px-3 py-2" style={{ background: "#282C36" }}>
              <Search size={15} color="#8A8F9C" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search make, model, city, seller..." className="bg-transparent flex-1 text-sm outline-none" style={{ color: PAPER }} />
            </div>
          </div>
        )}
      </header>

      {!supabaseConfigured && (
        <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold" style={{ background: "#3a2a12", color: "#F2C572" }}>
          <AlertTriangle size={14} /> Supabase isn't connected yet — listings are only saved in this browser. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your Vercel project settings, then redeploy.
        </div>
      )}

      <AnimatedRoad />

      {view === "browse" ? (
        <>
          <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap gap-2 text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            <select value={makeFilter} onChange={(e) => setMakeFilter(e.target.value)} className="input !w-auto">
              <option>All</option>
              {MAKES.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select value={sellerFilter} onChange={(e) => setSellerFilter(e.target.value)} className="input !w-auto">
              <option value="All">Any seller</option>
              <option value="dealer">Dealers</option>
              <option value="individual">Individuals</option>
            </select>
            <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max price GH₵" type="number" className="input !w-auto" />
            <span className="self-center ml-auto" style={{ color: "#777" }}>{filtered.length} listing{filtered.length !== 1 ? "s" : ""}</span>
          </div>
          <main className="max-w-5xl mx-auto px-4 pb-16">
            {filtered.length === 0 ? (
              <div className="text-center py-20" style={{ color: "#888" }}>
                <p className="text-sm">No cars match those filters yet.</p>
                <button onClick={() => setShowForm(true)} className="mt-3 text-sm font-semibold underline">Be the first to list one</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-1">
                {filtered.map((car) => <StickerCard key={car.id} car={car} onOpen={setActive} />)}
              </div>
            )}
          </main>
        </>
      ) : (
        <main className="max-w-5xl mx-auto px-4 py-6 pb-16">
          <p className="text-sm mb-4" style={{ color: "#666" }}>Buyers looking for a specific vehicle post here. If you have a match, tap to call them directly.</p>
          {requests.length === 0 ? (
            <div className="text-center py-20" style={{ color: "#888" }}>
              <p className="text-sm">No requests yet.</p>
              <button onClick={() => setShowRequestForm(true)} className="mt-3 text-sm font-semibold underline">Post the first one</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {requests.map((req) => <RequestTicket key={req.id} req={req} />)}
            </div>
          )}
        </main>
      )}

      {active && <Detail car={active} onClose={() => setActive(null)} />}
      {showForm && <UploadForm onClose={() => setShowForm(false)} onSubmit={handleNewListing} />}
      {showRequestForm && <RequestForm onClose={() => setShowRequestForm(false)} onSubmit={handleNewRequest} />}

      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 text-sm font-semibold z-50" style={{ background: GREEN, color: PAPER }}>
          {toast}
        </div>
      )}
    </div>
  );
}
