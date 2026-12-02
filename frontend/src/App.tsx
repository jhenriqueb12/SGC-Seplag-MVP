import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
type Contract = { id: string; number: string; processNumber: string; object: string; supplier: string; status: string };
type User = { name: string; role: string; sector?: string | null };

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("sgc_token") || "");
  const [user, setUser] = useState<User | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function request(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
    if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.message || "Falha na requisição"); }
    return response.status === 204 ? null : response.json();
  }
  async function load() {
    const [me, rows] = await Promise.all([request("/auth/me"), request("/contracts")]);
    setUser({ name: me.name, role: me.role, sector: me.sector?.name });
    setContracts(rows);
  }
  useEffect(() => {
    if (token) load().catch(e => { setError(e.message); localStorage.removeItem("sgc_token"); setToken(""); });
  }, [token]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    try {
      const response = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Falha no login");
      localStorage.setItem("sgc_token", result.token); setToken(result.token);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function createContract(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    try {
      await request("/contracts", { method: "POST", body: JSON.stringify({ number: form.get("number"), processNumber: form.get("processNumber"), object: form.get("object"), supplier: form.get("supplier"), sectorId: form.get("sectorId") || undefined }) });
      e.currentTarget.reset(); await load();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem("sgc_token"); setToken(""); setUser(null); setContracts([]); }

  if (!token) return <main className="login"><form className="panel" onSubmit={login}><div className="eyebrow">SEPLAG • SAD</div><h1>Sistema de Gestão de Contratos</h1><p>Acesse sua área de trabalho.</p><label>E-mail<input name="email" type="email" required placeholder="seu.email@orgao.gov.br" /></label><label>Senha<input name="password" type="password" required /></label>{error && <p className="error">{error}</p>}<button disabled={busy}>{busy ? "Entrando..." : "Entrar"}</button><small>Ambiente de demonstração: admin@sgc.local / Admin@123456</small></form></main>;

  return <main className="layout"><header><div><div className="eyebrow">SEPLAG • SAD</div><h1>Gestão de Contratos</h1></div><div className="profile"><span>{user?.name} · {user?.role}</span><button className="secondary" onClick={logout}>Sair</button></div></header>
    {error && <p className="error">{error}</p>}
    <section className="stats"><article><span>Contratos cadastrados</span><strong>{contracts.length}</strong></article><article><span>Vigentes</span><strong>{contracts.filter(c => c.status === "VIGENTE").length}</strong></article><article><span>Setor</span><strong>{user?.sector || "Todos"}</strong></article></section>
    {user?.role !== "CONSULTA" && <form className="panel form-grid" onSubmit={createContract}><h2>Novo contrato</h2><label>Número<input name="number" required /></label><label>Processo<input name="processNumber" required /></label><label>Objeto<input name="object" required /></label><label>Fornecedor<input name="supplier" required /></label>{user?.role === "ADMIN" && <label>ID do setor<input name="sectorId" placeholder="ID do setor" required /></label>}<button disabled={busy}>Cadastrar contrato</button></form>}
    <section className="panel"><h2>Contratos</h2>{contracts.length === 0 ? <p>Nenhum contrato cadastrado.</p> : <div className="table-wrap"><table><thead><tr><th>Número</th><th>Processo</th><th>Objeto</th><th>Fornecedor</th><th>Status</th></tr></thead><tbody>{contracts.map(c => <tr key={c.id}><td>{c.number}</td><td>{c.processNumber}</td><td>{c.object}</td><td>{c.supplier}</td><td><span className="status">{c.status}</span></td></tr>)}</tbody></table></div>}</section>
  </main>;
}
