import React,{useState} from 'react';
export default function AdminLogin({onLogin,loading,error}){
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 async function submit(e){
   e.preventDefault(); if(busy)return;
   setBusy(true);setMessage('');
   try{await onLogin(email,password);}catch(e){setMessage(e.message||'Sign-in failed.');setBusy(false);}
 }
 return <main id="main" className="cms-login">
  <section className="cms-login-visual"><div className="cms-login-visual-bg"/><div className="cms-login-brand"><a href="#/" aria-label="Climatrol home"><img className="brand-logo" src="./assets/logo-white.png" alt="Climatrol Corporation"/></a></div>
   <div className="cms-login-story"><h1>Run the website from one place.</h1><p>Products, articles, gallery, careers and every customer enquiry.</p><div className="cms-login-foot"><span>Content management</span><span>Enquiry workspace</span></div></div>
  </section>
  <section className="cms-login-panel"><div className="cms-login-inner">
   <div className="cms-login-top"><img className="cms-login-icon" src="./assets/logo-mark.png" alt="" /><a href="#/">View website</a></div>
   <h2>Welcome back</h2><p>Sign in to Climatrol Studio with your team account.</p>
   {loading?<div className="cms-connect-progress"><i/></div>:<form onSubmit={submit} className="cl-auth-form">
    <label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/>
    <label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your secure password"/>
    {(message||error)&&<p className="cl-auth-error" role="alert">{message||error}</p>}
    <button type="submit" disabled={busy} className="cms-btn primary cms-login-submit">{busy?'Signing in…':'Sign in to Climatrol Studio'}</button>
   </form>}
   <div className="cms-login-notice"><span><strong>Protected workspace</strong><br/>What you can see depends on the role set for your account.</span></div>
  </div><p className="cms-login-copyright">Climatrol Corporation</p></section>
 </main>;
}
