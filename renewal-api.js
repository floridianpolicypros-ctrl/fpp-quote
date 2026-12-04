
// ---- Renewal quote page API (appended to worker by build.js) ----
const RN_NTFY = "https://ntfy.sh/fpp-quotes-ovsjc7k2m9";
const RN_MAX_FAILS = 10; // failed code lookups per IP per hour

function rnNorm(s){ return String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,40); }
async function rnIp(request){
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("fpp-rn|"+ip));
  return Array.from(new Uint8Array(h)).slice(0,10).map(b=>b.toString(16).padStart(2,"0")).join("");
}
function rnToday(){ return new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"}); }
function rnEsc(s){ return String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

async function rnAlert(env, subject, html, attachments){
  const jobs = [];
  if (env.RESEND_API_KEY) {
    const body = { from: FROM, to: [RECIPIENT], subject, html };
    if (attachments && attachments.length) body.attachments = attachments;
    jobs.push(fetch("https://api.resend.com/emails",{method:"POST",
      headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
      body: JSON.stringify(body)}).catch(()=>{}));
  }
  // ntfy topics are public: send no names, phones or addresses there
  jobs.push(fetch(RN_NTFY,{method:"POST",signal:AbortSignal.timeout(3000),
    headers:{"Title":"Renewal page: "+subject.split(":")[0]},
    body:"Check your email for details."}).catch(()=>{}));
  await Promise.all(jobs);
}

async function rnSms(env, text){
  if (!env.RESEND_API_KEY) return;
  try { await fetch("https://api.resend.com/emails",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
    body: JSON.stringify({ from: FROM, to: ["fppquotes.9uzusn@zapiermail.com"], subject: String(text).slice(0,150), text: "Renewal page alert. Full details in your email." })}); } catch(e){}
}
function rnMoney(n){ const v=Number(n); return isNaN(v)||n===null||n===""?rnEsc(n==null?"":n):"$"+v.toLocaleString("en-US",{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}); }
const RN_ROWS=[["Annual premium","annual"],["Dwelling","dwelling"],["Other structures","other"],["Personal property","pp"],["Loss of use","lou"],["Liability","liability"],["Hurricane deductible","hurr_ded"],["All other perils deductible","aop_ded"],["Ordinance or law","ordinance"],["Water backup","water_backup"]];
function rnQuoteTable(quotes, mine){
  const qs=(quotes||[]).slice().sort((a,b)=>Number(a.annual)-Number(b.annual));
  let h='<table cellpadding="5" style="border-collapse:collapse;font-size:13px"><tr><th align="left">Coverage</th>'+qs.map(q=>'<th align="left">'+rnEsc(q.carrier)+'</th>').join("")+(mine?'<th align="left">Their current (AI read)</th>':'')+'</tr>';
  for (const [lab,k] of RN_ROWS){
    h+='<tr><td>'+lab+'</td>'+qs.map(q=>'<td>'+(typeof q[k]==="number"?rnMoney(q[k]):rnEsc(q[k]||"None"))+'</td>').join("")+(mine?'<td>'+(mine[k]==null?'<i>not found</i>':(typeof mine[k]==="number"?rnMoney(mine[k]):rnEsc(mine[k])))+'</td>':'')+'</tr>';
  }
  return h+'</table>';
}
async function rnHistory(env, code){
  const ev = await env.RENEWAL_DB.prepare("SELECT type, detail, at FROM events WHERE code=? ORDER BY at DESC LIMIT 20").bind(code).all();
  const rows = (ev.results||[]);
  const views = rows.filter(r=>r.type==="view").length;
  const cmp = rows.find(r=>r.type==="compare");
  return "Page views (recent): "+views+(cmp?"<br>Renewal price they typed: <b>$"+rnEsc(String(cmp.detail).split(" | ")[0])+"</b> ("+rnEsc(cmp.at)+" UTC)":"<br>Renewal price typed: none yet");
}

async function rnReadDec(env, files){
  if (!env.ANTHROPIC_API_KEY) return { error: "no key" };
  const content = [];
  for (const f of files) {
    const b = String(f.b64||""), t = String(f.type||"").toLowerCase(), n = String(f.name||"").toLowerCase();
    if (t.includes("pdf") || n.endsWith(".pdf")) content.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:b}});
    else if (/^image\/(jpeg|png|gif|webp)$/.test(t)) content.push({type:"image",source:{type:"base64",media_type:t,data:b}});
  }
  if (!content.length) return { error: "unsupported file type" };
  content.push({type:"text",text:"Read this homeowners insurance declarations page and return ONLY a JSON object, no other text, with these keys:\n"+
    "is_dec_page (true/false), carrier (string), form (e.g. HO-3), policy_start (YYYY-MM-DD), policy_end (YYYY-MM-DD), "+
    "annual (number: total annual premium including fees and surcharges as shown), dwelling, other, pp, lou, liability (numbers, Coverage A-E limits in dollars), "+
    "hurr_ded (string, e.g. \"2% ($7,000)\" or \"$2,500\"), hurr_pct (number, the hurricane deductible percent, or null if a flat dollar amount), "+
    "aop_ded (number, all other perils deductible in dollars), ordinance (string, e.g. \"25%\"), water_backup (number in dollars, 0 if excluded/not shown as purchased), "+
    "roof (string: \"replacement cost\", \"actual cash value\" or null), notes (array of up to 4 short strings on other coverages or exclusions that matter for a comparison).\n"+
    "Use null for anything not clearly visible. Never guess. Do not include names, addresses, policy numbers or mortgage company details."});
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal:AbortSignal.timeout(90000),
      headers:{"content-type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
      body: JSON.stringify({model:"claude-sonnet-5",max_tokens:1500,messages:[{role:"user",content}]})});
    const out = await r.json();
    if (out.error) return { error: out.error.message||"api error" };
    const txt = (out.content||[]).map(c=>c.text||"").join("");
    const m = txt.match(/\{[\s\S]*\}/); if (!m) return { error: "no json" };
    const d = JSON.parse(m[0]);
    const num = v => (v===null||v===undefined||v==="")?null:(isNaN(Number(String(v).replace(/[$,%\s]/g,"")))?null:Number(String(v).replace(/[$,%\s]/g,"")));
    const clean = { is_dec_page: !!d.is_dec_page, carrier: d.carrier?String(d.carrier).slice(0,80):null, form: d.form?String(d.form).slice(0,20):null,
      policy_start: d.policy_start||null, policy_end: d.policy_end||null,
      annual: num(d.annual), dwelling: num(d.dwelling), other: num(d.other), pp: num(d.pp), lou: num(d.lou), liability: num(d.liability),
      hurr_ded: d.hurr_ded?String(d.hurr_ded).slice(0,40):null, hurr_pct: num(d.hurr_pct), aop_ded: num(d.aop_ded),
      ordinance: d.ordinance?String(d.ordinance).slice(0,20):null, water_backup: num(d.water_backup), roof: d.roof?String(d.roof).slice(0,30):null,
      notes: Array.isArray(d.notes)?d.notes.slice(0,4).map(x=>String(x).slice(0,160)):[] };
    return { dec: clean };
  } catch(e){ return { error: String(e).slice(0,160) }; }
}

async function rnLookup(request, env, ctx){
  if (request.method !== "POST") return j({ok:false,error:"Method not allowed"},405);
  if (!env.RENEWAL_DB) return j({ok:false,error:"Service not ready. Please call or text 561-777-0777."},503);
  let body = {}; try { body = await request.json(); } catch(e){}
  const code = rnNorm(body.code);
  const ip = await rnIp(request);
  const hour = new Date().toISOString().slice(0,13);
  const att = await env.RENEWAL_DB.prepare("SELECT n FROM attempts WHERE ip=? AND hour=?").bind(ip,hour).first();
  if (att && att.n >= RN_MAX_FAILS) return j({ok:false,error:"Too many tries. Please wait an hour, or call or text 561-777-0777."},429);
  const row = code.length >= 4 ? await env.RENEWAL_DB.prepare("SELECT code, client, data, valid_thru, status, first_view, views FROM quotes WHERE code=?").bind(code).first() : null;
  if (!row || row.status === "off") {
    await env.RENEWAL_DB.prepare("INSERT INTO attempts (ip,hour,n) VALUES (?,?,1) ON CONFLICT(ip,hour) DO UPDATE SET n=n+1").bind(ip,hour).run();
    return j({ok:false,error:"We couldn't find that code. It's your last name plus your house number, for example SMITH123. Or call or text 561-777-0777."},404);
  }
  let data = {}; try { data = JSON.parse(row.data); } catch(e){}
  const expired = !!(row.valid_thru && row.valid_thru < rnToday());
  const first = !row.first_view;
  ctx.waitUntil((async()=>{
    await env.RENEWAL_DB.batch([
      env.RENEWAL_DB.prepare("UPDATE quotes SET views=views+1, first_view=COALESCE(first_view, CURRENT_TIMESTAMP) WHERE code=?").bind(code),
      env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"view",expired?"expired":"")
    ]);
    if (first) await rnAlert(env, "Renewal page opened: "+(row.client||code),
      "<b>"+rnEsc(row.client||"")+"</b> ("+rnEsc(code)+") just opened their renewal quotes for "+rnEsc(data.street||"")+".<br>"+
      (expired?"Note: their quotes have expired.<br>":"")+"Good time for a follow-up. No action was requested yet.");
  })());
  // Never send the client's name or contact data to the page
  delete data.client; delete data.mailing; delete data.email; delete data.phone;
  return j({ok:true, data, expired});
}

async function rnAction(request, env, ctx){
  if (request.method !== "POST") return j({ok:false,error:"Method not allowed"},405);
  if (!env.RENEWAL_DB) return j({ok:false,error:"Service not ready."},503);
  let body = {}; try { body = await request.json(); } catch(e){ return j({ok:false,error:"Bad request"},400); }
  const code = rnNorm(body.code);
  const row = await env.RENEWAL_DB.prepare("SELECT client, data FROM quotes WHERE code=? AND status!='off'").bind(code).first();
  if (!row) return j({ok:false,error:"Session expired. Please re-enter your code."},404);
  let data = {}; try { data = JSON.parse(row.data); } catch(e){}
  const who = rnEsc(row.client||code), addr = rnEsc(data.street||"");
  const recent = await env.RENEWAL_DB.prepare("SELECT COUNT(*) AS n FROM events WHERE code=? AND type!='view' AND at > datetime('now','-1 hour')").bind(code).first();
  if (recent && recent.n >= 6) return j({ok:false,error:"Already received. I'll be in touch shortly, or call or text 561-777-0777."},429);

  if (body.type === "bind") {
    const phone = String(body.phone||"").slice(0,30), choice = String(body.choice||"").slice(0,120), when = String(body.besttime||"").slice(0,30);
    if (phone.replace(/\D/g,"").length < 10) return j({ok:false,error:"Please enter a 10-digit phone number."},400);
    await env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"bind",choice+" | "+phone+" | "+when).run();
    const hist = await rnHistory(env, code);
    await rnAlert(env, "START QUOTE: "+(row.client||code)+" - "+choice,
      "<b>"+who+"</b> ("+rnEsc(code)+") wants to start with a quote on <b>"+addr+"</b>.<br><br>"+
      "Quote picked: <b>"+rnEsc(choice)+"</b><br>Phone: <b><a href=\"tel:"+rnEsc(phone.replace(/[^\d+]/g,""))+"\">"+rnEsc(phone)+"</a></b><br>Best time: <b>"+rnEsc(when)+"</b><br>"+
      "Renewal date: "+rnEsc(data.renewal||"")+" | Quotes good through: "+rnEsc(data.valid_thru||"")+" | Quoted: "+rnEsc(data.quote_date||"")+"<br>"+hist+"<br><br>"+
      rnQuoteTable(data.quotes)+"<br>Next: call to confirm details (marital status, mortgagee, roof/updates), then bind. Update EZLynx and the Renewal Pipeline workbook.");
    await rnSms(env, "START QUOTE "+(row.client||code)+": "+choice+" | call "+phone+" | "+when);
    return j({ok:true});
  }
  if (body.type === "customize") {
    const phone = String(body.phone||"").slice(0,30), when = String(body.besttime||"").slice(0,30);
    const changes = (Array.isArray(body.changes)?body.changes:[]).slice(0,10).map(x=>String(x).slice(0,80));
    const notes = String(body.notes||"").slice(0,800);
    if (phone.replace(/\D/g,"").length < 10) return j({ok:false,error:"Please enter a 10-digit phone number."},400);
    if (!changes.length && !notes.trim()) return j({ok:false,error:"Pick at least one change or add a note."},400);
    await env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"customize",changes.join(", ")+" | "+notes.slice(0,200)+" | "+phone+" | "+when).run();
    const hist = await rnHistory(env, code);
    await rnAlert(env, "CHANGE REQUEST: "+(row.client||code),
      "<b>"+who+"</b> ("+rnEsc(code)+") wants a quote changed for <b>"+addr+"</b>.<br><br>"+
      "Changes: <b>"+(changes.length?changes.map(rnEsc).join("; "):"(see note)")+"</b><br>Note: "+rnEsc(notes||"none")+"<br>"+
      "Phone: <b><a href=\"tel:"+rnEsc(phone.replace(/[^\d+]/g,""))+"\">"+rnEsc(phone)+"</a></b><br>Best time: <b>"+rnEsc(when)+"</b><br>"+
      "Renewal date: "+rnEsc(data.renewal||"")+" | Quotes good through: "+rnEsc(data.valid_thru||"")+"<br>"+hist+"<br><br>"+
      rnQuoteTable(data.quotes)+"<br>Next: re-rate with the changes, update the page record, then call.");
    await rnSms(env, "CHANGE REQUEST "+(row.client||code)+": "+(changes.join(", ")||"see note").slice(0,70)+" | call "+phone);
    return j({ok:true});
  }
  if (body.type === "compare") {
    const amt = Number(body.amount);
    if (!(amt >= 300 && amt <= 100000)) return j({ok:false,error:"Bad amount"},400);
    const qs = (data.quotes||[]).map(q=>Number(q.annual)).filter(n=>n>0).sort((a,b)=>a-b);
    const best = qs[0]||0, diff = Math.round((amt-best)*100)/100;
    await env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"compare",amt.toFixed(2)+" | diff "+diff.toFixed(2)).run();
    await rnAlert(env, "Renewal price entered: "+(row.client||code)+" $"+amt.toFixed(2),
      "<b>"+who+"</b> ("+rnEsc(code)+") typed their current renewal premium for "+addr+": <b>$"+amt.toFixed(2)+"</b>.<br>"+
      "Lowest quote: $"+best.toFixed(2)+". Difference: <b>$"+diff.toFixed(2)+"</b> "+(diff>0?"(their renewal is higher)":"(their renewal is lower or equal)")+".<br>"+
      "Price only; coverage not compared yet. Log it in the Renewal Pipeline workbook.");
    return j({ok:true});
  }
  if (body.type === "checkup") {
    const contact = String(body.contact||"").slice(0,120);
    const files = Array.isArray(body.files) ? body.files.slice(0,4) : [];
    if (!files.length) return j({ok:false,error:"Please choose your declarations page."},400);
    let total = 0; const att = [];
    for (const f of files) {
      const b = String(f.b64||""); total += b.length*0.75;
      const name = String(f.name||"dec-page").replace(/[^\w.\- ]/g,"_").slice(0,80);
      if (!/\.(pdf|jpe?g|png|heic|heif|webp|gif|tiff?)$/i.test(name)) return j({ok:false,error:"Please send a PDF or a photo."},400);
      att.push({ filename: code+" - "+name, content: b });
    }
    if (total > 20*1024*1024) return j({ok:false,error:"Those files are too large. Try a photo of the page."},413);
    const ai = await rnReadDec(env, files);
    const dec = ai.dec && ai.dec.is_dec_page ? ai.dec : null;
    await env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"checkup",contact+" | "+files.length+" file(s) | "+(dec?("AI read: $"+(dec.annual||"?")+" "+(dec.carrier||"")):("AI: "+(ai.error||"not a dec page")))).run();
    await rnAlert(env, "DEC PAGE (apples to apples): "+(row.client||code)+(dec&&dec.annual?" - current $"+dec.annual:""),
      "<b>"+who+"</b> ("+rnEsc(code)+") uploaded their current declarations page for <b>"+addr+"</b>.<br>Send results to: <b>"+rnEsc(contact)+"</b><br>"+
      (dec?"The client was shown this automatic comparison, labeled as a draft you will confirm. <b>Check every number against the attached page.</b><br><br>"+rnQuoteTable(data.quotes, dec)+
        "<br>Their carrier: "+rnEsc(dec.carrier||"?")+" | Policy period: "+rnEsc((dec.policy_start||"?")+" to "+(dec.policy_end||"?"))+" | Roof: "+rnEsc(dec.roof||"?")+
        (dec.notes&&dec.notes.length?"<br>Notes: "+dec.notes.map(rnEsc).join("; "):"")
       :"Automatic read did not work ("+rnEsc(ai.error||"file did not look like a declarations page")+"). The client was told you will review it by hand within one business day.")+
      "<br><br>"+files.length+" file(s) attached.", att);
    await rnSms(env, "DEC PAGE "+(row.client||code)+(dec&&dec.annual?": current $"+dec.annual:"")+" | reply to "+contact);
    return j({ok:true, dec});
  }
  return j({ok:false,error:"Unknown request"},400);
}
