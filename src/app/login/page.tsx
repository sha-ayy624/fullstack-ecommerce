"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const d=await r.json();setBusy(false);if(!r.ok){setError(d.error||"Login failed");return;}router.push("/");router.refresh();}
  return <div className="form-card"><div className="eyebrow">Welcome back</div><h1>Sign in</h1><p className="muted">Access your NOVA account.</p><form onSubmit={submit}><div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div><div className="field"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>{error&&<p className="error">{error}</p>}<button className="primary wide" disabled={busy}>{busy?"Signing in...":"Sign in"}</button></form><p className="muted">New here? <Link href="/register">Create an account</Link></p></div>;
}
