import { z } from "zod";

export const STORAGE_KEY = "budapest-demo-v2";
export const PROFILE_KEY = "budapest-profile";
export const roles = ["Cliente", "Peluquería", "Revisor", "Auditor"] as const;
export type Role = (typeof roles)[number];
export type Actor = { role: Role; id: string };
export const statuses = [
  "Solicitado",
  "Con pregunta",
  "Enviado",
  "Aceptado",
  "Turno reservado",
  "Revisado en la llegada",
  "Realizado",
  "Rechazado",
  "Vencido",
] as const;
const dogSchema = z.object({
  id: z.string(),
  owner: z.string(),
  name: z.string().min(1),
  breed: z.string(),
  size: z.enum(["chico", "mediano", "grande", "gigante"]),
  hair: z.enum(["corto", "medio", "largo", "doble"]),
  coat: z.enum(["sin nudos", "leves", "apelmazado"]),
  temperament: z.enum(["tranquilo", "inquieto", "nervioso"]),
  observation: z.string(),
  photo: z.enum(["milo", "lola", "simona"]),
  neighborhood: z.string(),
});
const itemSchema = z.object({ name: z.string(), amount: z.number().nonnegative() });
const quoteSchema = z.object({
  id: z.string(),
  code: z.string(),
  dogId: z.string(),
  service: z.enum(["Baño", "Baño y corte", "Corte de uñas"]),
  items: z.array(itemSchema),
  pending: z.array(itemSchema),
  total: z.number().nonnegative(),
  range: z.tuple([z.number(), z.number()]),
  status: z.enum(statuses),
  note: z.string(),
  expires: z.string(),
  revision: z.number().int(),
  slotId: z.string(),
  created: z.string(),
});
const commandSchema = z.object({
  id: z.string(),
  type: z.string(),
  entity: z.string(),
  actor: z.object({ role: z.enum(roles), id: z.string() }),
  instant: z.string(),
  expected: z.number().int(),
  data: z.record(z.string(), z.unknown()),
  result: z.enum(["aplicado", "rechazado"]),
});
const eventSchema = z.object({
  id: z.string(),
  commandId: z.string(),
  entity: z.string(),
  before: z.string(),
  after: z.string(),
  effect: z.number(),
  reason: z.string(),
  instant: z.string(),
  kind: z.enum(["estado", "cierre", "ajuste", "propuesta"]),
});
const proposalSchema = z.object({
  id: z.string(),
  quoteId: z.string(),
  baseVersion: z.number().int(),
  items: z.array(itemSchema),
  reason: z.string(),
  creator: z.string(),
  decision: z.enum(["Pendiente", "Aprobada", "Rechazada"]),
  decider: z.string(),
});
const tariffSchema = z.object({
  bath: z.number().nonnegative(),
  bathMedium: z.number().nonnegative(),
  bathLarge: z.number().nonnegative(),
  bathGiant: z.number().nonnegative(),
  cut: z.number().nonnegative(),
  cutMedium: z.number().nonnegative(),
  cutLarge: z.number().nonnegative(),
  cutGiant: z.number().nonnegative(),
  double: z.number().nonnegative(),
  light: z.number().nonnegative(),
  matted: z.number().nonnegative(),
  nervous: z.number().nonnegative(),
  nails: z.number().nonnegative(),
  expiryHours: z.number().min(1).max(720),
});
export const snapshotSchema = z.object({
  schemaVersion: z.literal(2),
  revision: z.number().int(),
  dogs: z.array(dogSchema),
  quotes: z.array(quoteSchema),
  commands: z.array(commandSchema),
  events: z.array(eventSchema),
  proposals: z.array(proposalSchema),
  tariffs: tariffSchema,
});
export type Dog = z.infer<typeof dogSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Quote = z.infer<typeof quoteSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
export type Tariffs = z.infer<typeof tariffSchema>;
export type Command = Omit<z.infer<typeof commandSchema>, "result">;
export const money = (v: number) =>
  "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(v);
export function estimate(dog: Dog, service: Quote["service"], nails: boolean, t: Tariffs): Item[] {
  if (service === "Corte de uñas") return [{ name: "Corte de uñas (sin baño)", amount: t.nails }];
  const base =
    service === "Baño"
      ? { chico: t.bath, mediano: t.bathMedium, grande: t.bathLarge, gigante: t.bathGiant }
      : { chico: t.cut, mediano: t.cutMedium, grande: t.cutLarge, gigante: t.cutGiant };
  const items: Item[] = [{ name: `${service} · ${dog.size}`, amount: base[dog.size] }];
  const add = (name: string, amount: number) => {
    if (amount > 0) items.push({ name, amount });
  };
  if (dog.hair === "doble") add("Deslanado de manto doble", t.double);
  if (dog.coat === "leves") add("Nudos leves", t.light);
  if (dog.coat === "apelmazado") add("Manto apelmazado", t.matted);
  if (dog.temperament === "nervioso") add("Manejo especial", t.nervous);
  if (nails) add("Corte de uñas", t.nails);
  return items;
}
export const sum = (items: Item[]) => items.reduce((s, x) => s + x.amount, 0);
export function slotsFor(date: string): string[] {
  const day = new Date(date + "T12:00:00").getDay();
  if (day === 0) return [];
  const end = day === 6 ? 13 * 60 + 30 : 21 * 60;
  const result: string[] = [];
  for (let m = 9 * 60 + 30; m + 90 <= end; m += 90)
    result.push(
      `${date}|${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`,
    );
  return result;
}
export function occupancy(s: Snapshot, slotId: string) {
  return s.quotes.filter(
    (q) =>
      q.slotId === slotId &&
      ["Turno reservado", "Revisado en la llegada", "Aceptado"].includes(q.status),
  ).length;
}
export function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function seed(now = new Date()): Snapshot {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 2);
  while (tomorrow.getDay() === 0) tomorrow.setDate(tomorrow.getDate() + 1);
  const date = localDate(tomorrow),
    instant = now.toISOString(),
    expires = new Date(now.getTime() + 72 * 3600000).toISOString();
  const dogs: Dog[] = [
    {
      id: "d1",
      owner: "lucia",
      name: "Milo",
      breed: "Golden retriever",
      size: "grande",
      hair: "largo",
      coat: "leves",
      temperament: "nervioso",
      observation: "Le encanta el agua. Cuidar sus orejitas.",
      photo: "milo",
      neighborhood: "Villa Belgrano",
    },
    {
      id: "d2",
      owner: "lucia",
      name: "Lola",
      breed: "Bichón frisé",
      size: "chico",
      hair: "largo",
      coat: "sin nudos",
      temperament: "inquieto",
      observation: "Prefiere que la sequen despacito.",
      photo: "lola",
      neighborhood: "Villa Belgrano",
    },
    {
      id: "d3",
      owner: "lucia",
      name: "Simona",
      breed: "Border collie",
      size: "mediano",
      hair: "doble",
      coat: "sin nudos",
      temperament: "tranquilo",
      observation: "",
      photo: "simona",
      neighborhood: "Villa Belgrano",
    },
    ...["Argüello", "Cerro de las Rosas", "Villa Rivera Indarte"].map((neighborhood, i): Dog => ({
      id: `d${i + 4}`,
      owner: `cliente${i + 2}`,
      name: ["Olivia", "Toto", "Nina"][i] ?? "Nina",
      breed: "Mestizo",
      size: "mediano",
      hair: "corto",
      coat: "sin nudos",
      temperament: "tranquilo",
      observation: "",
      photo: "lola",
      neighborhood,
    })),
  ];
  const quote = (
    id: string,
    code: string,
    dogId: string,
    status: Quote["status"],
    items: Item[],
    slotId = "",
  ): Quote => ({
    id,
    code,
    dogId,
    status,
    items,
    pending: [],
    total: sum(items),
    range: [sum(items), sum(items) + 5000],
    service: "Baño y corte",
    note: "",
    expires,
    revision: 1,
    slotId,
    created: instant,
  });
  const quotes = [
    quote("q1", "PR-0412", "d1", "Enviado", [
      { name: "Baño y corte · grande", amount: 45000 },
      { name: "Manejo especial", amount: 4000 },
      { name: "Nudos leves", amount: 5000 },
    ]),
    quote(
      "q2",
      "PR-0411",
      "d2",
      "Turno reservado",
      [{ name: "Baño y corte · chico", amount: 27000 }],
      `${date}|09:30`,
    ),
    quote("q3", "PR-0410", "d3", "Solicitado", [
      { name: "Baño y corte · mediano", amount: 35000 },
      { name: "Deslanado de manto doble", amount: 10000 },
    ]),
    quote(
      "q4",
      "PR-0409",
      "d4",
      "Turno reservado",
      [{ name: "Baño y corte · mediano", amount: 35000 }],
      `${date}|09:30`,
    ),
    quote("q5", "PR-0408", "d5", "Realizado", [
      { name: "Baño y corte · mediano", amount: 35000 },
      { name: "Deslanado de manto doble", amount: 10000 },
      { name: "Manejo especial", amount: 4000 },
    ]),
  ];
  return {
    schemaVersion: 2,
    revision: 6,
    dogs,
    quotes,
    tariffs: {
      bath: 20000,
      bathMedium: 28000,
      bathLarge: 36000,
      bathGiant: 46000,
      cut: 27000,
      cutMedium: 35000,
      cutLarge: 45000,
      cutGiant: 58000,
      double: 10000,
      light: 5000,
      matted: 12000,
      nervous: 4000,
      nails: 2500,
      expiryHours: 72,
    },
    commands: Array.from({ length: 6 }, (_, i) => ({
      id: `seed-${i}`,
      type: i === 5 ? "accept" : "seed",
      entity: ["q1", "q2", "q3", "q5", "q5", "q1"][i] ?? "q1",
      actor: { role: "Peluquería" as const, id: "operacion" },
      instant,
      expected: 0,
      data: {},
      result: i === 5 ? ("rechazado" as const) : ("aplicado" as const),
    })),
    events: [
      ...["Enviado", "Turno reservado", "Solicitado"].map((after, i) => ({
        id: `e-seed-${i}`,
        commandId: `seed-${i}`,
        entity: `q${i + 1}`,
        before: "",
        after,
        effect: 0,
        reason: "Registro de demostración",
        instant,
        kind: "estado" as const,
      })),
      {
        id: "e-close",
        commandId: "seed-4",
        entity: "q5",
        before: "Turno reservado",
        after: "Realizado",
        effect: 49000,
        reason: "Cierre de servicio PR-0408",
        instant,
        kind: "cierre",
      },
      {
        id: "e-adjust",
        commandId: "seed-3",
        entity: "q5",
        before: "Realizado",
        after: "Realizado",
        effect: -5000,
        reason: "Ajuste de cierre: devolución",
        instant,
        kind: "ajuste",
      },
    ],
    proposals: [
      {
        id: "p1",
        quoteId: "q1",
        baseVersion: 1,
        items: quotes[0]?.items.filter((x) => x.name !== "Nudos leves") ?? [],
        reason: "No presenta nudos después del cepillado. Quitar recargo de $5.000.",
        creator: "operacion",
        decision: "Pendiente",
        decider: "",
      },
      {
        id: "p2",
        quoteId: "q5",
        baseVersion: 1,
        items: quotes[4]?.items ?? [],
        reason: "Confirmación del cierre",
        creator: "revisor",
        decision: "Rechazada",
        decider: "otro-revisor",
      },
    ],
  };
}
export function readSnapshot(raw: string): Snapshot {
  const data: unknown = JSON.parse(raw);
  if (typeof data !== "object" || data === null)
    throw new Error("La copia no es válida. No se modificaron los datos.");
  const obj = data as Record<string, unknown>;
  let migrated = obj;
  if (
    obj["schemaVersion"] === 1 ||
    (obj["schemaVersion"] === 2 &&
      typeof (obj["tariffs"] as Record<string, unknown> | undefined)?.["bathMedium"] !== "number")
  ) {
    const t = obj["tariffs"] as Record<string, unknown> | undefined;
    migrated = {
      ...obj,
      schemaVersion: 2,
      tariffs:
        t && typeof t["bathMedium"] !== "number"
          ? {
              ...t,
              bathMedium: Number(t["bath"]) + Number(t["medium"]),
              bathLarge: Number(t["bath"]) + Number(t["large"]),
              bathGiant: Number(t["bath"]) + Number(t["giant"]),
              cutMedium: Number(t["cut"]) + Number(t["medium"]),
              cutLarge: Number(t["cut"]) + Number(t["large"]),
              cutGiant: Number(t["cut"]) + Number(t["giant"]),
            }
          : t,
    };
  }
  const parsed = snapshotSchema.parse(migrated);
  const ids = new Set(parsed.dogs.map((d) => d.id));
  const quoteIds = new Set(parsed.quotes.map((q) => q.id));
  if (
    ids.size !== parsed.dogs.length ||
    quoteIds.size !== parsed.quotes.length ||
    new Set(parsed.commands.map((c) => c.id)).size !== parsed.commands.length ||
    new Set(parsed.events.map((e) => e.id)).size !== parsed.events.length ||
    new Set(parsed.proposals.map((p) => p.id)).size !== parsed.proposals.length ||
    parsed.proposals.some((p) => !quoteIds.has(p.quoteId)) ||
    parsed.events.some(
      (e) => !parsed.commands.some((c) => c.id === e.commandId && c.result === "aplicado"),
    ) ||
    parsed.quotes.some(
      (q) => !ids.has(q.dogId) || sum(q.items) !== q.total || q.range[0] > q.range[1],
    )
  )
    throw new Error("La copia contiene registros incoherentes.");
  return parsed;
}
function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object")
    return (
      "{" +
      Object.keys(value)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical((value as Record<string, unknown>)[k]))
        .join(",") +
      "}"
    );
  return JSON.stringify(value) ?? "null";
}
function requireRule(ok: boolean, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export function transition(source: Snapshot, c: Command): Snapshot {
  const prior = source.commands.find((x) => x.id === c.id);
  if (prior) {
    requireRule(
      canonical({ ...prior, result: undefined }) === canonical({ ...c, result: undefined }),
      "Ese id ya existe con datos distintos. No se guardó nada.",
    );
    return source;
  }
  const s = structuredClone(source),
    q = s.quotes.find((x) => x.id === c.entity),
    role = c.actor.role;
  const operator = role === "Peluquería";
  if (q) {
    requireRule(
      q.revision === c.expected,
      `Revisión desactualizada: esperada ${c.expected}, actual ${q.revision}.`,
    );
    if (role === "Cliente")
      requireRule(
        s.dogs.some((d) => d.id === q.dogId && d.owner === c.actor.id),
        "Este presupuesto no pertenece al cliente.",
      );
  } else requireRule(c.expected === s.revision, "Revisión general desactualizada.");
  const before = q?.status ?? "",
    effect = { amount: 0, kind: "estado" as Snapshot["events"][number]["kind"] };
  const data = c.data;
  switch (c.type) {
    case "addDog": {
      requireRule(role === "Cliente", "Solo Cliente puede agregar perros.");
      const d = dogSchema.parse(data["dog"]);
      requireRule(
        d.owner === c.actor.id && !s.dogs.some((x) => x.id === d.id),
        "Propietario o id inválido.",
      );
      s.dogs.push(d);
      break;
    }
    case "request": {
      requireRule(role === "Cliente", "Solo Cliente puede solicitar.");
      const dogId = z.string().parse(data["dogId"]),
        d = s.dogs.find((x) => x.id === dogId && x.owner === c.actor.id);
      requireRule(!!d, "El perro no pertenece al cliente.");
      const service = z.enum(["Baño", "Baño y corte", "Corte de uñas"]).parse(data["service"]);
      const coat = z.enum(["sin nudos", "leves", "apelmazado"]).parse(data["coat"]);
      d.coat = coat;
      const items = estimate(d, service, data["nails"] === true, s.tariffs);
      const total = sum(items);
      requireRule(!s.quotes.some((x) => x.id === c.entity), "Id duplicado.");
      s.quotes.push({
        id: c.entity,
        code: `PR-${String(413 + s.quotes.length - 5).padStart(4, "0")}`,
        dogId,
        service,
        items,
        pending: [],
        total,
        range: [total, service === "Corte de uñas" ? total : total + 5000],
        status: "Solicitado",
        note: z.string().parse(data["note"] ?? ""),
        expires: "",
        revision: 1,
        slotId: "",
        created: c.instant,
      });
      break;
    }
    case "accept":
      requireRule(!!q && role === "Cliente", "Solo Cliente puede aceptar.");
      requireRule(
        ["Enviado", "Revisado en la llegada"].includes(q.status),
        "El presupuesto no está disponible para aceptar.",
      );
      requireRule(
        new Date(q.expires).getTime() > new Date(c.instant).getTime(),
        "El presupuesto venció; pide uno nuevo.",
      );
      q.status = q.slotId ? "Turno reservado" : "Aceptado";
      break;
    case "reject":
      requireRule(!!q && role === "Cliente", "Solo Cliente puede rechazar.");
      requireRule(
        !["Realizado", "Rechazado", "Vencido"].includes(q.status),
        "No se puede rechazar en este estado.",
      );
      q.status = "Rechazado";
      q.slotId = "";
      q.pending = [];
      break;
    case "book": {
      requireRule(!!q && role === "Cliente", "Solo Cliente puede reservar.");
      requireRule(
        q.status === "Aceptado" && !q.slotId,
        "Acepta el presupuesto antes de elegir turno.",
      );
      const slot = z.string().parse(data["slotId"]);
      const date = slot.split("|")[0] ?? "";
      requireRule(slotsFor(date).includes(slot), "Franja fuera del horario de atención.");
      requireRule(
        new Date(slot.replace("|", "T") + ":00").getTime() > new Date(c.instant).getTime(),
        "El turno ya pasó.",
      );
      requireRule(occupancy(s, slot) < 2, "Esta franja tiene los 2 puestos ocupados.");
      q.slotId = slot;
      q.status = "Turno reservado";
      break;
    }
    case "note":
      requireRule(!!q && operator, "Solo Peluquería puede dejar notas.");
      requireRule(
        !["Realizado", "Vencido", "Rechazado"].includes(q.status),
        "El registro está cerrado.",
      );
      q.note = z.string().min(1).parse(data["note"]);
      if (q.status === "Solicitado") q.status = "Con pregunta";
      break;
    case "send":
      requireRule(!!q && operator, "Solo Peluquería puede enviar.");
      requireRule(
        ["Solicitado", "Con pregunta"].includes(q.status),
        "Solo se envían solicitudes abiertas.",
      );
      q.items = z.array(itemSchema).min(1).parse(data["items"]);
      q.total = sum(q.items);
      q.range = [q.total, q.total];
      q.status = "Enviado";
      q.note = z.string().parse(data["note"] ?? q.note);
      q.expires = new Date(
        new Date(c.instant).getTime() + s.tariffs.expiryHours * 3600000,
      ).toISOString();
      break;
    case "arrival":
      requireRule(
        !!q && operator && q.status === "Turno reservado",
        "Se necesita un turno reservado y perfil Peluquería.",
      );
      q.items = z.array(itemSchema).min(1).parse(data["items"]);
      q.total = sum(q.items);
      q.range = [q.total, q.total];
      q.status = "Revisado en la llegada";
      q.expires = new Date(
        new Date(c.instant).getTime() + s.tariffs.expiryHours * 3600000,
      ).toISOString();
      q.note = z
        .string()
        .parse(data["note"] ?? "Revisión de llegada: pendiente de nueva aceptación.");
      break;
    case "extra": {
      requireRule(
        !!q && operator && ["Enviado", "Aceptado", "Turno reservado"].includes(q.status),
        "No se puede proponer un adicional en este estado.",
      );
      const item = itemSchema.parse(data["item"]);
      requireRule(
        ![...q.items, ...q.pending].some((x) => x.name === item.name),
        "Ese adicional ya existe.",
      );
      q.pending.push(item);
      break;
    }
    case "acceptExtra": {
      requireRule(
        !!q && role === "Cliente" && ["Enviado", "Aceptado", "Turno reservado"].includes(q.status),
        "Solo Cliente puede aceptar un adicional vigente.",
      );
      const name = z.string().parse(data["name"]),
        item = q.pending.find((x) => x.name === name);
      requireRule(!!item, "El adicional no está pendiente; no se duplicó.");
      q.items.push(item);
      q.pending = q.pending.filter((x) => x.name !== name);
      q.total = sum(q.items);
      break;
    }
    case "complete":
      requireRule(
        !!q && operator && q.status === "Turno reservado",
        "El servicio debe tener turno y última aceptación.",
      );
      q.status = "Realizado";
      effect.amount = q.total;
      effect.kind = "cierre";
      break;
    case "expire":
      requireRule(
        !!q &&
          operator &&
          ["Enviado", "Revisado en la llegada"].includes(q.status) &&
          new Date(q.expires).getTime() <= new Date(c.instant).getTime(),
        "El presupuesto todavía no venció.",
      );
      q.status = "Vencido";
      q.slotId = "";
      q.pending = [];
      break;
    case "tariffs":
      requireRule(operator, "Solo Peluquería puede editar tarifas.");
      s.tariffs = tariffSchema.parse(data["tariffs"]);
      break;
    case "propose":
      requireRule(!!q && operator, "Solo Peluquería puede proponer una revisión.");
      requireRule(
        !["Realizado", "Rechazado", "Vencido"].includes(q.status),
        "El registro está cerrado.",
      );
      s.proposals.push({
        id: c.id,
        quoteId: q.id,
        baseVersion: q.revision + 1,
        items: z.array(itemSchema).min(1).parse(data["items"]),
        reason: z.string().min(1).parse(data["reason"]),
        creator: c.actor.id,
        decision: "Pendiente",
        decider: "",
      });
      effect.kind = "propuesta";
      break;
    case "decide": {
      requireRule(role === "Revisor", "Solo Revisor puede decidir.");
      const p = s.proposals.find((x) => x.id === data["proposalId"]);
      requireRule(
        !!p && !!q && p.quoteId === q.id && p.decision === "Pendiente",
        "La propuesta no está pendiente.",
      );
      requireRule(p.creator !== c.actor.id, "No puedes aprobar tus propias propuestas.");
      requireRule(
        q.revision === p.baseVersion,
        "La propuesta parte de una revisión desactualizada.",
      );
      p.decision = data["approve"] === true ? "Aprobada" : "Rechazada";
      p.decider = c.actor.id;
      if (p.decision === "Aprobada") {
        q.items = p.items;
        q.total = sum(q.items);
        q.range = [q.total, q.total];
        q.status = "Revisado en la llegada";
        q.expires = new Date(
          new Date(c.instant).getTime() + s.tariffs.expiryHours * 3600000,
        ).toISOString();
      }
      effect.kind = "propuesta";
      break;
    }
    case "adjust":
      requireRule(role === "Auditor", "Solo Auditor puede registrar ajustes.");
      requireRule(!!q && q.status === "Realizado", "Solo se ajustan servicios realizados.");
      effect.amount = z
        .number()
        .finite()
        .refine((n) => n !== 0)
        .parse(data["amount"]);
      effect.kind = "ajuste";
      z.string().min(1).parse(data["reason"]);
      break;
    default:
      throw new Error("Comando desconocido.");
  }
  if (q) q.revision++;
  s.revision++;
  s.commands.push({ ...c, result: "aplicado" });
  s.events.push({
    id: `event-${c.id}`,
    commandId: c.id,
    entity: c.entity,
    before,
    after: q?.status ?? c.type,
    effect: effect.amount,
    reason: typeof data["reason"] === "string" ? data["reason"] : c.type,
    instant: c.instant,
    kind: effect.kind,
  });
  return snapshotSchema.parse(s);
}
export function transact(s: Snapshot, c: Command, persist: (value: string) => void): Snapshot {
  const next = transition(s, c);
  if (next !== s) persist(JSON.stringify(next));
  return next;
}
export function expireDue(s: Snapshot, now: Date): Snapshot {
  let next = s;
  for (const q of s.quotes) {
    if (
      ["Enviado", "Revisado en la llegada"].includes(q.status) &&
      new Date(q.expires).getTime() <= now.getTime()
    )
      next = transition(next, {
        id: `expire-${q.id}-${q.revision}`,
        type: "expire",
        entity: q.id,
        actor: { role: "Peluquería", id: "reloj" },
        instant: now.toISOString(),
        expected: q.revision,
        data: {},
      });
  }
  return next;
}
export function reconcile(s: Snapshot, from = "", to = "") {
  const events = s.events.filter(
    (e) =>
      ["cierre", "ajuste"].includes(e.kind) &&
      (!from || e.instant.slice(0, 10) >= from) &&
      (!to || e.instant.slice(0, 10) <= to),
  );
  const closed = events.filter((e) => e.kind === "cierre");
  const gross = closed.reduce((n, e) => n + e.effect, 0),
    adjustments = events.filter((e) => e.kind === "ajuste").reduce((n, e) => n + e.effect, 0);
  return {
    events,
    gross,
    adjustments,
    net: gross + adjustments,
    count: closed.length,
    average: closed.length ? (gross + adjustments) / closed.length : null,
  };
}
const csvCell = (v: string | number) => '"' + String(v).replace(/"/g, '""') + '"';
export function exportCsv(s: Snapshot, from = "", to = "") {
  return (
    "\uFEFF" +
    [
      ["Fecha", "Registro", "Tipo", "Motivo", "Importe"],
      ...reconcile(s, from, to).events.map((e) => [
        e.instant,
        s.quotes.find((q) => q.id === e.entity)?.code ?? e.entity,
        e.kind,
        e.reason,
        e.effect,
      ]),
    ]
      .map((row) => row.map(csvCell).join(";"))
      .join("\r\n")
  );
}
