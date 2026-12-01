// Paste your Supabase Project URL and Publishable Key. Never use Secret/service_role keys.
const SUPABASE_URL = "https://coylkoogvtkkdjinpnut.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Odn5vca8C6mz6D9_rbKmPA_tcTDENdi";
let db, profile;
const $ = id => document.getElementById(id);
document.addEventListener("DOMContentLoaded", async () => {
  const ready = SUPABASE_URL.startsWith("https://") && !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_");
  $("setupNotice").classList.toggle("hidden", ready);
  if (!ready || !window.supabase) return;
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  $("loginForm").addEventListener("submit", login);
  $("logoutBtn").addEventListener("click", logout);
  $("refreshBtn").addEventListener("click", load);
  $("playerForm").addEventListener("submit", addPlayer);
  const {data:{session}} = await db.auth.getSession();
  if (session) await enter();
});
async function login(e){e.preventDefault();$("loginMessage").textContent="Signing in…";const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error){$("loginMessage").textContent=error.message;return;}await enter();}
async function enter(){const {data:{user}}=await db.auth.getUser();const {data,error}=await db.from("profiles").select("email,role").eq("id",user.id).single();if(error||!data||!["owner","manager"].includes(data.role)){ $("loginMessage").textContent="This account is not authorized. Ask the Owner to create its profile.";await db.auth.signOut();return;}profile=data;$("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("logoutBtn").classList.remove("hidden");$("userLabel").textContent=data.email||user.email;$("roleBadge").textContent=data.role.toUpperCase();$("playerForm").classList.toggle("hidden",data.role!=="owner");await load();}
async function logout(){await db.auth.signOut();$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");$("logoutBtn").classList.add("hidden");}
async function load(){ $("dashboardMessage").textContent="Loading…";const [a,p]=await Promise.all([db.from("applications").select("*").order("created_at",{ascending:false}),db.from("players").select("*").order("created_at",{ascending:false})]);if(a.error||p.error){$("dashboardMessage").textContent=(a.error||p.error).message;return;}$("totalApps").textContent=a.data.length;$("pendingApps").textContent=a.data.filter(x=>x.status==="pending").length;$("totalPlayers").textContent=p.data.length;$("applicationsBody").innerHTML=a.data.length?a.data.map(x=>`<tr><td>${esc(x.player_name)}</td><td>${esc(x.game||"")}<br>${esc(x.ign||"")}</td><td>${esc(x.contact_email||"")}</td><td>${esc(x.status)}</td><td>${profile.role==="owner"?`<button data-id="${x.id}" data-status="accepted">Accept</button> <button data-id="${x.id}" data-status="rejected">Reject</button>`:"View only"}</td></tr>`).join(""):`<tr><td colspan="5">No applications yet</td></tr>`;$("playersBody").innerHTML=p.data.length?p.data.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.game)}</td><td>${esc(x.ign||"")}</td><td>${profile.role==="owner"?`<button data-player="${x.id}">Delete</button>`:"View only"}</td></tr>`).join(""):`<tr><td colspan="4">No players yet</td></tr>`;$("applicationsBody").querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>status(b.dataset.id,b.dataset.status));$("playersBody").querySelectorAll("[data-player]").forEach(b=>b.onclick=()=>removePlayer(b.dataset.player));$("dashboardMessage").textContent="Updated.";}
async function status(id,status){const {error}=await db.from("applications").update({status}).eq("id",id);$("dashboardMessage").textContent=error?error.message:"Application updated.";if(!error)load();}
async function addPlayer(e){e.preventDefault();const {error}=await db.from("players").insert({name:$("playerName").value.trim(),game:$("playerGame").value.trim(),ign:$("playerIgn").value.trim()||null});if(error){$("dashboardMessage").textContent=error.message;return;}e.target.reset();load();}
async function removePlayer(id){if(!confirm("Delete this player?"))return;const {error}=await db.from("players").delete().eq("id",id);$("dashboardMessage").textContent=error?error.message:"Deleted.";if(!error)load();}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
