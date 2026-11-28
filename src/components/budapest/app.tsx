import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Scissors,
  PawPrint,
  FileText,
  CalendarDays,
  Plus,
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  MapPin,
  Heart,
  Leaf,
  Clock3,
  Check,
  CheckCheck,
  Copy,
  Share2,
  Settings2,
  ClipboardList,
  ShieldCheck,
  ChartNoAxesCombined,
  X,
  Download,
  Upload,
  Info,
  Send,
  Search,
  ArrowLeft,
  UserRound,
  Dog as DogIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useDemo } from "./store";
import {
  estimate,
  sum,
  money,
  roles,
  statuses,
  slotsFor,
  occupancy,
  localDate,
  reconcile,
  exportCsv,
  type Dog,
  type Quote,
  type Item,
  type Tariffs,
} from "@/lib/budapest/engine";
import milo from "@/assets/milo.asset.json";
import lola from "@/assets/lola.asset.json";
import simona from "@/assets/simona.asset.json";
export const photos = { milo: milo.url, lola: lola.url, simona: simona.url };
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · Budapest` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · Budapest` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
export function Status({ status }: { status: string }) {
  return (
    <span className={`status status-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>
  );
}
function Modal({
  title,
  description,
  open,
  onClose,
  children,
}: {
  title: string;
  description: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { error } = useDemo();
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="modal-content">
        <DialogHeader>
          <DialogTitle className="modal-title">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive p-3 text-xs text-destructive">
            <Info size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { role, setRole, state, error, message, clear } = useDemo();
  const [profiles, setProfiles] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const links =
    role === "Cliente"
      ? [
          { to: "/" as const, label: "Mis perros", icon: PawPrint },
          { to: "/presupuestos" as const, label: "Mis presupuestos", icon: FileText },
          { to: "/agenda" as const, label: "Mis turnos", icon: CalendarDays },
        ]
      : role === "Peluquería"
        ? [
            { to: "/bandeja" as const, label: "Bandeja", icon: ClipboardList },
            { to: "/agenda" as const, label: "Agenda", icon: CalendarDays },
            { to: "/tarifas" as const, label: "Tarifas", icon: Settings2 },
            { to: "/revisiones" as const, label: "Revisiones", icon: ShieldCheck },
          ]
        : role === "Revisor"
          ? [{ to: "/revisiones" as const, label: "Control de revisiones", icon: ShieldCheck }]
          : [{ to: "/conciliacion" as const, label: "Conciliación", icon: ChartNoAxesCombined }];
  const destinations = {
    Cliente: "/",
    Peluquería: "/bandeja",
    Revisor: "/revisiones",
    Auditor: "/conciliacion",
  } as const;
  const names = {
    Cliente: "Lucía Fernández",
    Peluquería: "Equipo Budapest",
    Revisor: "Revisor",
    Auditor: "Auditor",
  };
  useEffect(() => {
    if (message) {
      const timer = setTimeout(clear, 3500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [message]);
  return (
    <div className="app-shell">
      <div className="demo-strip">
        <span className="size-1.5 rounded-full bg-primary" />
        <span>DEMO INTERACTIVA</span>
        <span>·</span>
        <span>Perfiles locales. Esto no es autenticación.</span>
      </div>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Scissors size={25} />
          </span>
          <span>
            <span className="brand-name">budapest</span>
            <span className="brand-caption block">Peluquería canina</span>
          </span>
        </Link>
        <div className="header-note">
          <MapPin size={13} /> Zona norte, Córdoba <span className="mx-3">·</span> Un mimo, de patas
          a cabeza.
        </div>
        <Button
          variant="ghost"
          className="profile-button h-12"
          onClick={() => setProfiles(true)}
          aria-label="Cambiar perfil"
        >
          <span className="avatar">
            {role === "Cliente" ? "LF" : role.slice(0, 2).toUpperCase()}
          </span>
          <span className="profile-label text-left">
            <span className="block text-xs font-semibold">{names[role]}</span>
            <span className="block text-[10px] text-muted-foreground">
              {role === "Cliente" ? "Mi espacio" : role === "Peluquería" ? "Operación" : role}
            </span>
          </span>
          <ChevronDown size={14} />
        </Button>
      </header>
      <nav className="main-nav" aria-label="Navegación principal">
        {links.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={`nav-link ${path === to ? "active" : ""}`}>
            <Icon size={16} />
            {label}
            {to === "/presupuestos" && (
              <span className="nav-count">
                {
                  state.quotes.filter(
                    (q) =>
                      state.dogs.some((d) => d.id === q.dogId && d.owner === "lucia") &&
                      q.status === "Enviado",
                  ).length
                }
              </span>
            )}
          </Link>
        ))}
      </nav>
      {children}
      <footer className="footer">
        <span className="footer-signature">
          <Scissors size={13} />
          <span>budapest · Hecho con cariño, para ellos.</span>
        </span>
        <span className="flex items-center gap-1">
          <Leaf size={12} /> Cada perro, su propio cuidado.
        </span>
        <span>Datos guardados en este dispositivo</span>
      </footer>
      <Modal
        title="Tu espacio en Budapest"
        description="Perfiles de demostración. Esto no es autenticación."
        open={profiles}
        onClose={() => setProfiles(false)}
      >
        <div className="profile-options">
          {roles.map((r) => (
            <Button
              key={r}
              variant={r === role ? "secondary" : "outline"}
              className="profile-option"
              asChild
            >
              <Link
                to={destinations[r]}
                onClick={() => {
                  setRole(r);
                  setProfiles(false);
                }}
              >
                <UserRound size={20} />
                <span className="flex-1 text-left">
                  <span className="block font-semibold">
                    {r === "Peluquería" ? "Peluquería (Operación)" : r}
                  </span>
                  <small className="text-muted-foreground">
                    {r === "Cliente"
                      ? "Lucía · Villa Belgrano"
                      : r === "Peluquería"
                        ? "Presupuestos, cuidados y agenda"
                        : r === "Revisor"
                          ? "Propuestas y decisiones"
                          : "Cierres, ajustes y conciliación"}
                  </small>
                </span>
                {r === role && <Check size={18} />}
              </Link>
            </Button>
          ))}
        </div>
      </Modal>
      {(error || message) && (
        <div className={`feedback ${error ? "error" : ""}`} role={error ? "alert" : "status"}>
          {error ? <Info size={18} /> : <CheckCheck size={18} />}
          <span>{error || message}</span>
          <Button variant="ghost" size="icon" aria-label="Cerrar aviso" onClick={clear}>
            <X />
          </Button>
        </div>
      )}
    </div>
  );
}
function Heading({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="size-1.5 rounded-full bg-primary" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}
function Guard({ allowed, children }: { allowed: string[]; children: ReactNode }) {
  const { role } = useDemo();
  return allowed.includes(role) ? (
    children
  ) : (
    <main className="content">
      <Heading
        eyebrow="TU PERFIL"
        title="Este espacio es de otro perfil"
        subtitle="Selecciona el perfil correspondiente para continuar."
      />
    </main>
  );
}
function QuoteRow({
  quote,
  open,
  full = false,
}: {
  quote: Quote;
  open: () => void;
  full?: boolean;
}) {
  const { state } = useDemo();
  const dog = state.dogs.find((d) => d.id === quote.dogId);
  return (
    <div className="quote-row">
      <div className="quote-person">
        <img className="tiny-photo" src={photos[dog?.photo ?? "milo"]} alt="" />
        <div>
          <strong>{dog?.name}</strong>
          <small>
            {quote.code} · {full ? dog?.neighborhood : quote.service}
          </small>
        </div>
      </div>
      {full && <span className="row-service text-xs text-muted-foreground">{quote.service}</span>}
      <div className="row-status">
        <Status status={quote.status} />
      </div>
      <div className="amount">{money(quote.total)}</div>
      <Button
        className="row-open"
        variant="ghost"
        size="icon"
        aria-label={`Ver presupuesto ${quote.code}`}
        title="Ver presupuesto"
        onClick={open}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}
export function DogsPage() {
  const { state } = useDemo();
  const [add, setAdd] = useState(false);
  const [request, setRequest] = useState<string | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const dogs = state.dogs.filter((d) => d.owner === "lucia");
  const quotes = state.quotes.filter((q) => dogs.some((d) => d.id === q.dogId));
  const booked = quotes.find((q) => q.status === "Turno reservado");
  const bookedDog = dogs.find((d) => d.id === booked?.dogId);
  const date = booked?.slotId.split("|")[0];
  return (
    <Guard allowed={["Cliente"]}>
      <main className="content">
        <Heading
          eyebrow="TU ESPACIO, SUS CUIDADOS"
          title="Hola, Lucía"
          subtitle="Qué lindo verte por acá. ¿A quién mimamos hoy?"
        >
          <Button onClick={() => setRequest(dogs[0]?.id ?? "")} className="h-11 px-5">
            <Plus />
            Pedir presupuesto
          </Button>
        </Heading>
        <div className="home-grid">
          <div>
            <div className="section-heading">
              <span className="flex items-center gap-2">
                Mis perros{" "}
                <span className="text-xs font-normal text-muted-foreground">({dogs.length})</span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => setAdd(true)}>
                <Plus size={14} />
                Agregar perro
              </Button>
            </div>
            <div className="dog-grid">
              {dogs.map((d) => {
                const q = quotes.find((q) => q.dogId === d.id);
                return (
                  <article className="dog-card" key={d.id}>
                    <img
                      className="dog-photo"
                      src={photos[d.photo]}
                      alt={`${d.name}, ${d.breed}`}
                    />
                    <div className="dog-body">
                      <h2 className="dog-name">{d.name}</h2>
                      <p className="dog-breed">{d.breed}</p>
                      <div className="dog-meta">
                        <span>
                          {d.size === "chico"
                            ? "Pequeño"
                            : d.size === "mediano"
                              ? "Mediano"
                              : d.size === "grande"
                                ? "Grande"
                                : "Gigante"}
                        </span>
                        <span>{d.hair === "doble" ? "Manto doble" : `Pelo ${d.hair}`}</span>
                      </div>
                      <div className="dog-status">
                        {q ? (
                          <Status status={q.status} />
                        ) : (
                          <>
                            <Heart size={12} /> Listo para un mimo
                          </>
                        )}
                      </div>
                      <Button
                        className="dog-action"
                        variant="outline"
                        onClick={() => setRequest(d.id)}
                      >
                        Pedir presupuesto
                        <ArrowUpRight size={14} />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
            <section className="recent">
              <div className="section-heading">
                <span>Sus últimos presupuestos</span>
                <Button variant="link" size="sm" asChild>
                  <Link to="/presupuestos">
                    Ver todos
                    <ArrowRight size={13} />
                  </Link>
                </Button>
              </div>
              {quotes.slice(0, 3).map((q) => (
                <QuoteRow key={q.id} quote={q} open={() => setDetail(q.id)} />
              ))}
            </section>
          </div>
          <aside className="home-aside">
            <section className="appointment">
              <div className="appointment-title">
                <CalendarDays size={15} />
                Nuestro próximo encuentro
              </div>
              <div className="appointment-body">
                {booked && date ? (
                  <>
                    <div className="date-block">
                      <div className="date-square">
                        {new Date(date + "T12:00:00").getDate()}
                        <small>
                          {new Date(date + "T12:00:00")
                            .toLocaleDateString("es-AR", { month: "short" })
                            .replace(".", "")}
                        </small>
                      </div>
                      <div>
                        <strong className="text-[13px] capitalize">
                          {new Date(date + "T12:00:00").toLocaleDateString("es-AR", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })}
                        </strong>
                        <span className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock3 size={12} />
                          {booked.slotId.split("|")[1]} hs · 90 min
                        </span>
                      </div>
                    </div>
                    <div className="appointment-dog">
                      <img className="tiny-photo" src={photos[bookedDog?.photo ?? "lola"]} alt="" />
                      <div className="text-xs">
                        <strong>{bookedDog?.name}</strong>
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          {booked.service}
                        </span>
                      </div>
                      <CheckCheck size={16} className="ml-auto text-primary" />
                    </div>
                    <Button variant="outline" className="mt-5 w-full text-xs" asChild>
                      <Link to="/agenda">
                        Ver mi turno
                        <ArrowUpRight />
                      </Link>
                    </Button>
                  </>
                ) : (
                  <div className="text-xs text-muted-foreground">
                    Todavía no tenés turnos reservados.
                  </div>
                )}
              </div>
            </section>
            <section className="notebook">
              <Heart size={19} className="mb-3 text-pending-ink" />
              <h3>Cada manto es un mundo</h3>
              <p>
                El presupuesto tiene en cuenta el tamaño, el pelo y cómo llega tu perro. Sin
                sorpresas, con el cuidado que necesita.
              </p>
              <span className="flex items-center gap-2 border-t border-butter-deep pt-3 text-[10px] text-pending-ink">
                <Scissors size={14} /> Con cariño, el equipo de Budapest
              </span>
            </section>
          </aside>
        </div>
      </main>
      <AddDog open={add} close={() => setAdd(false)} />
      {request !== null && <RequestWizard dogId={request} close={() => setRequest(null)} />}
      <QuoteDetail id={detail} close={() => setDetail(null)} />
    </Guard>
  );
}
function AddDog({ open, close }: { open: boolean; close: () => void }) {
  const { run } = useDemo();
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [size, setSize] = useState<Dog["size"]>("chico");
  const [hair, setHair] = useState<Dog["hair"]>("corto");
  const [coat, setCoat] = useState<Dog["coat"]>("sin nudos");
  const [temperament, setTemperament] = useState<Dog["temperament"]>("tranquilo");
  const [observation, setObservation] = useState("");
  return (
    <Modal
      title="Un nuevo integrante"
      description="Contanos un poquito de tu perro."
      open={open}
      onClose={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            run("addDog", "dogs", {
              dog: {
                id: crypto.randomUUID(),
                owner: "lucia",
                name: name.trim(),
                breed: breed.trim(),
                size,
                hair,
                coat,
                temperament,
                observation,
                photo: "milo",
                neighborhood: "Villa Belgrano",
              },
            })
          ) {
            setName("");
            setBreed("");
            close();
          }
        }}
      >
        <div className="form-grid">
          <label className="form-field">
            Nombre
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="form-field">
            Raza
            <input required value={breed} onChange={(e) => setBreed(e.target.value)} />
          </label>
          <label className="form-field">
            Tamaño
            <select value={size} onChange={(e) => setSize(e.target.value as Dog["size"])}>
              {["chico", "mediano", "grande", "gigante"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Largo de pelo
            <select value={hair} onChange={(e) => setHair(e.target.value as Dog["hair"])}>
              {["corto", "medio", "largo", "doble"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Estado del manto
            <select value={coat} onChange={(e) => setCoat(e.target.value as Dog["coat"])}>
              {["sin nudos", "leves", "apelmazado"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Temperamento
            <select
              value={temperament}
              onChange={(e) => setTemperament(e.target.value as Dog["temperament"])}
            >
              {["tranquilo", "inquieto", "nervioso"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="form-field">
          Algo que debamos saber
          <textarea value={observation} onChange={(e) => setObservation(e.target.value)} />
        </label>
        <Button type="submit" className="w-full">
          <Plus />
          Agregar perro
        </Button>
      </form>
    </Modal>
  );
}
function RequestWizard({ dogId, close }: { dogId: string; close: () => void }) {
  const { state, run } = useDemo();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState(dogId);
  const [service, setService] = useState<Quote["service"]>("Baño y corte");
  const dog = state.dogs.find((d) => d.id === selected && d.owner === "lucia");
  const [coat, setCoat] = useState<Dog["coat"]>(dog?.coat ?? "sin nudos");
  const [nails, setNails] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const items = dog ? estimate({ ...dog, coat }, service, nails, state.tariffs) : [];
  const total = sum(items);
  return (
    <Modal
      title={sent ? "Solicitud enviada" : "Un cuidado a su medida"}
      description={
        sent
          ? "El equipo de Budapest revisará tu solicitud."
          : "Pedí un presupuesto para tu próximo mimo."
      }
      open
      onClose={close}
    >
      {sent ? (
        <div className="py-6 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-leaf-light text-primary">
            <Check size={28} />
          </span>
          <p className="text-sm">El presupuesto de {dog?.name} ya está en nuestra bandeja.</p>
          <Button onClick={close}>
            Listo
            <Check />
          </Button>
        </div>
      ) : (
        <>
          <div className="wizard-steps">
            {["Perro y servicio", "Sus cuidados", "Presupuesto"].map((v, i) => (
              <span key={v} className={step === i + 1 ? "current" : ""}>
                <b>{i + 1}</b>
                {v}
              </span>
            ))}
          </div>
          {step === 1 && (
            <>
              <label className="form-field">
                ¿A quién mimamos?
                <select
                  value={selected}
                  onChange={(e) => {
                    setSelected(e.target.value);
                    setCoat(state.dogs.find((d) => d.id === e.target.value)?.coat ?? "sin nudos");
                  }}
                >
                  {state.dogs
                    .filter((d) => d.owner === "lucia")
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.breed}
                      </option>
                    ))}
                </select>
              </label>
              <label className="form-field">
                Servicio
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value as Quote["service"])}
                >
                  <option>Baño</option>
                  <option>Baño y corte</option>
                  <option>Corte de uñas</option>
                </select>
              </label>
              {dog && (
                <div className="flex items-center gap-3 py-3">
                  <img className="tiny-photo" src={photos[dog.photo]} alt="" />
                  <span className="text-xs text-muted-foreground">
                    {dog.size} · Pelo {dog.hair} · {dog.temperament}
                  </span>
                </div>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <label className="form-field">
                Estado actual del manto
                <select value={coat} onChange={(e) => setCoat(e.target.value as Dog["coat"])}>
                  <option value="sin nudos">Sin nudos</option>
                  <option value="leves">Nudos leves</option>
                  <option value="apelmazado">Apelmazado</option>
                </select>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  disabled={service === "Corte de uñas"}
                  checked={nails}
                  onChange={(e) => setNails(e.target.checked)}
                />
                Corte de uñas{" "}
                <span className="ml-auto text-muted-foreground">+{money(state.tariffs.nails)}</span>
              </label>
              <label className="form-field mt-3">
                Observaciones
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Lo que quieras contarnos de su cuidado"
                />
              </label>
            </>
          )}
          {step === 3 && (
            <>
              <div className="price-summary">
                <span className="text-xs">Rango estimado para {dog?.name}</span>
                <div className="amount">
                  {money(total)} – {money(service === "Corte de uñas" ? total : total + 5000)}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Sujeto a la revisión del manto por el equipo.
                </span>
              </div>
              {items.map((i) => (
                <div className="line-item" key={i.name}>
                  <span>{i.name}</span>
                  <span>{money(i.amount)}</span>
                </div>
              ))}
              <div className="form-grid mt-4">
                <label className="form-field">
                  Estado del manto
                  <select value={coat} onChange={(e) => setCoat(e.target.value as Dog["coat"])}>
                    <option value="sin nudos">Sin nudos</option>
                    <option value="leves">Nudos leves</option>
                    <option value="apelmazado">Apelmazado</option>
                  </select>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    disabled={service === "Corte de uñas"}
                    checked={nails}
                    onChange={(e) => setNails(e.target.checked)}
                  />
                  Corte de uñas
                </label>
              </div>
            </>
          )}
          <div className="mt-5 flex justify-between gap-3">
            <Button variant="outline" onClick={() => (step === 1 ? close() : setStep(step - 1))}>
              <ArrowLeft />
              {step === 1 ? "Cancelar" : "Anterior"}
            </Button>
            {step < 3 ? (
              <Button disabled={!dog} onClick={() => setStep(step + 1)}>
                Continuar
                <ArrowRight />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (
                    run("request", crypto.randomUUID(), {
                      dogId: selected,
                      service,
                      coat,
                      nails,
                      note,
                    })
                  )
                    setSent(true);
                }}
              >
                <Send />
                Enviar solicitud
              </Button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
export function QuotesPage({ operation = false }: { operation?: boolean }) {
  const { state } = useDemo();
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<string | null>(null);
  const [request, setRequest] = useState(false);
  const dogs = state.dogs.filter((d) => operation || d.owner === "lucia");
  const quotes = state.quotes.filter(
    (q) =>
      dogs.some((d) => d.id === q.dogId) &&
      (filter === "Todos" || filter === q.status) &&
      `${q.code} ${dogs.find((d) => d.id === q.dogId)?.name ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <Guard allowed={[operation ? "Peluquería" : "Cliente"]}>
      <main className="content">
        <Heading
          eyebrow={operation ? "EN LA LIBRETA DE BUDAPEST" : "CLAROS, COMO NOS GUSTA"}
          title={operation ? "Bandeja de solicitudes" : "Mis presupuestos"}
          subtitle={
            operation
              ? "Cada solicitud, un cuidado que empieza."
              : "Todos sus cuidados, con los números sobre la mesa."
          }
        >
          {!operation && (
            <Button onClick={() => setRequest(true)}>
              <Plus />
              Pedir presupuesto
            </Button>
          )}
        </Heading>
        <div className="toolbar">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-3 text-muted-foreground" />
            <input
              className="field-input pl-9"
              aria-label="Buscar presupuesto"
              placeholder="Buscar perro o código"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="field-input"
            aria-label="Filtrar por estado"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>Todos</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <span className="ml-auto text-xs text-muted-foreground">
            {quotes.length} presupuestos
          </span>
        </div>
        <div className="quote-list">
          {quotes.map((q) => (
            <QuoteRow full key={q.id} quote={q} open={() => setDetail(q.id)} />
          ))}
          {!quotes.length && (
            <div className="empty-state">
              <FileText />
              No hay presupuestos con este filtro.
            </div>
          )}
        </div>
      </main>
      <QuoteDetail id={detail} close={() => setDetail(null)} />
      {request && <RequestWizard dogId={dogs[0]?.id ?? ""} close={() => setRequest(false)} />}
    </Guard>
  );
}
function QuoteDetail({ id, close }: { id: string | null; close: () => void }) {
  const { state, role, run } = useDemo();
  const q = state.quotes.find((q) => q.id === id);
  const dog = state.dogs.find((d) => d.id === q?.dogId);
  const [edit, setEdit] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [booking, setBooking] = useState(false);
  useEffect(() => {
    setEdit(null);
    setNotice("");
    setBooking(false);
  }, [id]);
  if (!q || !dog || (role === "Cliente" && dog.owner !== "lucia")) return null;
  const text = `Budapest · ${q.code}\n${dog.name} · ${q.service}\n${q.items.map((i) => `${i.name}: ${money(i.amount)}`).join("\n")}\nTotal: ${money(q.total)}\nEstado: ${q.status}\n${q.note}`;
  const expired = !!q.expires && new Date(q.expires).getTime() <= Date.now();
  return (
    <>
      <Modal
        title={`${dog.name} · ${q.code}`}
        description={q.service}
        open={!!id && !edit && !booking}
        onClose={close}
      >
        <div className="flex items-center justify-between">
          <Status status={q.status} />
          <span className="text-[10px] text-muted-foreground">Revisión {q.revision}</span>
        </div>
        {q.items.map((i) => (
          <div className="line-item" key={i.name}>
            <span>{i.name}</span>
            <span>{money(i.amount)}</span>
          </div>
        ))}
        <div className="line-item total">
          <span>Total</span>
          <span className="amount text-2xl">{money(q.total)}</span>
        </div>
        {q.expires && (
          <p className="text-[11px] text-muted-foreground">
            Vence: {new Date(q.expires).toLocaleString("es-AR")}
          </p>
        )}
        {q.note && <div className="info-band">{q.note}</div>}
        {q.slotId && (
          <p className="text-xs">
            <CalendarDays className="mr-2 inline" size={14} />
            {q.slotId.replace("|", " · ")} hs
            {q.status === "Revisado en la llegada" ? " · Espera nueva aceptación" : ""}
          </p>
        )}
        {q.pending.map((item) => (
          <div className="info-band" key={item.name}>
            <span>
              Adicional pendiente: {item.name} · {money(item.amount)}
            </span>
            {role === "Cliente" && (
              <Button
                size="sm"
                className="mt-2"
                onClick={() => run("acceptExtra", q.id, { name: item.name })}
              >
                Aceptar adicional
              </Button>
            )}
          </div>
        ))}
        {role === "Cliente" && (
          <div className="flex flex-wrap gap-2">
            {["Enviado", "Revisado en la llegada"].includes(q.status) && (
              <Button disabled={expired} onClick={() => run("accept", q.id)}>
                <Check />
                {expired ? "Presupuesto vencido" : "Aceptar presupuesto"}
              </Button>
            )}
            {q.status === "Aceptado" && (
              <Button onClick={() => setBooking(true)}>
                <CalendarDays />
                Elegir turno
              </Button>
            )}
            {["Solicitado", "Con pregunta", "Enviado"].includes(q.status) && (
              <Button disabled variant="outline">
                <CalendarDays />
                Elegir turno
              </Button>
            )}
            {!["Realizado", "Rechazado", "Vencido"].includes(q.status) && (
              <Button variant="outline" onClick={() => run("reject", q.id)}>
                <X />
                Rechazar
              </Button>
            )}
          </div>
        )}
        {role === "Peluquería" && (
          <div className="flex flex-wrap gap-2">
            {["Solicitado", "Con pregunta"].includes(q.status) && (
              <>
                <Button onClick={() => setEdit("send")}>
                  <Scissors />
                  Armar presupuesto
                </Button>
                <Button variant="outline" onClick={() => setEdit("note")}>
                  Dejar nota
                </Button>
              </>
            )}
            {q.status === "Turno reservado" && (
              <>
                <Button onClick={() => setEdit("arrival")}>Revisar en la llegada</Button>
                <Button variant="outline" onClick={() => run("complete", q.id)}>
                  <CheckCheck />
                  Marcar realizado
                </Button>
              </>
            )}
            {["Enviado", "Aceptado", "Turno reservado"].includes(q.status) && (
              <Button
                variant="outline"
                onClick={() =>
                  run("extra", q.id, {
                    item: { name: "Corte de uñas", amount: state.tariffs.nails },
                  })
                }
              >
                <Plus />
                Proponer corte de uñas
              </Button>
            )}
            {!["Realizado", "Rechazado", "Vencido"].includes(q.status) && (
              <Button variant="outline" onClick={() => setEdit("propose")}>
                <ShieldCheck />
                Proponer revisión
              </Button>
            )}
          </div>
        )}
        <div className="mt-4 flex gap-2 border-t border-border pt-4">
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setNotice("Texto copiado.");
              } catch {
                setNotice("No se pudo copiar. Seleccioná el texto del presupuesto.");
              }
            }}
          >
            <Copy />
            Copiar texto
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                if (navigator.share) await navigator.share({ title: q.code, text });
                else {
                  await navigator.clipboard.writeText(text);
                  setNotice("Texto copiado para compartir.");
                }
              } catch {
                setNotice("No se compartió el presupuesto.");
              }
            }}
          >
            <Share2 />
            Compartir
          </Button>
        </div>
        {notice && (
          <p role="status" className="text-xs text-primary">
            {notice}
          </p>
        )}
      </Modal>
      {edit && <EditQuote quote={q} mode={edit} close={() => setEdit(null)} />}{" "}
      {booking && <Booking quote={q} close={() => setBooking(false)} />}
    </>
  );
}
function EditQuote({ quote: q, mode, close }: { quote: Quote; mode: string; close: () => void }) {
  const { run } = useDemo();
  const [items, setItems] = useState<Item[]>(q.items.map((i) => ({ ...i })));
  const [note, setNote] = useState(q.note);
  return (
    <Modal
      title={
        mode === "note"
          ? "Dejar una nota"
          : mode === "arrival"
            ? "Revisión en la llegada"
            : mode === "propose"
              ? "Proponer una revisión"
              : "Armar presupuesto"
      }
      description={`${q.code} · Revisión esperada ${q.revision}`}
      open
      onClose={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (run(mode, q.id, mode === "note" ? { note } : { items, note, reason: note })) close();
        }}
      >
        {mode !== "note" && (
          <>
            {items.map((item, i) => (
              <div className="flex items-center gap-2 mb-3" key={`${i}-${item.name}`}>
                <span className="flex-1 text-xs">{item.name}</span>
                <input
                  className="field-input w-28 text-xs"
                  aria-label={`Importe ${item.name}`}
                  type="number"
                  min="0"
                  required
                  value={item.amount}
                  onChange={(e) =>
                    setItems(
                      items.map((x, j) => (j === i ? { ...x, amount: Number(e.target.value) } : x)),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Quitar ${item.name}`}
                  title="Quitar recargo"
                  disabled={items.length === 1}
                  onClick={() => setItems(items.filter((_, j) => j !== i))}
                >
                  <X />
                </Button>
              </div>
            ))}
            <div className="line-item total mb-4">
              <span>Total</span>
              <span className="amount">{money(sum(items))}</span>
            </div>
          </>
        )}
        <label className="form-field">
          {mode === "propose" ? "Motivo de la propuesta" : "Nota para el cliente"}
          <textarea
            value={note}
            required={mode === "note" || mode === "propose"}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        {mode === "arrival" && (
          <div className="info-band">
            El turno queda a la espera de una nueva aceptación del cliente.
          </div>
        )}
        <Button type="submit" className="w-full">
          <Send />
          {mode === "send"
            ? "Enviar presupuesto"
            : mode === "propose"
              ? "Enviar a revisión"
              : "Guardar revisión"}
        </Button>
      </form>
    </Modal>
  );
}
function Booking({ quote, close }: { quote: Quote; close: () => void }) {
  const { state, run } = useDemo();
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return localDate(d);
  });
  const [slot, setSlot] = useState("");
  return (
    <Modal
      title="Elegí su próximo mimo"
      description={`${quote.code} · ${money(quote.total)} · 90 minutos`}
      open
      onClose={close}
    >
      <label className="form-field">
        Día
        <input
          type="date"
          min={localDate(new Date())}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setSlot("");
          }}
        />
      </label>
      <div className="calendar-grid">
        {slotsFor(date).map((id) => {
          const full = occupancy(state, id) >= 2;
          return (
            <Button
              key={id}
              disabled={full || new Date(id.replace("|", "T") + ":00").getTime() <= Date.now()}
              variant={id === slot ? "default" : "outline"}
              className="slot"
              onClick={() => setSlot(id)}
            >
              <strong>{id.split("|")[1]}</strong>
              <small>{full ? "Completo" : `${2 - occupancy(state, id)} puestos libres`}</small>
            </Button>
          );
        })}
      </div>
      {!slotsFor(date).length && <p className="empty-state">Los domingos descansamos.</p>}
      <Button
        className="mt-6 w-full"
        disabled={!slot}
        onClick={() => {
          if (run("book", quote.id, { slotId: slot })) close();
        }}
      >
        <CalendarDays />
        Confirmar turno
      </Button>
    </Modal>
  );
}
export function AgendaPage() {
  const { state, role } = useDemo();
  const [date, setDate] = useState(() => {
    const next = state.quotes.find(
      (q) =>
        q.slotId &&
        state.dogs.some((d) => d.id === q.dogId && (role !== "Cliente" || d.owner === "lucia")),
    );
    return next?.slotId.split("|")[0] ?? localDate(new Date());
  });
  const [detail, setDetail] = useState<string | null>(null);
  const quotes = state.quotes.filter(
    (q) =>
      q.slotId.startsWith(date + "|") &&
      state.dogs.some((d) => d.id === q.dogId && (role !== "Cliente" || d.owner === "lucia")),
  );
  return (
    <Guard allowed={["Cliente", "Peluquería"]}>
      <main className="content">
        <Heading
          eyebrow="UN LUGAR EN NUESTRA AGENDA"
          title={role === "Cliente" ? "Mis turnos" : "Agenda de cuidados"}
          subtitle="Lunes a viernes, 9:30–21:00 · Sábados, 9:30–13:30."
        />
        <div className="toolbar">
          <input
            className="field-input"
            aria-label="Día de la agenda"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <span className="text-xs text-muted-foreground">90 minutos por turno · 2 puestos</span>
        </div>
        {role === "Peluquería" && (
          <div className="calendar-grid mb-8">
            {slotsFor(date).map((id) => (
              <div
                className={`slot rounded-md border border-border ${occupancy(state, id) >= 2 ? "bg-muted text-muted-foreground" : "bg-card"}`}
                key={id}
              >
                <strong>{id.split("|")[1]}</strong>
                <small>
                  {occupancy(state, id) >= 2
                    ? "Completo · bloqueado"
                    : `${occupancy(state, id)} de 2 puestos ocupados`}
                </small>
              </div>
            ))}
          </div>
        )}
        <h2 className="section-heading">
          {role === "Cliente" ? "Tus encuentros" : "Perros del día"}
        </h2>
        {quotes.map((q) => (
          <QuoteRow full key={q.id} quote={q} open={() => setDetail(q.id)} />
        ))}
        {!quotes.length && (
          <div className="empty-state">
            <CalendarDays />
            No hay turnos para este día.
          </div>
        )}
      </main>
      <QuoteDetail id={detail} close={() => setDetail(null)} />
    </Guard>
  );
}
const tariffLabels: Record<keyof Tariffs, string> = {
  bath: "Baño · chico",
  bathMedium: "Baño · mediano",
  bathLarge: "Baño · grande",
  bathGiant: "Baño · gigante",
  cut: "Baño y corte · chico",
  cutMedium: "Baño y corte · mediano",
  cutLarge: "Baño y corte · grande",
  cutGiant: "Baño y corte · gigante",
  double: "Deslanado de manto doble",
  light: "Nudos leves",
  matted: "Manto apelmazado + corte sanitario",
  nervous: "Perro nervioso · tiempo extra",
  nails: "Corte de uñas solo (sin baño)",
  expiryHours: "Vencimiento (horas)",
};
function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function TariffsPage() {
  const { state, run, restore } = useDemo();
  const [draft, setDraft] = useState({ ...state.tariffs });
  const [backup, setBackup] = useState("");
  return (
    <Guard allowed={["Peluquería"]}>
      <main className="content">
        <Heading
          eyebrow="LOS NÚMEROS DE CADA CUIDADO"
          title="Tarifas"
          subtitle="Precios base, extras y recargos de Budapest."
        />
        <div className="info-band">
          Tarifas de ejemplo. Los cambios se aplican a las nuevas solicitudes.
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("tariffs", "tariffs", { tariffs: draft });
          }}
        >
          <div className="tariffs-grid">
            {(Object.keys(tariffLabels) as (keyof Tariffs)[]).map((key) => (
              <label key={key} className="form-field">
                {tariffLabels[key]}
                <input
                  type="number"
                  required
                  min={key === "expiryHours" ? 1 : 0}
                  max={key === "expiryHours" ? 720 : undefined}
                  value={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
                />
              </label>
            ))}
          </div>
          <Button type="submit">
            <Check />
            Guardar tarifas
          </Button>
        </form>
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="section-heading">Copia de la libreta</h2>
          <Button
            variant="outline"
            onClick={() =>
              download(JSON.stringify(state, null, 2), "budapest-copia.json", "application/json")
            }
          >
            <Download />
            Descargar copia
          </Button>
          <label className="form-field mt-5 max-w-xl">
            Restaurar copia JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setBackup(await f.text());
              }}
            />
          </label>
          <Button
            variant="outline"
            disabled={!backup}
            onClick={() => {
              if (confirm("¿Reemplazar la libreta completa por esta copia?") && restore(backup))
                setBackup("");
            }}
          >
            <Upload />
            Restaurar copia
          </Button>
        </section>
      </main>
    </Guard>
  );
}
export function ReviewsPage() {
  const { state, role, run } = useDemo();
  const [filter, setFilter] = useState("Pendiente");
  return (
    <Guard allowed={["Revisor", "Peluquería"]}>
      <main className="content">
        <Heading
          eyebrow="DOS MIRADAS, UN MEJOR CUIDADO"
          title="Control de revisiones"
          subtitle="Cada cambio tiene un motivo y una revisión de partida."
        />
        <div className="toolbar">
          <select
            className="field-input"
            aria-label="Estado de propuesta"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["Pendiente", "Aprobada", "Rechazada", "Todas"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {state.proposals
          .filter((p) => filter === "Todas" || filter === p.decision)
          .map((p) => {
            const q = state.quotes.find((q) => q.id === p.quoteId);
            if (!q) return null;
            const dog = state.dogs.find((d) => d.id === q.dogId);
            return (
              <section className="proposal" key={p.id}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl">
                    {dog?.name} · {q.code}
                  </h2>
                  <span className="status bg-muted">{p.decision}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Propuesta por {p.creator} · Revisión esperada {p.baseVersion} · Actual{" "}
                  {q.revision}
                </p>
                <p className="text-sm">{p.reason}</p>
                <div className="proposal-columns">
                  <div>
                    <strong className="text-xs">Actual</strong>
                    {q.items.map((i) => (
                      <div key={i.name} className="line-item">
                        <span>{i.name}</span>
                        <span>{money(i.amount)}</span>
                      </div>
                    ))}
                    <div className="line-item total">
                      <span>Total</span>
                      <span className="amount">{money(q.total)}</span>
                    </div>
                  </div>
                  <div>
                    <strong className="text-xs">Propuesto</strong>
                    {p.items.map((i) => (
                      <div key={i.name} className="line-item">
                        <span>
                          {i.name}
                          {!q.items.some((x) => x.name === i.name && x.amount === i.amount) &&
                            " · cambiado"}
                        </span>
                        <span>{money(i.amount)}</span>
                      </div>
                    ))}
                    {q.items
                      .filter((i) => !p.items.some((x) => x.name === i.name))
                      .map((i) => (
                        <div key={i.name} className="line-item text-rose-ink">
                          <span>{i.name} · eliminado</span>
                          <span>−{money(i.amount)}</span>
                        </div>
                      ))}
                    <div className="line-item total">
                      <span>Total</span>
                      <span className="amount">{money(sum(p.items))}</span>
                    </div>
                  </div>
                </div>
                {p.decision === "Pendiente" && role === "Revisor" && (
                  <div className="flex gap-3">
                    <Button
                      disabled={p.creator === "revisor"}
                      onClick={() => run("decide", q.id, { proposalId: p.id, approve: true })}
                    >
                      <Check />
                      Aprobar propuesta
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => run("decide", q.id, { proposalId: p.id, approve: false })}
                    >
                      <X />
                      Rechazar
                    </Button>
                  </div>
                )}
                {p.decision !== "Pendiente" && (
                  <p className="text-xs text-muted-foreground">Decisión de {p.decider}</p>
                )}
              </section>
            );
          })}
        {!state.proposals.some((p) => filter === "Todas" || p.decision === filter) && (
          <div className="empty-state">No hay propuestas con este estado.</div>
        )}
      </main>
    </Guard>
  );
}
export function AuditPage() {
  const { state, run } = useDemo();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [adjust, setAdjust] = useState(false);
  const [entity, setEntity] = useState(
    state.quotes.find((q) => q.status === "Realizado")?.id ?? "",
  );
  const [amount, setAmount] = useState(-5000);
  const [reason, setReason] = useState("");
  const r = reconcile(state, from, to);
  const invalid = !!from && !!to && from > to;
  return (
    <Guard allowed={["Auditor"]}>
      <main className="content">
        <Heading
          eyebrow="LOS NÚMEROS, CON SU HISTORIA"
          title="Conciliación"
          subtitle="Cierres y ajustes registrados en la libreta."
        >
          <Button
            variant="outline"
            disabled={invalid}
            onClick={() =>
              download(
                exportCsv(state, from, to),
                "budapest-conciliacion.csv",
                "text/csv;charset=utf-8",
              )
            }
          >
            <Download />
            Exportar CSV
          </Button>
        </Heading>
        <div className="toolbar">
          <label className="text-xs">
            Desde{" "}
            <input
              className="field-input"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="text-xs">
            Hasta{" "}
            <input
              className="field-input"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setFrom("");
              setTo("");
            }}
          >
            Limpiar filtros
          </Button>
          <Button className="ml-auto" size="sm" onClick={() => setAdjust(true)}>
            <Plus />
            Registrar ajuste
          </Button>
        </div>
        {invalid ? (
          <div role="alert" className="info-band">
            La fecha inicial no puede ser posterior a la final.
          </div>
        ) : (
          <>
            <div className="audit-stats">
              {[
                ["Servicios realizados", String(r.count)],
                ["Importe bruto", money(r.gross)],
                ["Ajustes", money(r.adjustments)],
                ["Total conciliado", money(r.net)],
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <div className="amount">{value}</div>
                </div>
              ))}
            </div>
            <div className="mb-6 text-xs text-muted-foreground">
              Promedio por servicio: {r.average === null ? "Sin datos" : money(r.average)}
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Registro</th>
                    <th>Tipo</th>
                    <th>Motivo</th>
                    <th>Importe</th>
                  </tr>
                </thead>
                <tbody>
                  {r.events.map((e) => (
                    <tr key={e.id}>
                      <td>{new Date(e.instant).toLocaleDateString("es-AR")}</td>
                      <td>{state.quotes.find((q) => q.id === e.entity)?.code}</td>
                      <td>{e.kind === "cierre" ? "Cierre" : "Ajuste"}</td>
                      <td>{e.reason}</td>
                      <td className="amount">{money(e.effect)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!r.events.length && <div className="empty-state">Sin datos</div>}
          </>
        )}
      </main>
      <Modal
        title="Registrar ajuste"
        description="El ajuste queda en el historial, sin cambiar el cierre original."
        open={adjust}
        onClose={() => setAdjust(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (run("adjust", entity, { amount, reason })) {
              setAdjust(false);
              setReason("");
            }
          }}
        >
          <label className="form-field">
            Servicio realizado
            <select value={entity} onChange={(e) => setEntity(e.target.value)}>
              {state.quotes
                .filter((q) => q.status === "Realizado")
                .map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.code}
                  </option>
                ))}
            </select>
          </label>
          <label className="form-field">
            Importe (negativo para devolución)
            <input
              type="number"
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </label>
          <label className="form-field">
            Motivo
            <textarea required value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <Button type="submit" className="w-full">
            <Check />
            Guardar ajuste
          </Button>
        </form>
      </Modal>
    </Guard>
  );
}
