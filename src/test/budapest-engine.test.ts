import { describe, it, expect } from "vitest";
import {
  seed,
  transition,
  transact,
  estimate,
  sum,
  slotsFor,
  occupancy,
  expireDue,
  readSnapshot,
  reconcile,
  exportCsv,
  type Command,
  type Snapshot,
  type Dog,
  type Role,
} from "@/lib/budapest/engine";
const NOW = new Date("2026-11-28T11:23:00Z");
function command(
  s: Snapshot,
  type: string,
  entity = "q1",
  data: Record<string, unknown> = {},
  role: Role = "Cliente",
  id = "test",
): Command {
  return {
    id,
    type,
    entity,
    data,
    actor: {
      role,
      id:
        role === "Cliente"
          ? "lucia"
          : role === "Peluquería"
            ? "operacion"
            : role === "Revisor"
              ? "revisor"
              : "auditor",
    },
    instant: NOW.toISOString(),
    expected: s.quotes.find((q) => q.id === entity)?.revision ?? s.revision,
  };
}
function dog(s: Snapshot): Dog {
  const d = s.dogs[0];
  if (!d) throw new Error("Missing fixture");
  return { ...d, hair: "corto", coat: "sin nudos", temperament: "tranquilo" };
}
describe("Tarifas proporcionadas", () => {
  for (const [size, bath, cut] of [
    ["chico", 20000, 27000],
    ["mediano", 28000, 35000],
    ["grande", 36000, 45000],
    ["gigante", 46000, 58000],
  ] as const) {
    it(`baño ${size} = ${bath}`, () => {
      const s = seed(NOW);
      expect(sum(estimate({ ...dog(s), size }, "Baño", false, s.tariffs))).toBe(bath);
    });
    it(`baño y corte ${size} = ${cut}`, () => {
      const s = seed(NOW);
      expect(sum(estimate({ ...dog(s), size }, "Baño y corte", false, s.tariffs))).toBe(cut);
    });
  }
  it("nudos leves agrega 5000", () => {
    const s = seed(NOW);
    expect(
      sum(estimate({ ...dog(s), size: "chico", coat: "leves" }, "Baño", false, s.tariffs)),
    ).toBe(25000);
  });
  it("apelmazado agrega 12000", () => {
    const s = seed(NOW);
    expect(
      sum(estimate({ ...dog(s), size: "chico", coat: "apelmazado" }, "Baño", false, s.tariffs)),
    ).toBe(32000);
  });
  it("doble agrega 10000", () => {
    const s = seed(NOW);
    expect(
      sum(estimate({ ...dog(s), size: "chico", hair: "doble" }, "Baño", false, s.tariffs)),
    ).toBe(30000);
  });
  it("nervioso agrega 4000", () => {
    const s = seed(NOW);
    expect(
      sum(
        estimate({ ...dog(s), size: "chico", temperament: "nervioso" }, "Baño", false, s.tariffs),
      ),
    ).toBe(24000);
  });
  it("uñas solo sin baño cuesta 2500, sin recargos", () => {
    const s = seed(NOW);
    expect(sum(estimate(dog(s), "Corte de uñas", true, s.tariffs))).toBe(2500);
  });
});
describe("Presupuestos y permisos", () => {
  it("caso 54000 enviado y 49000 tras quitar nudos", () => {
    let s = seed(NOW);
    expect(s.quotes.find((q) => q.id === "q1")?.total).toBe(54000);
    s = transition(s, command(s, "decide", "q1", { proposalId: "p1", approve: true }, "Revisor"));
    expect(s.quotes.find((q) => q.id === "q1")?.total).toBe(49000);
    expect(s.quotes.find((q) => q.id === "q1")?.status).toBe("Revisado en la llegada");
  });
  it("enviado desglosa y suma coincide", () => {
    let s = seed(NOW);
    s = transition(
      s,
      command(
        s,
        "send",
        "q3",
        {
          items: [
            { name: "Baño y corte", amount: 35000 },
            { name: "Deslanado", amount: 10000 },
          ],
        },
        "Peluquería",
      ),
    );
    const q = s.quotes.find((q) => q.id === "q3");
    expect(q?.total).toBe(45000);
    expect(q?.total).toBe(sum(q?.items ?? []));
  });
  it("no reserva antes de aceptar", () => {
    const s = seed(NOW);
    expect(() => transition(s, command(s, "book", "q1", { slotId: "2026-11-30|11:00" }))).toThrow(
      "Acepta",
    );
    expect(s.quotes.find((q) => q.id === "q1")?.status).toBe("Enviado");
  });
  it("aceptar permite reserva y rechazar libera", () => {
    let s = seed(NOW);
    s = transition(s, command(s, "accept"));
    s = transition(s, command(s, "book", "q1", { slotId: "2026-11-30|11:00" }, "Cliente", "book"));
    expect(occupancy(s, "2026-11-30|11:00")).toBe(1);
    s = transition(s, command(s, "reject", "q1", {}, "Cliente", "reject"));
    expect(occupancy(s, "2026-11-30|11:00")).toBe(0);
  });
  it("2 puestos ocupados bloquean la franja", () => {
    let s = seed(NOW);
    expect(occupancy(s, "2026-11-30|09:30")).toBe(2);
    s = transition(s, command(s, "accept"));
    expect(() =>
      transition(s, command(s, "book", "q1", { slotId: "2026-11-30|09:30" }, "Cliente", "book")),
    ).toThrow("2 puestos");
  });
  it("horarios de 90 minutos y domingo cerrado", () => {
    expect(slotsFor("2026-11-30")).toHaveLength(7);
    expect(slotsFor("2026-11-30").at(-1)).toBe("2026-11-30|18:30");
    expect(slotsFor("2026-11-28")).toEqual(["2026-11-28|09:30", "2026-11-28|11:00"]);
    expect(slotsFor("2026-11-29")).toEqual([]);
  });
  it("vencimiento a 72 horas y no acepta", () => {
    const s = seed(NOW);
    const expired = expireDue(s, new Date(NOW.getTime() + 72 * 3600000));
    expect(expired.quotes.find((q) => q.id === "q1")?.status).toBe("Vencido");
    expect(() => transition(expired, command(expired, "accept"))).toThrow("no está disponible");
  });
  it("vencimiento editable se aplica al envío", () => {
    let s = seed(NOW);
    s = transition(
      s,
      command(
        s,
        "tariffs",
        "tariffs",
        { tariffs: { ...s.tariffs, expiryHours: 24 } },
        "Peluquería",
      ),
    );
    s = transition(
      s,
      command(s, "send", "q3", { items: [{ name: "Baño", amount: 20000 }] }, "Peluquería", "send"),
    );
    expect(s.quotes.find((q) => q.id === "q3")?.expires).toBe("2026-11-29T11:23:00.000Z");
  });
  it("llegada espera nueva aceptación antes del cierre", () => {
    let s = seed(NOW);
    s = transition(
      s,
      command(s, "arrival", "q2", { items: [{ name: "Baño", amount: 20000 }] }, "Peluquería"),
    );
    expect(s.quotes.find((q) => q.id === "q2")?.status).toBe("Revisado en la llegada");
    expect(s.quotes.find((q) => q.id === "q2")?.slotId).toBe("2026-11-30|09:30");
    expect(() => transition(s, command(s, "complete", "q2", {}, "Peluquería", "close"))).toThrow(
      "última aceptación",
    );
    s = transition(s, command(s, "accept", "q2", {}, "Cliente", "accept"));
    expect(s.quotes.find((q) => q.id === "q2")?.status).toBe("Turno reservado");
  });
  it("cliente no opera perros ajenos", () => {
    const s = seed(NOW);
    expect(() => transition(s, command(s, "reject", "q4"))).toThrow("no pertenece");
    expect(() =>
      transition(
        s,
        command(s, "request", "new", { dogId: "d4", service: "Baño", coat: "sin nudos" }),
      ),
    ).toThrow("no pertenece");
  });
  it("adicional pendiente no se cobra y aceptar no duplica", () => {
    let s = seed(NOW);
    s = transition(
      s,
      command(s, "extra", "q1", { item: { name: "Uñas", amount: 2500 } }, "Peluquería"),
    );
    expect(s.quotes.find((q) => q.id === "q1")?.total).toBe(54000);
    s = transition(s, command(s, "acceptExtra", "q1", { name: "Uñas" }, "Cliente", "extra"));
    expect(s.quotes.find((q) => q.id === "q1")?.total).toBe(56500);
    expect(() =>
      transition(s, command(s, "acceptExtra", "q1", { name: "Uñas" }, "Cliente", "extra2")),
    ).toThrow("no está pendiente");
  });
  it("solo Revisor decide", () => {
    const s = seed(NOW);
    for (const role of ["Cliente", "Peluquería", "Auditor"] as const)
      expect(() =>
        transition(s, command(s, "decide", "q1", { proposalId: "p1", approve: true }, role)),
      ).toThrow("Solo Revisor");
  });
  it("Revisor no aprueba propuestas propias", () => {
    const s = seed(NOW);
    const p = s.proposals[0];
    if (!p) throw new Error("fixture");
    p.creator = "revisor";
    expect(() =>
      transition(s, command(s, "decide", "q1", { proposalId: "p1", approve: true }, "Revisor")),
    ).toThrow("propias");
  });
  it("solo Auditor registra ajustes", () => {
    const s = seed(NOW);
    expect(() =>
      transition(
        s,
        command(s, "adjust", "q5", { amount: -5000, reason: "Devolución" }, "Peluquería"),
      ),
    ).toThrow("Solo Auditor");
  });
  it("Auditor no edita tarifas", () => {
    const s = seed(NOW);
    expect(() =>
      transition(s, command(s, "tariffs", "tariffs", { tariffs: s.tariffs }, "Auditor")),
    ).toThrow("Solo Peluquería");
  });
});
describe("Integridad local", () => {
  it("mismo id y datos tiene un único efecto", () => {
    const s = seed(NOW);
    const c = command(s, "accept");
    const next = transition(s, c);
    expect(transition(next, c)).toBe(next);
    expect(next.events.filter((e) => e.commandId === c.id)).toHaveLength(1);
  });
  it("mismo id y datos distintos no escribe", () => {
    const s = seed(NOW),
      c = command(s, "accept");
    const next = transition(s, c);
    let writes = 0;
    expect(() => transact(next, { ...c, data: { changed: true } }, () => writes++)).toThrow(
      "datos distintos",
    );
    expect(writes).toBe(0);
  });
  it("revisión desactualizada conserva estado", () => {
    const s = seed(NOW);
    expect(() => transition(s, { ...command(s, "accept"), expected: 0 })).toThrow(
      "Revisión desactualizada",
    );
    expect(s.quotes.find((q) => q.id === "q1")?.status).toBe("Enviado");
  });
  it("fallo al guardar conserva estado", () => {
    const s = seed(NOW);
    expect(() =>
      transact(s, command(s, "accept"), () => {
        throw new Error("Cuota agotada");
      }),
    ).toThrow("Cuota agotada");
    expect(s.quotes.find((q) => q.id === "q1")?.status).toBe("Enviado");
    expect(s.commands).toHaveLength(6);
  });
  it("guardar sucede antes del retorno de éxito", () => {
    const s = seed(NOW);
    let saved = "";
    const next = transact(s, command(s, "accept"), (v) => (saved = v));
    expect(readSnapshot(saved)).toEqual(next);
  });
  it("copia inválida no restaura parcialmente", () => {
    const s = seed(NOW);
    const invalid = { ...s, quotes: [{ ...s.quotes[0], total: 3 }] };
    expect(() => readSnapshot(JSON.stringify(invalid))).toThrow();
    expect(s.quotes.find((q) => q.id === "q1")?.total).toBe(54000);
  });
  it("migración v1 a v2 preserva ids", () => {
    const s = seed(NOW);
    const next = readSnapshot(JSON.stringify({ ...s, schemaVersion: 1 }));
    expect(next.schemaVersion).toBe(2);
    expect(next.dogs.map((x) => x.id)).toEqual(s.dogs.map((x) => x.id));
    expect(next.quotes.map((x) => x.id)).toEqual(s.quotes.map((x) => x.id));
  });
  it("conciliación y CSV derivan los mismos registros", () => {
    const s = seed(NOW),
      r = reconcile(s);
    expect(r.gross).toBe(49000);
    expect(r.adjustments).toBe(-5000);
    expect(r.net).toBe(44000);
    expect(r.count).toBe(1);
    expect(exportCsv(s)).toContain('"49000"');
    expect(exportCsv(s)).toContain('"-5000"');
  });
  it("sin denominador muestra null y no 0%", () => {
    const s = seed(NOW);
    const r = reconcile(s, "2027-01-01");
    expect(r.average).toBeNull();
    expect(r.events).toEqual([]);
    expect(exportCsv(s, "2027-01-01").split("\r\n")).toHaveLength(1);
  });
});
