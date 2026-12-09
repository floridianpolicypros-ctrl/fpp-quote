const fs = require('fs');
const logo = fs.readFileSync('logo.txt','utf8').trim();
const prompt = fs.readFileSync('summary-prompt.txt','utf8');
function patchForm(s){
  var GUARD='if(window.__sending){toast("Already sending — hang tight…");return;}\n  window.__sending=true;\n  const _sb=(e&&e.submitter)||[...document.querySelectorAll("button")].find(b=>/send/i.test(b.textContent)&&/request|quote/i.test(b.textContent));\n  const _sbTxt=_sb?_sb.innerHTML:"";\n  if(_sb){_sb.disabled=true;_sb.style.opacity=".7";_sb.textContent="⏳ Sending…";}\n  toast("Sending your request…");\n  setTimeout(function(){ if(window.__sending && !window.__fppDone && window.__fppShow){ window.__fppShow(false); } },1500);';
  var OK='if(_sb){_sb.textContent="Sent!";} if(!window.__fppDone){window.__fppDone=1; if(window.__fppConfirm){window.__fppConfirm();}} toast("Sent!");';
  var FAIL='if(window.__fppDone){return;} window.__sending=false; if(_sb){_sb.disabled=false;_sb.style.opacity="";_sb.innerHTML=_sbTxt;} ';
  ['toast("Sending your request…");','toast("Sending your request\\u2026");'].forEach(function(t){ if(s.indexOf(t)>=0 && s.indexOf("window.__sending")<0) s=s.replace(t,GUARD); });
  ['toast("Sent! Carlos has your request — docs and all.");','toast("✅ Sent! Carlos has your request — docs and all.");','toast("\\u2705 Sent! Carlos has your request \\u2014 docs and all.");','toast("Sent! Carlos has your request \\u2014 docs and all.");'].forEach(function(t){ if(s.indexOf(t)>=0 && s.indexOf("be in touch shortly")<0) s=s.replace(t,OK); });
  if(s.indexOf(".catch(()=>{ window.location.href")>=0 && s.indexOf("_sb.innerHTML=_sbTxt")<0) s=s.replace(".catch(()=>{ window.location.href",".catch(()=>{ "+FAIL+"window.location.href");
  return s;
}
function patchPapa(s){
  if(s.indexOf('btnPapa')<0 || s.indexOf('FL_APPRAISERS')>=0) return s;
  var g=function(c){return 'https://www.google.com/search?q='+encodeURIComponent(c+' County FL property appraiser');};
  var inj='<script>\n'+
  'var FL_APPRAISERS={'+
  '"Alachua":"https://www.acpafl.org","Baker":"https://www.bakerpa.com","Bay":"https://www.baypa.net","Bradford":"https://www.bradfordappraiser.com","Brevard":"https://www.bcpao.us","Broward":"https://web.bcpa.net","Calhoun":"https://www.calhounpa.net","Charlotte":"https://www.ccappraiser.com","Citrus":"https://www.citruspa.org","Clay":"https://ccpao.com","Collier":"https://www.collierappraiser.com","Columbia":"'+g('Columbia')+'","DeSoto":"'+g('DeSoto')+'","Dixie":"'+g('Dixie')+'","Duval":"https://www.coj.net/departments/property-appraiser","Escambia":"https://www.escpa.org","Flagler":"https://www.flaglerpa.com","Franklin":"'+g('Franklin')+'","Gadsden":"'+g('Gadsden')+'","Gilchrist":"'+g('Gilchrist')+'","Glades":"'+g('Glades')+'","Gulf":"'+g('Gulf')+'","Hamilton":"'+g('Hamilton')+'","Hardee":"'+g('Hardee')+'","Hendry":"'+g('Hendry')+'","Hernando":"'+g('Hernando')+'","Highlands":"https://www.hcpao.org","Hillsborough":"https://www.hcpafl.org","Holmes":"'+g('Holmes')+'","Indian River":"https://www.ircpa.org","Jackson":"'+g('Jackson')+'","Jefferson":"'+g('Jefferson')+'","Lafayette":"'+g('Lafayette')+'","Lake":"https://www.lakecopropappr.com","Lee":"https://www.leepa.org","Leon":"https://www.leonpa.org","Levy":"'+g('Levy')+'","Liberty":"'+g('Liberty')+'","Madison":"'+g('Madison')+'","Manatee":"https://www.manateepao.gov","Marion":"https://www.pa.marion.fl.us","Martin":"https://www.pa.martin.fl.us","Miami-Dade":"https://www.miamidade.gov/pa","Monroe":"https://www.mcpafl.org","Nassau":"https://www.nassauflpa.com","Okaloosa":"'+g('Okaloosa')+'","Okeechobee":"'+g('Okeechobee')+'","Orange":"https://www.ocpafl.org","Osceola":"https://www.property-appraiser.org","Palm Beach":"https://pbcpao.gov","Pasco":"https://www.pascopa.com","Pinellas":"https://www.pcpao.gov","Polk":"https://www.polkpa.org","Putnam":"'+g('Putnam')+'","St. Johns":"'+g('St. Johns')+'","St. Lucie":"https://www.paslc.gov","Santa Rosa":"https://srcpa.gov","Sarasota":"https://www.sc-pa.com","Seminole":"https://www.scpafl.org","Sumter":"https://www.sumterpa.com","Suwannee":"'+g('Suwannee')+'","Taylor":"'+g('Taylor')+'","Union":"'+g('Union')+'","Volusia":"https://vcpa.vcgov.org","Wakulla":"'+g('Wakulla')+'","Walton":"https://waltonpa.com","Washington":"'+g('Washington')+'"};\n'+
  'var FL_CITY2COUNTY={"west palm beach":"Palm Beach","boca raton":"Palm Beach","boynton beach":"Palm Beach","delray beach":"Palm Beach","lake worth":"Palm Beach","lake worth beach":"Palm Beach","wellington":"Palm Beach","jupiter":"Palm Beach","palm beach gardens":"Palm Beach","royal palm beach":"Palm Beach","greenacres":"Palm Beach","riviera beach":"Palm Beach","belle glade":"Palm Beach","palm beach":"Palm Beach","fort lauderdale":"Broward","hollywood":"Broward","pembroke pines":"Broward","miramar":"Broward","coral springs":"Broward","pompano beach":"Broward","davie":"Broward","plantation":"Broward","sunrise":"Broward","deerfield beach":"Broward","weston":"Broward","tamarac":"Broward","coconut creek":"Broward","margate":"Broward","lauderhill":"Broward","parkland":"Broward","miami":"Miami-Dade","hialeah":"Miami-Dade","miami beach":"Miami-Dade","homestead":"Miami-Dade","doral":"Miami-Dade","miami gardens":"Miami-Dade","aventura":"Miami-Dade","cutler bay":"Miami-Dade","coral gables":"Miami-Dade","north miami":"Miami-Dade","stuart":"Martin","palm city":"Martin","hobe sound":"Martin","jensen beach":"Martin","port st. lucie":"St. Lucie","port saint lucie":"St. Lucie","fort pierce":"St. Lucie","vero beach":"Indian River","sebastian":"Indian River","melbourne":"Brevard","palm bay":"Brevard","titusville":"Brevard","cocoa":"Brevard","rockledge":"Brevard","merritt island":"Brevard","indialantic":"Brevard","satellite beach":"Brevard","okeechobee":"Okeechobee","tampa":"Hillsborough","brandon":"Hillsborough","riverview":"Hillsborough","plant city":"Hillsborough","st. petersburg":"Pinellas","saint petersburg":"Pinellas","clearwater":"Pinellas","largo":"Pinellas","palm harbor":"Pinellas","pinellas park":"Pinellas","dunedin":"Pinellas","tarpon springs":"Pinellas","orlando":"Orange","winter park":"Orange","apopka":"Orange","ocoee":"Orange","winter garden":"Orange","kissimmee":"Osceola","st. cloud":"Osceola","saint cloud":"Osceola","fort myers":"Lee","cape coral":"Lee","estero":"Lee","bonita springs":"Lee","lehigh acres":"Lee","naples":"Collier","marco island":"Collier","sarasota":"Sarasota","venice":"Sarasota","north port":"Sarasota","bradenton":"Manatee","palmetto":"Manatee","lakewood ranch":"Manatee","jacksonville":"Duval","gainesville":"Alachua","tallahassee":"Leon","ocala":"Marion","lakeland":"Polk","winter haven":"Polk","daytona beach":"Volusia","deltona":"Volusia","port orange":"Volusia","ormond beach":"Volusia","new smyrna beach":"Volusia","pensacola":"Escambia","panama city":"Bay","key west":"Monroe","key largo":"Monroe","marathon":"Monroe","spring hill":"Hernando","brooksville":"Hernando","new port richey":"Pasco","wesley chapel":"Pasco","land o lakes":"Pasco","hudson":"Pasco","punta gorda":"Charlotte","port charlotte":"Charlotte","sebring":"Highlands","avon park":"Highlands","clermont":"Lake","leesburg":"Lake","tavares":"Lake","eustis":"Lake","mount dora":"Lake","sanford":"Seminole","altamonte springs":"Seminole","oviedo":"Seminole","lake mary":"Seminole","longwood":"Seminole","casselberry":"Seminole","winter springs":"Seminole","the villages":"Sumter","palm coast":"Flagler","st. augustine":"St. Johns","saint augustine":"St. Johns","fernandina beach":"Nassau","destin":"Okaloosa","fort walton beach":"Okaloosa","crestview":"Okaloosa","niceville":"Okaloosa","fleming island":"Clay","orange park":"Clay","middleburg":"Clay","green cove springs":"Clay","lake city":"Columbia"};\n'+
  '(function(){\n'+
  ' var sel=document.getElementById("addrCounty"); if(!sel) return;\n'+
  ' var cur=sel.value;\n'+
  ' var names=Object.keys(FL_APPRAISERS);\n'+
  ' sel.innerHTML=\'<option value="">Select county\\u2026</option>\'+names.map(function(c){return "<option>"+c+"</option>";}).join("")+"<option>Other</option>";\n'+
  ' if(cur && sel.querySelector(\'option[value="\'+cur+\'"]\')) sel.value=cur;\n'+
  ' var btn=document.getElementById("btnPapa");\n'+
  ' function upd(){ var c=sel.value&&FL_APPRAISERS[sel.value]?sel.value:null;\n'+
  '   btn.textContent=c?("Look up on "+c+" County Property Appraiser"):"Look up on Property Appraiser (pick county)"; }\n'+
  ' sel.addEventListener("change",upd);\n'+
  ' var cityEl=document.querySelector(\'[name="propCity"]\');\n'+
  ' if(cityEl){ cityEl.addEventListener("change",function(){ var k=(cityEl.value||"").trim().toLowerCase(); var c=FL_CITY2COUNTY[k]; if(c&&!sel.value){ sel.value=c; upd(); } }); }\n'+
  ' btn.onclick=function(){\n'+
  '   var addrEl=document.querySelector(\'[name="propAddress"]\');\n'+
  '   var addr=[addrEl?addrEl.value:"",cityEl?cityEl.value:"","FL"].filter(Boolean).join(", ");\n'+
  '   if(!addrEl||!addrEl.value){ if(typeof toast==="function")toast("Enter the address first"); return; }\n'+
  '   var c=sel.value&&FL_APPRAISERS[sel.value]?sel.value:null;\n'+
  '   if(!c){ if(typeof toast==="function")toast("Pick the county first \\u2014 then I\\u2019ll open its appraiser"); sel.focus(); return; }\n'+
  '   try{ navigator.clipboard.writeText(addr); }catch(e){}\n'+
  '   if(typeof toast==="function")toast("Address copied \\u2014 paste it into the "+c+" appraiser search");\n'+
  '   window.open(FL_APPRAISERS[c],"_blank");\n'+
  ' };\n'+
  ' upd();\n'+
  '})();\n'+
  '<\/script>';
  return s.replace('</body>', inj+'\n</body>');
}
function patchUX(s){
  if(s.indexOf('/api/submit')<0 || s.indexOf('__fppShow=function')>=0) return s;
  var inj='<script>\n'+
  '(function(){\n'+
  ' [].slice.call(document.querySelectorAll("button")).forEach(function(b){var t=(b.textContent||"").trim();if(/copy summary/i.test(t)||t==="\uD83D\uDCCB Copy"||/^\uD83D\uDCCB Copy/.test(t)){b.remove();}});\n'+
  ' (function(){ var btn=[].slice.call(document.querySelectorAll("button")).filter(function(b){return /send/i.test(b.textContent)&&/request|quote/i.test(b.textContent);})[0]; if(!btn) return;\n'+
  '  var wrap=document.createElement("label"); wrap.id="fppCreditAuth"; wrap.style.cssText="display:flex;gap:10px;align-items:flex-start;box-sizing:border-box;width:100%;max-width:100%;grid-column:1/-1;margin:14px 0;padding:12px 14px;background:#f7fafc;border:1px solid #dbe4ef;border-radius:10px;font-size:12.5px;color:#44536a;line-height:1.5;cursor:pointer;text-align:left";\n'+
  '  wrap.innerHTML=\'<input type="checkbox" name="creditAuth" value="Yes" style="width:22px;height:22px;min-width:22px;max-width:22px;flex:0 0 22px;margin:1px 0 0;padding:0" required><span style="flex:1 1 auto;min-width:0;overflow-wrap:break-word"><b>Credit &amp; consumer report authorization.</b> I authorize Floridian Policy Pros and its insurance carrier partners to obtain consumer reports about me, including credit-based insurance scores, claims/loss history and driving records, for insurance quoting and underwriting purposes as permitted by law. This inquiry will not affect my credit score.</span>\';\n'+
  '  btn.parentNode.insertBefore(wrap,btn);\n'+
  '  document.addEventListener("submit",function(e){var cb=document.querySelector("#fppCreditAuth input");if(cb&&!cb.checked){e.preventDefault();e.stopImmediatePropagation();if(typeof toast==="function")toast("Please check the authorization box to continue");wrap.style.borderColor="#d94343";cb.focus();}},true);\n'+
  ' })();\n'+
  ' var CARD=\'<div style="max-width:480px;background:#fff;border:1px solid #dbe4ef;border-radius:18px;padding:34px 28px;text-align:center;box-shadow:0 10px 40px rgba(20,40,70,.15);font-family:inherit">\';\n'+
  ' var WAIT=CARD+\'<div style="width:46px;height:46px;margin:0 auto;border:4px solid #dbe4ef;border-top-color:#274b73;border-radius:50%;animation:fppspin 1s linear infinite"></div>\'+\'<h2 style="margin:16px 0 6px;color:#274b73;font-size:21px">Request received \u2014 preparing your summary\u2026</h2>\'+\'<p style="color:#44536a;font-size:14.5px;line-height:1.55;margin:0 0 6px">Our AI is reading your information and generating the quote summary for your agent right now.</p>\'+\'<p style="color:#8a97ab;font-size:12.5px;margin:0">This usually takes about a minute \u2014 please keep this page open.</p>\'+\'</div>\';\n'+
  ' var DONE=CARD+\'<div style="line-height:1;color:#1f9d55"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9"/></svg></div>\'+\'<h2 style="margin:14px 0 6px;color:#274b73;font-size:22px">All set \u2014 request received!</h2>\'+\'<p style="color:#44536a;font-size:14.5px;line-height:1.55;margin:0 0 6px">Your quote request and documents are in. One of our experienced agents will follow up with your quote as soon as possible.</p>\'+\'<p style="color:#8a97ab;font-size:12.5px;margin:0 0 18px">You can safely close this page.</p>\'+\'<a href="https://outlook.office.com/book/BookaMeetingwithCarlosSevilla@NETORGFT15593750.onmicrosoft.com/" target="_blank" rel="noopener" style="display:inline-block;background:#274b73;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:600;font-size:14px">Prefer to talk? Book a call with Carlos</a>\'+\'</div>\';\n'+
  ' window.__fppShow=function(done){\n'+
  '  var o=document.getElementById("fppOverlay");\n'+
  '  if(!o){ o=document.createElement("div"); o.id="fppOverlay"; o.style.cssText="position:fixed;inset:0;background:rgba(244,247,251,.98);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px"; var st=document.createElement("style"); st.textContent="@keyframes fppspin{to{transform:rotate(360deg)}}"; document.head.appendChild(st); document.body.appendChild(o); }\n'+
  '  o.innerHTML = done ? DONE : WAIT;\n'+
  '  window.scrollTo(0,0);\n'+
  ' };\n'+
  ' window.__fppConfirm=function(){ window.__fppDone=1; window.__fppShow(true); };\n'+
  ' document.addEventListener("submit",function(){ setTimeout(function(){ if(window.__sending && !window.__fppDone){ window.__fppShow(false); } },1500); },true);\n'+
  ' var _of=window.fetch; window.fetch=function(u,o){ var p=_of.call(this,u,o); if(typeof u==="string"&&u.indexOf("/api/submit")>=0){ p.then(function(r){ if(r&&r.ok&&!window.__fppDone){ window.__fppConfirm(); } }); } return p; };\n'+
  '})();\n'+
  '<\/script>';
  return s.replace('</body>', inj+'\n</body>');
}

function patchVin(s){
  var o='<div class="field"><label>VIN</label><input name="v1VIN" placeholder="17-digit VIN"></div>';
  var n='<div class="field"><label>VIN <span class="req">*</span></label><input name="v1VIN" placeholder="17-digit VIN" required></div>';
  return s.split(o).join(n);
}
function patchUpload(s){ return s.split(' capture="environment"').join(''); }
function patchUploadFix(s){
  if(s.indexOf('function fileToBase64(')<0) return s;
  var OLD_F2B='function fileToBase64(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]);r.onerror=rej;r.readAsDataURL(f);});}';
  var NEW_F2B=OLD_F2B+'\n'+
    'function __fppCompressImage(file,maxDim,quality){return new Promise(function(resolve,reject){var url=URL.createObjectURL(file);var img=new Image();img.onload=function(){try{var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h){URL.revokeObjectURL(url);return reject(new Error("no dims"));}var scale=Math.min(1,maxDim/Math.max(w,h));var cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));var c=document.createElement("canvas");c.width=cw;c.height=ch;var ctx=c.getContext("2d");ctx.drawImage(img,0,0,cw,ch);var durl=c.toDataURL("image/jpeg",quality);URL.revokeObjectURL(url);if(!durl||durl.indexOf("data:image/jpeg")!==0)return reject(new Error("encode failed"));resolve(durl.split(",")[1]);}catch(e){try{URL.revokeObjectURL(url);}catch(_){}reject(e);}};img.onerror=function(){try{URL.revokeObjectURL(url);}catch(_){}reject(new Error("decode failed"));};img.src=url;});}\n'+
    'async function prepUpload(f){var type=f.type||"application/octet-stream",name=f.name||"document";var isImg=/^image\\//i.test(type)||/\\.(jpe?g|png|heic|heif|webp|gif|bmp|tiff?)$/i.test(name);if(!isImg){return {name:name,type:type,b64:await fileToBase64(f)};}try{var b64=await __fppCompressImage(f,1600,0.82);var outName=name.replace(/\\.(heic|heif|png|webp|gif|bmp|tiff?|jpe?g)$/i,"")+".jpg";return {name:outName,type:"image/jpeg",b64:b64};}catch(e){return {name:name,type:type,b64:await fileToBase64(f)};}}';
  s=s.split(OLD_F2B).join(NEW_F2B);
  s=s.split('uploaded[key]={name:f.name,type:f.type||"application/octet-stream",b64:await fileToBase64(f)}').join('uploaded[key]=await prepUpload(f)');
  s=s.split('mimeType:f.type,dataBase64:b64').join('mimeType:(uploaded[key]&&uploaded[key].type||f.type),dataBase64:b64');
  s=s.split('mimeType:f.type||"application/octet-stream",dataBase64').join('mimeType:(uploaded[key]&&uploaded[key].type||f.type||"application/octet-stream"),dataBase64');
  s=s.split('Attach your uploaded photos to that email before sending.').join('Your uploaded files are sent to us automatically, with nothing for you to attach.');
  s=s.split('(Client: please attach these files to this email.)').join('(These files are included automatically.)');
  s=s.split('(Reminder: attach your uploaded photos/PDFs to this email.)').join('(Your uploaded files are included automatically.)');
  s=s.split('Opening your email instead \\u2014 attach files and hit send.').join("Couldn't reach our server - opening your email as a backup; just tap send and we'll follow up for your documents.");
  s=s.split('Opening your email instead — attach files and hit send.').join("Couldn't reach our server - opening your email as a backup; just tap send and we'll follow up for your documents.");
  return s;
}

// Lead source (src= URL parameter) + mobile checkbox layout. Approved by Carlos 2026-12-08.
// src is read on load, kept for 90 days in this browser, carried on every internal
// link, and added to each /api/submit request as leadSource ("website" if none).
const CHECKBOX_CSS = '<style id="fppCheckFix">'+
  'input[type=checkbox]:not(.chips input){-webkit-appearance:checkbox;appearance:auto;width:22px!important;height:22px!important;min-width:22px!important;max-width:22px!important;flex:0 0 22px!important;padding:0!important;margin:1px 0 0!important;box-shadow:none!important;accent-color:#274b73;cursor:pointer}'+
  'label:has(>input[type=checkbox]:not(.chips input)){display:flex!important;gap:10px;max-width:100%;box-sizing:border-box;cursor:pointer}'+
  'label:has(>input[type=checkbox])>span{flex:1 1 auto;min-width:0;overflow-wrap:break-word}'+
  '@media(max-width:600px){header .inner{flex-wrap:wrap}header .inner>div{min-width:0}.headright{display:flex;flex-wrap:wrap;gap:8px;width:100%}}'+
  '</style>';
const SRC_JS = '<script>(function(){var K="fpp_src",src="";'+
  'try{var q=new URLSearchParams(location.search).get("src");q=(q||"").trim().replace(/[^A-Za-z0-9_.\\- ]/g,"").slice(0,80);'+
  'if(q){src=q;try{localStorage.setItem(K,JSON.stringify({v:q,t:Date.now()}))}catch(e){}try{sessionStorage.setItem(K,q)}catch(e){}}'+
  'else{try{src=sessionStorage.getItem(K)||""}catch(e){}if(!src){try{var o=JSON.parse(localStorage.getItem(K)||"null");if(o&&o.v&&Date.now()-o.t<7776e6)src=o.v}catch(e){}}}}catch(e){}'+
  'window.__fppSrc=src||"website";'+
  'if(src){var fix=function(){[].forEach.call(document.querySelectorAll(\'a[href^="/"]\'),function(a){var h=a.getAttribute("href");if(h.indexOf("/api/")===0||/[?&]src=/.test(h))return;var i=h.indexOf("#"),hash=i>=0?h.slice(i):"",b=i>=0?h.slice(0,i):h;a.setAttribute("href",b+(b.indexOf("?")>=0?"&":"?")+"src="+encodeURIComponent(src)+hash)})};'+
  'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();}'+
  'var f=window.fetch;window.fetch=function(u,o){try{if(typeof u==="string"&&u.indexOf("/api/submit")>=0&&o&&typeof o.body==="string"){var b=JSON.parse(o.body);b.leadSource=window.__fppSrc;o.body=JSON.stringify(b)}}catch(e){}return f.apply(this,arguments)};'+
  '})();<\/script>';
function patchSrc(s){
  if(s.indexOf('window.__fppSrc=')>=0) return s;
  s=s.split('&body=${encodeURIComponent(body)}').join('&body=${encodeURIComponent("Lead source: "+(window.__fppSrc||"website")+"\\n\\n"+body)}');
  var tag=CHECKBOX_CSS+'\n'+SRC_JS;
  return s.indexOf('</head>')>=0 ? s.replace('</head>', tag+'\n</head>') : tag+s;
}
// Google Analytics 4 (approved by Carlos 2026-12-07). Same property as
// www.floridianpolicypros.com so a visitor's path from site to quote is one
// journey. Only the path is sent (no query string). A quote request that the
// server accepts (/api/submit OK) is sent as generate_lead; calls and texts too.
const GA_ID = "G-M68GK5JBBC";
function patchGA(s){
  if(s.indexOf('googletagmanager.com/gtag')>=0) return s;
  var tag='<script async src="https://www.googletagmanager.com/gtag/js?id='+GA_ID+'"></script>\n'+
  '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());'+
  'gtag("config","'+GA_ID+'",{page_location:location.origin+location.pathname});'+
  'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href^=\'tel:\'],a[href^=\'sms:\']");if(a)gtag("event","generate_lead",{method:a.href.indexOf("tel:")===0?"call":"text",link_url:location.pathname})},true);'+
  '(function(){var f=window.fetch;window.fetch=function(u,o){var p=f.apply(this,arguments);if(typeof u==="string"&&/\\/api\\/submit/.test(u)){p.then(function(r){if(r&&r.ok)gtag("event","generate_lead",{method:"quote_form",form_page:location.pathname,lead_source:window.__fppSrc||"website"})})}return p}})();'+
  '<\/script>';
  return s.indexOf('</head>')>=0 ? s.replace('</head>', tag+'\n</head>') : tag+s;
}
function load(f){ return patchGA(patchSrc(patchUploadFix(patchUpload(patchVin(patchPapa(patchUX(patchForm(fs.readFileSync(f,'utf8').split('__LOGO__').join(logo))))))))); }
const routes = {
  "/":"hub.html","/home":"index.html","/realtor":"realtor.html","/lender":"lender.html",
  "/property":"property.html","/investment":"investment.html",
  "/renters":"renters.html","/condo":"renters.html",
  "/auto":"auto.html","/commercial":"commercial-auto.html","/rec":"recreation.html",
  "/flood":"flood.html","/umbrella":"umbrella.html","/builders":"builders-risk.html",
  "/partner":"partner.html"
};
const PAGES = {};
for (const [r,f] of Object.entries(routes)) PAGES[r] = Buffer.from(load(f),'utf8').toString('base64');
// Renewal quote page: served as-is (no intake-form patches), logo injected
PAGES["/start"] = Buffer.from(patchGA(patchSrc(fs.readFileSync('start.html','utf8').split('__LOGO__').join(logo))),'utf8').toString('base64');
PAGES["/renewal"] = Buffer.from(patchGA(patchSrc(fs.readFileSync('renewal.html','utf8').split('__LOGO__').join(logo))),'utf8').toString('base64');

const worker = `const PAGES = ${JSON.stringify(PAGES)};
const SUMMARY_PROMPT = ${JSON.stringify(prompt)};
const RECIPIENT = "carlos@floridianpolicypros.com";
const FROM = "Floridian Policy Pros Quotes <quotes@floridianpolicypros.com>";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let p = url.pathname.replace(/\\/+$/,"") || "/";
    if (url.hostname.endsWith(".workers.dev") && p.indexOf("/api/") !== 0) {
      return Response.redirect("https://quote.floridianpolicypros.com" + url.pathname + url.search, 301);
    }
    let agent = "carlos";
    if (p === "/s" || p.indexOf("/s/") === 0) { agent = "samantha"; p = p.slice(2) || "/"; }
    if (p === "/" && url.searchParams.get("type")) {
      const T = { home:"/home", ho3:"/home", homeowner:"/home", homeowners:"/home", condo:"/condo", ho6:"/condo",
        renters:"/renters", ho4:"/renters", investment:"/investment", dp3:"/investment", rental:"/investment",
        property:"/property", auto:"/auto", flood:"/flood", umbrella:"/umbrella", rec:"/rec", commercial:"/commercial", builders:"/builders" };
      let dest = T[String(url.searchParams.get("type")).toLowerCase().trim()];
      // Postcard QR scans for home go to the 2-step quick start (Carlos 2026-12-09)
      if (dest === "/home" && /mailer|postcard/i.test(url.searchParams.get("src")||"")) dest = "/start";
      if (dest) {
        const q = new URLSearchParams(url.search); q.delete("type");
        const qs = q.toString();
        return new Response(null, { status: 302, headers: { "location": (agent === "samantha" ? "/s" : "") + dest + (qs ? "?" + qs : ""), "cache-control": "no-store" } });
      }
    }
    if (p === "/api/renewal/lookup") return rnLookup(request, env, ctx);
    if (p === "/api/renewal/action") return rnAction(request, env, ctx);
    if (p === "/api/submit") return handleSubmit(request, env, ctx);
    if (p === "/api/partner") return handlePartner(request, env);
    if (p === "/api/debug") {
      if (url.searchParams.get("k") !== "fppz7q4m2x") return new Response("nope",{status:403});
      const dbg = { hasResendKey: !!env.RESEND_API_KEY, hasAnthropicKey: !!env.ANTHROPIC_API_KEY };
      try { const r = await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9",{method:"POST",signal:AbortSignal.timeout(3000),headers:{"Title":"debug ping"},body:"debug from worker"}); dbg.ntfy = r.status+" "+(await r.text()).slice(0,120); } catch(e){ dbg.ntfyErr = String(e); }
      try { const r = await fetch("https://api.resend.com/emails",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},body: JSON.stringify({ from: FROM, to: [RECIPIENT], subject: "DEBUG — pipeline check", text: "debug email from worker" })}); dbg.resend = r.status+" "+(await r.text()).slice(0,200); } catch(e){ dbg.resendErr = String(e); }
      return j(dbg);
    }
    if (p === "/api/maillog") {
      if (url.searchParams.get("k") !== "fppz7q4m2x") return new Response("nope",{status:403});
      const r = await fetch("https://api.resend.com/emails", { headers: { authorization: "Bearer " + env.RESEND_API_KEY } });
      return new Response(await r.text(), { headers: { "content-type": "application/json" } });
    }
    const b64 = PAGES[p] || PAGES["/"];
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    let html = new TextDecoder("utf-8").decode(bytes);
    if (agent === "samantha") html = samanthaize(html);
    return new Response(html,
      { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
};

async function handlePartner(request, env) {
  if (request.method !== "POST") return j({ok:false,error:"POST only"},405);
  let d; try { d = await request.json(); } catch(e){ return j({ok:false,error:"bad request"},400); }
  const f = d.fields||{}, c = d.consent||{}, files = Array.isArray(d.files)?d.files:[];
  if (!f.name || !f.email || !c.agreed || !c.signature || !files.length) return j({ok:false,error:"missing required items"},400);
  const who = f.name + (f.company ? " (" + f.company + ")" : "");
  const ip = request.headers.get("cf-connecting-ip")||"";
  const consentRecord = "PARTNER MARKETING CONSENT AND MEDIA RELEASE - SIGNED RECORD\\n\\n"+
    "Signed by (typed signature): "+c.signature+"\\nDate: "+(c.date||"")+"\\nTimestamp (UTC): "+(c.signedAtISO||new Date().toISOString())+"\\nIP address: "+ip+"\\n"+
    "Agreed checkbox: YES\\n\\nPartner: "+f.name+"\\nCompany: "+(f.company||"")+"\\nEmail: "+f.email+"\\nPhone: "+(f.phone||"")+"\\n\\n----- RELEASE TEXT AS SHOWN -----\\n\\n"+(c.text||"");
  const body = "NEW PARTNER MEDIA UPLOAD\\n\\n"+
    "Name: "+f.name+"\\nCompany: "+(f.company||"")+"\\nRole: "+(f.role||"")+"\\nLicense/NMLS: "+(f.license||"")+"\\nEmail: "+f.email+"\\nPhone: "+(f.phone||"")+"\\n\\n"+
    "VIDEO HIGHLIGHTS\\nTagline: "+(f.tagline||"(none)")+"\\nSpecialties: "+(f.specialties||"(none)")+"\\nSocial handles to tag: "+(f.social||"(none)")+"\\nPhone/website to show: "+(f.showContact||"(none)")+"\\nOther highlights: "+(f.highlights||"(none)")+"\\n\\n"+
    "Marketing release: SIGNED by "+c.signature+" on "+(c.date||"")+" (signed copy attached).\\n\\n"+
    "FILES ATTACHED:\\n"+files.map(x=>"- "+(x.kind||"File")+": "+x.name).join("\\n");
  const safe = s => String(s||"").replace(/[\\\\/:*?"<>|]/g,"-");
  const base = safe(f.name)+" - "+safe(f.company||"Partner");
  const attachments = [{ filename: base+" - Signed Media Release.txt", content: btoa(unescape(encodeURIComponent(consentRecord))) }];
  let bytes = 0;
  for (const x of files) {
    const size = (x.dataBase64||"").length*0.75;
    if (bytes + size > 35_000_000) break;
    bytes += size;
    attachments.push({ filename: base+" - "+safe(x.kind||"File")+" - "+safe(x.name), content: x.dataBase64 });
  }
  let out = {};
  try {
    const r = await fetch("https://api.resend.com/emails",{ method:"POST",
      headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
      body: JSON.stringify({ from: "Floridian Policy Pros Partners <quotes@floridianpolicypros.com>", to:[RECIPIENT], reply_to: f.email,
        subject: "Partner Media Upload - "+who, text: body, attachments }) });
    out = await r.json();
  } catch(e){}
  try { await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9",{method:"POST",signal:AbortSignal.timeout(3000),
    headers:{"Title": out.id ? "Partner media received" : "Partner upload - EMAIL FAILED","Priority": out.id?"default":"urgent","Tags": out.id?"microphone":"warning"},
    body: who+" sent voice + "+(files.length-1)+" image(s)"}); } catch(e){}
  if (!out.id) return j({ok:false,error:"email failed"},502);
  if (/@/.test(f.email)) {
    try { await fetch("https://api.resend.com/emails",{ method:"POST",
      headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
      body: JSON.stringify({ from: "Floridian Policy Pros <quotes@floridianpolicypros.com>", to:[f.email],
        subject: "We received your partner materials - Floridian Policy Pros",
        text: "Hi "+(f.name.split(" ")[0]||"there")+",\\n\\nThank you for partnering with Floridian Policy Pros. We received your voice sample, images, and signed marketing release.\\n\\nWe will send you a sample of your co-branded video to approve before anything is posted. If you ever want to withdraw your permission, just reply to this email.\\n\\nCarlos Sevilla\\nFloridian Policy Pros\\nOffice 561-777-0777\\ncarlos@floridianpolicypros.com" }) });
    } catch(e){}
  }
  return j({ok:true});
}

async function handleSubmit(request, env, ctx) {
  if (request.method !== "POST") return j({error:"POST only"},405);
  let payload = null;
  try { payload = await request.json(); } catch(e){ return j({ok:false, error:"bad request"},400); }
  try { await processCritical(payload, env); } catch(e){
    try { await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9",{method:"POST",signal:AbortSignal.timeout(3000),
      headers:{"Title":"Quote processing FAILED","Priority":"urgent","Tags":"warning"},
      body:"processCritical error: "+String(e).slice(0,180)}); } catch(_){}
  }
  if (!payload.quick) await processAI(payload, env);
  return j({ok:true, queued:true});
}

async function processCritical(payload, env) {
    const { formType="quote", subject="Quote Request", fields={}, files=[] } = payload;
    const agent = payload.agent === "samantha" ? "samantha" : "carlos";
    const TO = agent === "samantha" ? "samantha@floridianpolicypros.com" : RECIPIENT;
    const CC = agent === "samantha" ? ["carlos@floridianpolicypros.com"] : undefined;

    const client = (fields.firstName||"")+" "+(fields.lastName||fields.bizName||"");
    const addr = fields.propAddress || fields.currentAddress || "";
    const who = (client.trim()||"Unknown client");
    const leadSource = leadSrc(payload);

    // 1) Phone ping first (guaranteed)
    try {
      await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9", { method:"POST", signal: AbortSignal.timeout(3000),
        headers: { "Title": "New quote request", "Priority": "high", "Tags": "moneybag" },
        body: (agent === "samantha" ? "[Samantha] " : "") + who + (addr ? " — " + addr : "") + " (" + formType.replace(/ intake form.*/i,"") + ")" + " · Lead source: " + leadSource + (fields.crossSell ? " · ALSO QUOTE: " + fields.crossSell : "") });
    } catch(e){}

    // 2) Guaranteed email: raw intake + every uploaded document
    const rawText = "NEW QUOTE REQUEST — "+formType+"\\n"+"Lead source: "+leadSource+"\\n"+(fields.crossSell?"ALSO QUOTE: "+fields.crossSell+"\\n":"")+"\\n"+
      Object.entries(fields).filter(([k,v])=>v).map(([k,v])=>k+": "+v).join("\\n")+
      "\\n\\nATTACHED DOCUMENTS: "+(files.map(f=>f.name).join(", ")||"none")+
      "\\n\\n(The AI Quote Summary follows in a separate email once processing completes.)";
    const rawDocName = (client.trim()||"Client")+" - "+(addr||formType)+" - Intake.doc";
    const attachments = [{ filename: rawDocName.replace(/[\\\\/:*?"<>|]/g,"-"),
                           content: btoa(unescape(encodeURIComponent(wordDoc(rawText, client.trim(), addr, formType)))) }];
    let attBytes = 0;
    for (const f of files) {
      const size=(f.dataBase64||"").length*0.75;
      if (attBytes+size > 35_000_000) break; // Resend ~40MB cap
      attBytes += size;
      attachments.push({ filename: f.name||"document", content: f.dataBase64 });
    }
    let eout = {};
    try {
      const er = await fetch("https://api.resend.com/emails",{
        method:"POST",
        headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
        body: JSON.stringify({ from: FROM, to: [TO], cc: CC, subject: subject,
          text: rawText, attachments })
      });
      eout = await er.json();
    } catch(e){}
    try { await fetch("https://api.resend.com/emails",{ method:"POST", headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY}, body: JSON.stringify({ from: FROM, to: ["fppquotes.9uzusn@zapiermail.com"], subject: subject, text: "New quote intake received. Lead source: "+leadSource+". Full details in your email." }) }); } catch(e){}
    if (!eout.id) {
      try { await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9",{method:"POST",signal:AbortSignal.timeout(3000),
        headers:{"Title":"Quote request — EMAIL FAILED","Priority":"urgent","Tags":"warning"},
        body: who + " — intake email failed"}); } catch(e){}
    }

    // 3) Auto-reply confirmation to the client (guaranteed)
    if (fields.email && /@/.test(fields.email)) {
      try {
        const first = (fields.firstName||"").trim() || "there";
        const conf = "Hi "+first+",\\n\\n"+
          "Thank you — we've received your quote request"+(addr?(" for "+addr):"")+".\\n\\n"+
          "One of our experienced agents is already reviewing it and will follow up with your quote as soon as possible (usually within one business day).\\n\\n"+
          (agent === "samantha"
            ? "Need to add anything or prefer to talk it through? Call or text Samantha at (772) 382-9029.\\n\\n"+
              "Samantha Cruz · LIC# G231535\\nFloridian Policy Pros\\nCell (772) 382-9029 · Office (561) 777-0777\\nsamantha@floridianpolicypros.com\\nFloridianPolicyPros.com"
            : "Need to add anything or prefer to talk it through? Book a time that works for you:\\n"+
              "https://outlook.office.com/book/BookaMeetingwithCarlosSevilla@NETORGFT15593750.onmicrosoft.com/\\n\\n"+
              "Carlos Sevilla\\nFloridian Policy Pros\\nCell (561) 531-8622 · Office (561) 777-0777\\ncarlos@floridianpolicypros.com\\nFloridianPolicyPros.com");
        await fetch("https://api.resend.com/emails",{
          method:"POST",
          headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
          body: JSON.stringify({ from: FROM, to: [fields.email],
            subject: "We received your quote request — Floridian Policy Pros",
            text: conf })
        });
      } catch(e){}
    }
}

async function processAI(payload, env) {
  try {
    const { formType="quote", subject="Quote Request", fields={}, files=[] } = payload;
    const agent = payload.agent === "samantha" ? "samantha" : "carlos";
    const TO = agent === "samantha" ? "samantha@floridianpolicypros.com" : RECIPIENT;
    const CC = agent === "samantha" ? ["carlos@floridianpolicypros.com"] : undefined;

    const client = (fields.firstName||"")+" "+(fields.lastName||fields.bizName||"");
    const addr = fields.propAddress || fields.currentAddress || "";
    const who = (client.trim()||"Unknown client");

    // 4) Best-effort AI summary (follow-up email) from fields + docs
    let summary = "";
    let aiError = null;
    try {
      const content = [];
      let docBytes = 0;
      for (const f of files.slice(0,5)) {
        const size = (f.dataBase64||"").length * 0.75;
        if (docBytes + size > 24_000_000) break; // stay under API limits
        docBytes += size;
        if ((f.type||"").includes("pdf"))
          content.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:f.dataBase64}});
        else if ((f.type||"").startsWith("image/"))
          content.push({type:"image",source:{type:"base64",media_type:f.type,data:f.dataBase64}});
      }
      content.push({type:"text",text:
        "FORM TYPE: "+formType+"\\nLEAD SOURCE: "+leadSrc(payload)+"\\n\\nFORM DATA (submitted by client):\\n"+
        Object.entries(fields).filter(([k,v])=>v).map(([k,v])=>k+": "+v).join("\\n")+
        "\\n\\nATTACHED DOCUMENTS: "+(files.map(f=>f.name).join(", ")||"none")+
        "\\n\\nProduce the full Quote Summary now."});
      let out = null;
      for (let attempt=0; attempt<2; attempt++) {
        const r = await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{"content-type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
          body: JSON.stringify({model:"claude-sonnet-5",max_tokens:8000,system:SUMMARY_PROMPT,
            messages:[{role:"user",content}]})
        });
        out = await r.json();
        const retriable = out.error && /overloaded|rate_limit|529|429/i.test(out.error.type+" "+out.error.message);
        if (!retriable) break;
        await new Promise(res=>setTimeout(res, 4000*(attempt+1)));
      }
      if (out.error) aiError = out.error.message;
      else summary = (out.content||[]).map(c=>c.text||"").join("");
    } catch(e){ aiError = String(e); }

    // 5) Send the AI summary as a follow-up email
    if (summary) {
      const docName = (client.trim()||"Client")+" - "+(addr||formType)+" - Quote Summary.doc";
      try {
        await fetch("https://api.resend.com/emails",{
          method:"POST",
          headers:{"content-type":"application/json","authorization":"Bearer "+env.RESEND_API_KEY},
          body: JSON.stringify({ from: FROM, to: [TO], cc: CC,
            subject: "AI Quote Summary — "+who+(addr?" — "+addr:""),
            text: "Lead source: "+leadSrc(payload)+"\\n\\n"+summary,
            attachments: [{ filename: docName.replace(/[\\\\/:*?"<>|]/g,"-"),
                            content: btoa(unescape(encodeURIComponent(wordDoc(summary, client.trim(), addr, formType)))) }] })
        });
      } catch(e){}
    }
  } catch(e){
    try { await fetch("https://ntfy.sh/fpp-quotes-ovsjc7k2m9",{method:"POST",signal:AbortSignal.timeout(3000),
      headers:{"Title":"AI summary FAILED","Priority":"high","Tags":"warning"},
      body:"processAI error: "+String(e).slice(0,180)}); } catch(_){}
  }
}

function samanthaize(h){
  h = h.split("carlos@floridianpolicypros.com").join("samantha@floridianpolicypros.com");
  h = h.split("Book a call with Carlos").join("Call Samantha (772) 382-9029");
  h = h.split("https://outlook.office.com/book/BookaMeetingwithCarlosSevilla@NETORGFT15593750.onmicrosoft.com/").join("tel:+17723829029");
  h = h.split('href="/').join('href="/s/');
  h = h.split('href="/s/s/').join('href="/s/');
  const tag = '<div style="text-align:center;padding:14px 10px 22px;color:#44536a;font-size:13px">Your agent: <b>Samantha Cruz</b> \u00b7 LIC# G231535 \u00b7 <a href="tel:+17723829029" style="color:#274b73">(772) 382-9029</a> \u00b7 <a href="mailto:samantha@floridianpolicypros.com" style="color:#274b73">samantha@floridianpolicypros.com</a></div>'+
    '<scr'+'ipt>(function(){var of=window.fetch;window.fetch=function(u,o){try{if(typeof u==="string"&&u.indexOf("/api/submit")>=0&&o&&o.body){var b=JSON.parse(o.body);b.agent="samantha";o.body=JSON.stringify(b);}}catch(e){}return of.call(this,u,o);};})();</scr'+'ipt>';
  return h.replace("</body>", tag+"</body>");
}

function wordDoc(text, client, addr, formType){
  const esc = s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const body = esc(text).split("\\n").map(l=>{
    if(/^===.*===$/.test(l.trim())) return "<h2>"+l.trim()+"</h2>";
    if(/^[A-Z][A-Za-z &\\/]+:?$/.test(l.trim())&&l.trim().length<60) return "<h3>"+l.trim()+"</h3>";
    return l.trim()===""?"<p>&nbsp;</p>":"<p>"+l+"</p>";
  }).join("");
  return '<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8">'+
    '<title>Quote Summary</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}'+
    'h1{font-size:16pt;color:#274b73}h2{font-size:13pt;color:#274b73;border-bottom:1px solid #ccc}'+
    'h3{font-size:12pt;color:#1f3c5c}p{margin:2pt 0}</style></head><body>'+
    "<h1>"+esc(client||"Client")+" — "+esc(addr)+"</h1>"+
    "<p><i>Submitted via "+esc(formType)+" intake form · "+new Date().toLocaleString("en-US",{timeZone:"America/New_York"})+"</i></p>"+
    body+"</body></html>";
}
function leadSrc(payload){ const v = String((payload && payload.leadSource) || "").replace(/[^A-Za-z0-9_.\\- ]/g,"").trim().slice(0,80); return v || "website"; }
function j(o,s=200){ return new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json"}}); }
`;
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/worker.js', worker + fs.readFileSync('renewal-api.js','utf8'));
console.log('Built dist/worker.js —', worker.length, 'bytes,', Object.keys(routes).length, 'routes + /api/submit');
