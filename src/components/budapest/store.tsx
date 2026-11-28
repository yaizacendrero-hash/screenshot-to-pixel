import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import {
  seed,
  readSnapshot,
  transact,
  expireDue,
  STORAGE_KEY,
  PROFILE_KEY,
  roles,
  type Snapshot,
  type Role,
  type Command,
} from "@/lib/budapest/engine";
interface Store {
  state: Snapshot;
  role: Role;
  setRole: (r: Role) => void;
  ready: boolean;
  error: string;
  message: string;
  clear: () => void;
  run: (type: string, entity: string, data?: Record<string, unknown>) => boolean;
  restore: (raw: string) => boolean;
}
const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Snapshot>(() => seed(new Date("2026-11-28T11:23:00Z")));
  const [role, setRoleState] = useState<Role>("Cliente");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const s = expireDue(raw ? readSnapshot(raw) : seed(), new Date());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      setState(s);
      const p = localStorage.getItem(PROFILE_KEY);
      if (roles.some((r) => r === p)) setRoleState(p as Role);
    } catch {
      setError(
        "No se pudo leer o guardar la copia local. Tus datos guardados no se sobrescribieron.",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timer = setInterval(() => {
      try {
        const fresh = localStorage.getItem(STORAGE_KEY);
        if (!fresh) return;
        const s = readSnapshot(fresh),
          next = expireDue(s, new Date());
        if (next !== s) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          setState(next);
        }
      } catch {
        setError("No se pudo guardar el vencimiento; no se modificó el estado.");
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [ready]);
  const run = useCallback(
    (type: string, entity: string, data: Record<string, unknown> = {}) => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const disk = raw ? readSnapshot(raw) : state;
        if (disk.revision !== state.revision) {
          setState(disk);
          throw new Error(
            "La copia cambió en otra pestaña. Se actualizaron los datos; revisa tu borrador antes de reintentar.",
          );
        }
        const q = state.quotes.find((x) => x.id === entity);
        const c: Command = {
          id: crypto.randomUUID(),
          type,
          entity,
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
          instant: new Date().toISOString(),
          expected: q?.revision ?? state.revision,
          data,
        };
        const next = transact(state, c, (v) => localStorage.setItem(STORAGE_KEY, v));
        setState(next);
        setError("");
        setMessage("Cambios guardados.");
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo guardar. El borrador se conserva.");
        setMessage("");
        return false;
      }
    },
    [state, role],
  );
  const setRole = (r: Role) => {
    try {
      localStorage.setItem(PROFILE_KEY, r);
      setRoleState(r);
      setError("");
      setMessage("");
    } catch {
      setError("No se pudo guardar el perfil.");
    }
  };
  const restore = (raw: string) => {
    try {
      if (role !== "Peluquería") throw new Error("Solo Peluquería puede restaurar una copia.");
      const next = readSnapshot(raw);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setState(next);
      setMessage("Copia restaurada completa.");
      setError("");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Copia inválida.");
      return false;
    }
  };
  return (
    <Context.Provider
      value={{
        state,
        role,
        setRole,
        ready,
        error,
        message,
        clear: () => {
          setError("");
          setMessage("");
        },
        run,
        restore,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDemo() {
  const c = useContext(Context);
  if (!c) throw new Error("Falta DemoProvider");
  return c;
}
