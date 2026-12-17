"use client";
import { useState } from "react";

export default function LoginForm() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const r = await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || "Connexion refusée.");
      window.location.href="/admin";
    } catch(err) { setError(err instanceof Error ? err.message : "Erreur de connexion."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} style={{display:"grid",gap:14}}>
    <label style={{fontWeight:700,fontSize:13}}>Adresse administrateur<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} style={field}/></label>
    <label style={{fontWeight:700,fontSize:13}}>Mot de passe<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} style={field}/></label>
    {error && <p role="alert" style={{color:"#b83a31",fontSize:13}}>{error}</p>}
    <button className="btn" disabled={busy}>{busy?"Connexion…":"Se connecter"}</button>
  </form>;
}
const field:React.CSSProperties={display:"block",width:"100%",padding:13,border:"1px solid #e8e8dc",borderRadius:9,marginTop:7};
