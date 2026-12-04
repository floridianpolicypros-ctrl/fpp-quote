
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
    await rnAlert(env, "BIND REQUEST: "+(row.client||code)+" - "+choice,
      "<b>"+who+"</b> ("+rnEsc(code)+") wants to move forward on "+addr+".<br>Quote picked: <b>"+rnEsc(choice)+"</b><br>Phone: <b>"+rnEsc(phone)+"</b><br>Best time: "+rnEsc(when)+
      "<br><br>Confirm details, then bind. Update EZLynx and the Renewal Pipeline workbook.");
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
    await env.RENEWAL_DB.prepare("INSERT INTO events (code,type,detail) VALUES (?,?,?)").bind(code,"checkup",contact+" | "+files.length+" file(s)").run();
    await rnAlert(env, "DEC PAGE for Policy Checkup: "+(row.client||code),
      "<b>"+who+"</b> ("+rnEsc(code)+") sent their current declarations page for a free Policy Checkup on "+addr+".<br>Send results to: <b>"+rnEsc(contact)+"</b><br>"+
      files.length+" file(s) attached. Promised turnaround: within one business day.", att);
    return j({ok:true});
  }
  return j({ok:false,error:"Unknown request"},400);
}
