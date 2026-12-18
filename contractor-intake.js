(() => {
"use strict";
const form=document.querySelector("#contractor-form");
if(!form)return;
const $=id=>document.getElementById(id),cfg=window.ARQWELL_INTAKE_CONFIG||{};
const type=$("submission-type"),org=$("organization"),engagement=$("engagement"),message=$("form-message"),button=$("contractor-submit");
let widget=null,token="",submitting=false,done=false;
function status(text,error=false){message.textContent=text;message.hidden=false;message.classList.toggle("error",error);}
function sync(){const vendor=type.value==="vendor";org.required=vendor;$("organization-label").textContent=vendor?"Company / organization *":"Company / organization (optional)";$("role-label").textContent=vendor?"Services offered *":"Desired role *";$("resume-label").textContent=vendor?"Capability statement PDF (up to 5 MB)":"Résumé PDF (up to 5 MB)";$("resume-url-label").textContent=vendor?"Capability statement link":"Résumé link";$("engagement-wrap").hidden=vendor;engagement.disabled=vendor;engagement.required=!vendor; }
type.addEventListener("change",sync);sync();
function enable(){button.disabled=!token||submitting||done;}
function verifyReset(){token="";enable();if(widget!==null&&window.turnstile){try{window.turnstile.reset(widget);}catch{}}}
function turnstileReady(){if(!cfg.turnstileSiteKey){status("Verification is not configured. Please contact ARQWELL.",true);return;}try{widget=window.turnstile.render("#turnstile",{sitekey:cfg.turnstileSiteKey,action:"contractor_intake",callback:value=>{token=value;enable();},"expired-callback":()=>{token="";enable();},"error-callback":()=>{token="";enable();status("Verification could not load. Please refresh and try again.",true);}});}catch{status("Verification is unavailable. Please refresh or contact ARQWELL.",true);}}
if(window.turnstile)turnstileReady();else{const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;s.onload=()=>window.turnstile?.ready(turnstileReady);s.onerror=()=>status("Verification could not load. Please refresh or contact ARQWELL.",true);document.head.append(s);}
const getFile=id=>$(id).files[0];
function validFile(file,max){return !file||(file.name.toLowerCase().endsWith(".pdf")&&(!file.type||file.type==="application/pdf")&&file.size>4&&file.size<=max*1024*1024);}
function link(value){const s=value.trim();if(!s)return "";const u=new URL(/^https?:\/\//i.test(s)?s:"https://"+s);if(!["http:","https:"].includes(u.protocol)||!u.hostname.includes(".")||u.username||u.password||/\s/.test(s))throw Error("Enter valid public document or website links.");return u.href;}
form.addEventListener("submit",async e=>{
 e.preventDefault();if(done||submitting)return;if(!form.reportValidity())return;
 if(!token){status("Complete the verification before submitting.",true);return;}
 const resume=getFile("resume"),portfolio=getFile("portfolio");if(!validFile(resume,5)){status("Choose a résumé or capability statement PDF no larger than 5 MB.",true);$("resume").focus();return;}
 if(!validFile(portfolio,15)){status("Choose a portfolio PDF no larger than 15 MB, or use a portfolio link.",true);$("portfolio").focus();return;}
 const values=new FormData(form);const payload=Object.fromEntries(values.entries());delete payload.resume;delete payload.portfolio;delete payload["cf-turnstile-response"];
 try{for(const k of ["resume_url","portfolio_url","company_website"])payload[k]=link(String(payload[k]||""));}catch(error){status(error.message,true);return;}
 if(!resume&&!payload.resume_url){status("Please upload your résumé or capability statement, or provide a link.",true);$("resume").focus();return;}
 payload.engagement=type.value==="vendor"?"Vendor / subcontractor":engagement.value;
 payload.consent=$("consent").checked;payload.turnstile_token=token;
 const data=new FormData();data.append("payload",JSON.stringify(payload));if(resume)data.append("resume",resume.type==="application/pdf"?resume:new File([resume],resume.name,{type:"application/pdf"}));if(portfolio)data.append("portfolio",portfolio.type==="application/pdf"?portfolio:new File([portfolio],portfolio.name,{type:"application/pdf"}));
 submitting=true;enable();button.textContent="Submitting…";status("Uploading your application. Please keep this page open.");
 try{const response=await fetch("https://fbxwgqlixobamqhnxqjp.supabase.co/functions/v1/contractor-intake",{method:"POST",body:data});const result=await response.json().catch(()=>({}));if(!response.ok||result.success!==true||!result.reference)throw Error(result.error||"Unable to confirm your application. Please try again.");
 done=true;form.reset();form.hidden=true;status("Application received. Reference: "+result.reference+". ARQWELL will review your information and contact you if there is a suitable opportunity.");message.setAttribute("tabindex","-1");message.focus();
 }catch(err){status(err.message||"The application was not confirmed. Please try again.",true);verifyReset();}finally{submitting=false;button.textContent="Submit application ↗";enable();}
});
})();