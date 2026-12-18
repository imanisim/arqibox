(() => {
 const icons={draft:"⌑",bim:"▱",map:"◎",graphic:"✎",document:"▤",team:"⊞",government:"▥",portal:"↗",contact:"✉",work:"▧"};
 const $=s=>document.querySelector(s);
 const initialHero=$("#hero-image")?.getAttribute("src")||"";
 const menu=$(".menu-toggle"),nav=$(".nav");
 if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close menu":"Open menu")});nav.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")})}
 const yr=$("#year");if(yr)yr.textContent=String(new Date().getFullYear());
 function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el}
 function icon(key){const el=node("span","ico",icons[key]||icons.work);el.setAttribute("aria-hidden","true");return el}
 function safeImage(s){if(!s)return "";if(s==="@illustration")return initialHero||window.ARQ_ILLUSTRATION||"";if(/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s))return s;try{const u=new URL(s,location.origin);return u.protocol==="https:"||u.origin===location.origin?u.href:""}catch{return ""}}
 function addImage(parent,src,alt,cls){const url=safeImage(src);if(!url)return;const img=node("img",cls);img.src=url;img.alt=alt||"";img.loading="lazy";img.addEventListener("error",()=>img.remove(),{once:true});parent.append(img);return img}
 const fallback={services:[{title:"CAD drafting",description:"Drawing production, redlines and conversion.",icon:"draft",service:"CAD drafting / redlines"},{title:"Revit & BIM",description:"Model and drawing-set support.",icon:"bim",service:"Revit / BIM support"},{title:"GIS & mapping",description:"Digital maps and spatial graphics.",icon:"map",service:"GIS / mapping"},{title:"Graphic design",description:"Reports and visual communication.",icon:"graphic",service:"Graphic design / technical documents"}],featuredWorks:[],illustration:{title:"Technical design production",caption:"Illustrative image — not a completed client project",image:"@illustration",alt:"Architectural drafting worktable illustration"}};
 function render(data){
  const cards=$("#services-cards");if(cards){cards.replaceChildren();for(const item of data.services||[]){const card=node("article","service-card");addImage(card,item.image,item.alt,"card-image");card.append(icon(item.icon));card.append(node("h3",null,item.title),node("p",null,item.description));const a=node("a","text-link","Request this service ↗");a.href="/clients/?service="+encodeURIComponent(item.service||item.title);card.append(a);cards.append(card)}}
  const approved=(data.featuredWorks||[]).filter(x=>x.approved===true&&x.title&&safeImage(x.image));
  const work=$("#work-cards"),empty=$("#work-empty");if(work){if(empty)empty.hidden=approved.length>0;work.hidden=!approved.length;work.replaceChildren();for(const item of approved){const c=node("article","work-card");addImage(c,item.image,item.alt||item.title);const meta=node("div","work-meta");meta.append(node("h3",null,item.title),node("small",null,item.caption||"Completed work"));if(item.description)meta.append(node("p",null,item.description));c.append(meta);work.append(c)}}
  const hero=$("#hero-image"), cap=$("#hero-title"), sub=$("#hero-caption"), controls=$("#hero-controls");if(hero){const entries=approved.length?approved:[data.illustration||fallback.illustration];let ix=0;const show=()=>{const e=entries[ix];const source=safeImage(e.image);if(source)hero.src=source;hero.alt=e.alt||e.title||"";cap.textContent=e.title;sub.textContent=e.caption||(approved.length?"Completed work":"Illustrative image");};show();if(controls){controls.hidden=entries.length<2;$("#hero-prev")?.addEventListener("click",()=>{ix=(ix+entries.length-1)%entries.length;show()});$("#hero-next")?.addEventListener("click",()=>{ix=(ix+1)%entries.length;show()})}}
 }
 if($("#services-cards")||$("#hero-image")||$("#work-cards"))fetch("/site-content.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(render).catch(()=>render(fallback));
 
 const gallery=$("#instagram-gallery");
 if(gallery){
  function postURL(s){try{const u=new URL(s);return u.protocol==="https:"&&["www.instagram.com","instagram.com"].includes(u.hostname)&&/^\/(?:p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)?u.href:"";}catch{return ""}}
  async function updateInstagram(){
   try{
    const res=await fetch("https://fbxwgqlixobamqhnxqjp.supabase.co/functions/v1/instagram-feed",{signal:AbortSignal.timeout(12000)});if(!res.ok)return;const d=await res.json();if(!Array.isArray(d.posts)||d.posts.length!==3)return;
    const posts=d.posts.map(p=>({...p,url:postURL(p.permalink),src:safeImage(p.image)}));if(posts.some(p=>!p.url||!p.src))return;
    const fresh=posts.map(p=>{const a=node("a","work-card");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";const image=node("img");image.src=p.src;image.alt=p.type==="reel"?"ARQ.WELL reel cover":"ARQ.WELL Instagram post";const meta=node("div","work-meta");const date=new Date(p.timestamp);meta.append(node("h3",null,p.type==="reel"?"Instagram reel":"Instagram post"),node("small",null,Number.isFinite(date.getTime())?date.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"@arq.well"),node("span","text-link","View on Instagram ↗"));a.append(image,meta);return a;});
    // Preserve the locally saved images if a CDN image cannot load.
    await Promise.all(fresh.map(a=>new Promise((resolve,reject)=>{const img=a.querySelector("img");if(img.complete&&img.naturalWidth){resolve();return;}img.onload=resolve;img.onerror=reject;setTimeout(reject,10000)})));
    gallery.replaceChildren(...fresh);const label=$("#ig-status");if(label)label.textContent="Latest posts from @arq.well";
   }catch{}
  }
  updateInstagram();setInterval(updateInstagram,300000);
 }
})();