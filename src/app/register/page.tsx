"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const r=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password})});const d=await r.json();setBusy(false);if(!r.ok){setError(d.error||"Registration failed");return;}router.push("/");router.refresh();}
  return <div className="form-card"><div className="eyebrow">Join NOVA</div><h1>Create account</h1><p className="muted">A few details and you're ready to shop.</p><form onSubmit={submit}><div className="field"><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} required minLength={2}/></div><div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div><div className="field"><label>Password (minimum 8 characters)</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8}/></div>{error&&<p className="error">{error}</p>}<button className="primary wide" disabled={busy}>{busy?"Creating...":"Create account"}</button></form><p className="muted">Already registered? <Link href="/login">Sign in</Link></p></div>;
}
