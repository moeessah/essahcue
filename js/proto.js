/* ===== one card animates at a time (the three "More of Y/n" tiles take turns; hover or focus takes over) ===== */
(()=>{
  let last=null,since=0;
  const slot=t=>t&&t.hasAttribute('data-rewind-demo')?18000:10000;
  const onScreen=t=>{const r=t.getBoundingClientRect(),h=innerHeight,v=Math.min(r.bottom,h)-Math.max(r.top,0);return v>=Math.min(r.height,h)*.45};
  window.__tileActive=tile=>{
    const tiles=[...document.querySelectorAll('.trio .tile:not(.friends-tile)')];
    const user=tiles.find(t=>t.matches(':hover')||t.contains(document.activeElement));
    if(user){last=user;since=Date.now();return user===tile}
    const vis=tiles.filter(onScreen);
    if(!vis.length)return false;
    if(!last||!vis.includes(last)||Date.now()-since>slot(last)){
      const i=vis.indexOf(last);last=vis[(i+1)%vis.length];since=Date.now();
    }
    return last===tile;
  };
})();
/* Y/n phone prototype: Play and Write demos, plus the three feature cards (Rewind, Characters, Community).
   One file, one scope: nothing here leaks into the page. Image paths point at images/. */
(()=>{
/* ===== cast.js ===== */
/* Character data. One place for everything a profile card needs.
   - PROFILES: the three characters in The Midnight Letter, plus everyone in the writer's cast picker.
   - SHOWCASE: the characters that rotate through the "They have opinions about you" tile.
   Fields a card can use: role, tagline, traits, voice, wants, secret, unlock, hue.
   Anything missing is simply left off the card, so a short entry is fine.
   unlock says when the secret opens: {trust: 3} is the fourth rung of that character's trust scale.
   reacts is the verb on the chip that appears in the chat when their trust moves. */
const PROFILES = {
  elias: {
    name: "Elias", hue: "#e8438f",
    role: "Third-year, scholarship student",
    tagline: "Knows who sealed the letter.",
    traits: ["Guarded", "Loyal", "Bad at lying"],
    voice: "Not here. Walk with me.",
    wants: "To find his brother before the people behind the seal do.",
    secret: "He thought he had burned their last letter. He hadn’t, and he checks the drawer every night.",
    unlock: { trust: 3 },
    reacts: { up: "softens", down: "pulls away" }
  },
  rowan: {
    name: "Rowan", hue: "#3a2ee0",
    role: "Second-year, old family",
    tagline: "Always knows where you are.",
    traits: ["Teasing", "Observant", "Unserious on purpose"],
    voice: "Funny. I thought you’d open it sooner.",
    wants: "To be the one who tells you first.",
    secret: "He has been reading Elias’s post since term started. He says it’s for fun.",
    unlock: { trust: 3 },
    reacts: { up: "grins", down: "loses interest" }
  },
  seraphine: {
    name: "Seraphine", hue: "#25793a",
    role: "Prefect, final year",
    tagline: "Decides who stays in the room.",
    traits: ["Composed", "Strategic", "Rarely wrong"],
    voice: "Keep your voices down. Someone is always listening.",
    wants: "To end this quietly, on her terms.",
    secret: "She knew the crest the moment she saw it. She still hasn’t said whose it is.",
    unlock: { trust: 3 },
    reacts: { up: "nods", down: "cools" }
  },

  /* Writer cast picker. Short on purpose: enough to choose by. */
  aurelian: { name: "Aurelian", hue: "#8a5a00", role: "Heir to a failing house", tagline: "Charming until the bill arrives.", traits: ["Polished", "Proud", "Secretly broke"], voice: "I never said it was a good plan." },
  cleo:     { name: "Cleo",     hue: "#b4236a", role: "Student newspaper editor", tagline: "Prints first, apologises later.", traits: ["Nosy", "Fast", "Fearless"], voice: "Off the record? Sure. Which record?" },
  dani:     { name: "Dani",     hue: "#d98200", role: "Your oldest friend", tagline: "Has opinions about your taste.", traits: ["Blunt", "Funny", "On your side"], voice: "I’m not saying I told you so. I’m saying it quietly." },
  dante:    { name: "Dante",    hue: "#7a1f3d", role: "Keeper of the east wing", tagline: "Protective to a fault.", traits: ["Watchful", "Tender", "Stubborn"], voice: "You weren’t supposed to find this." },
  ilvara:   { name: "Ilvara",   hue: "#2a1fa8", role: "Exiled court mage", tagline: "Remembers every promise made to her.", traits: ["Patient", "Exact", "Unforgiving"], voice: "Oaths are cheap. Memory isn’t." },
  jaylen:   { name: "Jaylen",   hue: "#1c6e4f", role: "Captain of the rowing team", tagline: "Up at five, sorry about it.", traits: ["Steady", "Warm", "Competitive"], voice: "Come watch. Bring a coat." },
  kai:      { name: "Kai",      hue: "#0a6fa8", role: "Ferry pilot", tagline: "Knows the harbour and who sails at night.", traits: ["Easygoing", "Sharp-eyed", "Hard to rattle"], voice: "Sit. The crossing’s long." },
  kestrel:  { name: "Kestrel",  hue: "#9c3d12", role: "Mercenary with a conscience", tagline: "Takes the job, then second-guesses it.", traits: ["Dry", "Capable", "Conflicted"], voice: "I’m paid to ask no questions. I have several." },
  lucian:   { name: "Lucian",   hue: "#ff5fa8", role: "Night-shift archivist", tagline: "Has read your file. All of it.", traits: ["Quiet", "Thorough", "Hard to read"], voice: "The archive is closed. Come in anyway." },
  noor:     { name: "Noor",     hue: "#a61e4d", role: "Rival and study partner", tagline: "Wants to beat you fairly.", traits: ["Driven", "Honest", "Competitive"], voice: "Again. And this time, try." },
  soren:    { name: "Soren",    hue: "#2b6a8f", role: "Winter-term transfer", tagline: "Says little, notices everything.", traits: ["Reserved", "Kind", "Curious"], voice: "I’ll wait. I’m good at it." },
  wren:     { name: "Wren",     hue: "#5c7c1a", role: "Greenhouse caretaker", tagline: "Talks to plants, listens to you.", traits: ["Gentle", "Odd", "Loyal"], voice: "Mind the third step. It bites." },
  wyatt:    { name: "Wyatt",    hue: "#8c4a1e", role: "Town deputy", tagline: "Writes you up, then walks you home.", traits: ["Steady", "Dry", "Fair"], voice: "Evening. Not a word about the curfew." }
};

/* Showcase tile. Written without seeing the portraits, so check each one against its image.
   Pronouns are avoided on purpose so a mismatch can't read wrong. */
const SHOWCASE = [
  { id: "lucien",    name: "Lucien",    hue: "#6d2a4f", role: "Crown prince",         tagline: "Hasn’t smiled since the coronation rehearsal.", traits: ["Cold", "Secretly soft"] },
  { id: "rhett",     name: "Rhett",     hue: "#7a4a1d", role: "Small-town sheriff",   tagline: "Writes you a ticket, then walks you home.",      traits: ["Steady", "Dry humour"] },
  { id: "nova",      name: "Nova",      hue: "#2a4a9c", role: "Starship pilot",       tagline: "Flies fast and apologises never.",               traits: ["Reckless", "Loyal"] },
  { id: "elara",     name: "Elara",     hue: "#4a3a8f", role: "Court archivist",      tagline: "Remembers everything you tell her.",             traits: ["Calm", "Unsettling"] },
  { id: "jude",      name: "Jude",      hue: "#8a3b2e", role: "Barista and ex-rival", tagline: "Knows your order and your worst year.",          traits: ["Warm", "Needles you"] },
  { id: "cassian",   name: "Cassian",   hue: "#4d1f3a", role: "Immortal, between hobbies", tagline: "Has had centuries to get over you. Hasn’t.", traits: ["Patient", "Dramatic"] },
  { id: "seraphine", name: "Seraphine", hue: "#25793a", role: "Prefect, final year",  tagline: "Decides who stays in the room.",                 traits: ["Composed", "Strategic"] },
  { id: "ambrose",   name: "Ambrose",   hue: "#33405c", role: "The family’s accountant", tagline: "Keeps the books and the secrets.",            traits: ["Precise", "Dangerous in a cardigan"] },
  { id: "koa",       name: "Koa",       hue: "#0b7a75", role: "Lifeguard",            tagline: "Pulls you out of the water, then out of your head.", traits: ["Easygoing", "Observant"] },
  { id: "valeria",   name: "Valeria",   hue: "#8c1d2f", role: "Rebel captain",        tagline: "Won’t kneel. Will negotiate.",                   traits: ["Fierce", "Quick"] },
  { id: "dorian",    name: "Dorian",    hue: "#5b4a14", role: "Gallery owner",        tagline: "Collects beautiful things. Currently interested in you.", traits: ["Charming", "Vain"] }
];

/* Look a character up by id or display name. Unknown names get a plain card instead of an error,
   so a writer can type any cast member and the card still opens. */
const profileFor = key => {
  const k = String(key || "").trim().toLowerCase();
  return PROFILES[k] || { name: String(key || "Character"), hue: "#5c5a78", role: "Character in your story" };
};

/* ===== story.js ===== */
/* Interactive Elias reader: dialogue, choices, rewind and relationship state. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let you="";
const visitor=()=>you.trim();
/* Name tokens. {Y/n} is the reader, {Y/n’s} is the possessive, {, name} is an optional ", Sam".
   With no name they fall back to "you", "your" and nothing, and capitalise at the start of a sentence,
   so the text reads like a person wrote it. Everything runs in one pass, so a name that looks like a
   token can never be expanded a second time. */
// Backup name used when the reader hasn't typed one. Change it here, or set USE_FALLBACK_NAME to false to go back to "you".
const FALLBACK_NAME="Sam",USE_FALLBACK_NAME=true;
const TOKEN=/\{, name\}|\{Y\/n(’s|'s)?\}(?:(\s+)([A-Za-z’']+)(?:(\s+)([A-Za-z’']+))?)?/g;
// With no name the subject becomes "you", so the verb after it has to agree: "{Y/n} opens" reads "You open".
const IRREGULAR={is:"are",was:"were",has:"have",does:"do",goes:"go","isn’t":"aren’t","wasn’t":"weren’t","hasn’t":"haven’t","doesn’t":"don’t"};
const ADVERB=/^(always|never|sometimes|still|just|also|only|often|really|even|almost|quietly|slowly)$/i;
const NOT_VERBS=/^(always|sometimes|perhaps|towards|as|us|this|his|its|yes|less|unless|across|besides|plus|thus|alas)$/i;
const toYou=w=>{
  const k=w.toLowerCase().replace(/'/g,"’");
  if(IRREGULAR[k])return IRREGULAR[k];
  if(NOT_VERBS.test(w)||/(ss|us|is)$/i.test(w))return w;
  if(/ies$/i.test(w))return w.slice(0,-3)+"y";
  if(/(ch|sh|ss|x|z)es$/i.test(w))return w.slice(0,-2);
  return /s$/i.test(w)?w.slice(0,-1):w;
};
const fillName=(raw,mark=false)=>String(raw).replace(TOKEN,(m,poss,gap,word,gap2,word2,at,str)=>{
  const W=x=>mark?`\u0001${x}\u0002`:x;
  const real=visitor(),name=real||(USE_FALLBACK_NAME?FALLBACK_NAME:"");
  if(m==="{, name}")return real?`, ${real}`:"";
  const tail=(gap||"")+(word||"")+(gap2||"")+(word2||"");
  if(name)return W(poss?name+(/s$/i.test(name)?"’":"’s"):name)+tail;
  const start=/(^|[.!?…]["”’)]*\s+|\n\s*)$/.test(str.slice(0,at)),you=poss?"your":"you";
  return W(start?you[0].toUpperCase()+you.slice(1):you)+(poss||!word?tail:ADVERB.test(word)&&word2?gap+word+gap2+toYou(word2):gap+toYou(word)+(gap2||"")+(word2||""));
});
const youLabel=()=>visitor()||"You";
const lineHtml=text=>escapeHtml(fillName(text)).replace(/\*(.+?)\*/g,"<em>$1</em>");
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

const phoneEl=$(".phone"),screen=$("#screen"),reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const APPROACH={challenge:"Confrontational",support:"Supportive",affection:"Affectionate",fear:"Cautious",inquiry:"Curious",neutral:"Unpredictable"};
const mood=
["guarded","wary","curious","warm","devoted"];
let st={reply:null,d:0,m:1,o:[1,1],totalDelta:0,approach:null,revelation:null};
const hintText=()=>visitor()?`Reply as ${visitor()}…`:"Say something…";
const hint=()=>escapeHtml(hintText());
let nameDismissed=false;
/* The name question lives inside the story, as a small card the scene pauses on. Skip falls back to FALLBACK_NAME. */
const nameCard=()=>`<form class="name-card" id="name-add"><b>What should they call you?</b><div class="nc-row"><input maxlength="14" placeholder="Your name" aria-label="What should the characters call you?" autocomplete="given-name"><button type="submit">Add</button></div><button type="button" class="nc-skip" data-skip-name>${USE_FALLBACK_NAME?`Skip, call me ${FALLBACK_NAME}`:"Skip"}</button></form>`;
const nameChip=()=>{const n=visitor()||(USE_FALLBACK_NAME?FALLBACK_NAME:"");return n?`Playing as ${escapeHtml(n)}`:"Playing as yourself"};
let nameWait=null;
function settleName(){
  const card=$("#name-add");
  if(card)card.outerHTML=`<p class="name-set" data-name-set>${nameChip()}</p>`;
  const done=nameWait;nameWait=null;if(done)done();
}
function askName(){return new Promise(done=>{nameWait=done;storyAdd(nameCard())})}
const CAST_ART={Elias:"images/story-elias-card.webp",Rowan:"images/story-rowan-card.webp",Seraphine:"images/story-seraphine-card.webp"};
const castArt=name=>CAST_ART[name]||`images/cast-${name.toLowerCase()}.webp`;
const castPortrait=name=>castArt(name);
const DEMO_CAST=[{id:"elias",name:"Elias",hue:"#e8438f"},{id:"rowan",name:"Rowan",hue:"#3a2ee0"},{id:"seraphine",name:"Seraphine",hue:"#25793a"}];
const ICON={close:`<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>`,back:`<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>`,share:`<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/></svg>`,rewind:`<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>`,heart:`<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`,comment:`<svg viewBox="0 0 24 24"><path d="M5 5h14v10H10l-5 4z"/></svg>`,play:`<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>`,search:`<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>`,bell:`<svg viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/></svg>`,home:`<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8h-5v-5H9v5H4z"/></svg>`,create:`<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,inbox:`<svg viewBox="0 0 24 24"><path d="M4 13l2-8h12l2 8v6H4zM4 13h5a3 3 0 0 0 6 0h5"/></svg>`,close:`<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>`,people:`<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M15 6.5a3 3 0 0 1 0 5.5M17 14a5 5 0 0 1 3.5 5"/></svg>`,hash:`<svg viewBox="0 0 24 24"><path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/></svg>`,lines:`<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h16"/></svg>`,notebook:`<svg viewBox="0 0 24 24"><path d="M6 4h10l3 3v13H6zM9 9h6M9 13h6"/></svg>`,info:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.5"/></svg>`,send:`<svg viewBox="0 0 24 24"><path d="M12 18.5V6M6.5 11.5L12 6l5.5 5.5"/></svg>`};
const COMMENTS=[
 {u:"sera",av:1,t:"the way chapter two ends?? I need a minute",age:"21h",n:32,open:true,re:[{u:"midnight_m",av:2,t:"Same. Don’t read the comments before you finish it.",age:"21h",n:1,liked:true},{u:"sera",av:1,t:"@midnight_m too late",age:"21h",n:1}]},
 {u:"crowngoblin",av:3,t:"Why does Rowan always know where I am",age:"20h",n:9,re:[{u:"plotholepoet",av:4,t:"he’s watching, obviously",age:"19h",n:3},{u:"thistle",av:5,t:"this is a Seraphine plot and I will not be taking questions",age:"19h",n:5}]},
 {u:"plotholepoet",av:4,t:"This is the first story that’s felt like it was written for me",age:"18h",n:14,re:[]}
];
const commentRow=c=>`<div class="cm${c.re?"":" cm-reply"}"><img src="images/avatar-w${c.av}.webp" alt=""><div><b>${escapeHtml(c.u)}</b><p>${escapeHtml(c.t)}</p><small>${c.age} · Reply</small></div><button type="button" class="c-like" data-like="${c.n-(c.liked?1:0)}" aria-pressed="${!!c.liked}" aria-label="Like">${ICON.heart}<span>${c.n}</span></button></div>`;
const commentThread=c=>`${commentRow(c)}${c.re.length?`<button type="button" class="c-toggle" data-thread aria-expanded="${!!c.open}">${c.open?"Hide":`View ${c.re.length} replies`}</button><div class="c-thread"${c.open?"":" hidden"}>${c.re.map(commentRow).join("")}</div>`:""}`;
const commentsTotal=()=>COMMENTS.reduce((n,c)=>n+1+c.re.length,0);
const commentsList=()=>`<b class="c-count">${commentsTotal()} Comments</b><div class="c-list">${COMMENTS.map(commentThread).join("")}</div><form class="c-compose" data-compose><img src="images/avatar-w6.webp" alt=""><input maxlength="140" placeholder="Comment" aria-label="Write a comment" autocomplete="off"><button type="submit" aria-label="Post comment">${ICON.send}</button></form>`;
const commentsSheet=()=>`<button type="button" class="c-scrim" data-close aria-label="Close comments"></button><div class="c-sheet" id="comments" role="dialog" aria-modal="true" aria-label="Comments" tabindex="-1">${commentsList()}</div>`;
const FEED=[
 {row:"Continue playing",cards:[
  {t:"The Midnight Letter",img:"story-cover",prev:"Elias: You weren’t supposed to find this.",open:true,ch:3,of:12},
  {t:"Lanternlight, Third Floor",img:"trend-lanternlight",prev:"Marlow: Don’t say it. If you say I look comfortable, I’ll move.",ch:5,of:9},
  {t:"Open Door Policy",img:"trend-open-door-policy",prev:"Pell: You said no five times. This is number six.",ch:1,of:8}]},
 {row:"Angsty leads",cards:[
  {t:"Forty-First Floor",img:"trend-forty-first-floor",prev:"Everyone on the forty-first floor is scared of him. You were sent up to fix the elevator.",hearts:"3.1k",plays:"84k"},
  {t:"Slow Fuse",img:"trend-slow-fuse",prev:"You’ve liked Kade since the entrance trials. He has no idea.",hearts:"1.4k",plays:"29.8k"},
  {t:"The Queen’s Second Heir",img:"trend-queens-second-heir",prev:"The queen has no children. Then you walk in with her mother’s ring and no explanation.",hearts:"2.6k",plays:"66.4k"}]}
];
const progress=c=>`<em class="fd-prog" style="--p:${Math.round(c.ch/c.of*100)}%"></em>`;
const feedHero=c=>`<button type="button" class="fd-card fd-hero" data-open><img src="images/${c.img}.webp" alt=""><span class="fd-hero-copy"><small>Jump back in</small><b>${escapeHtml(c.t)}</b><span>${escapeHtml(c.prev)}</span>${progress(c)}<i>${ICON.play}Continue</i></span></button>`;
const feedCard=c=>{const inner=`<span class="fd-cover"><img src="images/${c.img}.webp" alt="">${c.of?progress(c):""}</span><b>${escapeHtml(c.t)}</b><p>${escapeHtml(c.prev)}</p>${c.hearts?`<small>${ICON.heart}${c.hearts}${ICON.play}${c.plays}</small>`:`<small class="fd-resume">${ICON.play}Continue<span>Ch ${c.ch}/${c.of}</span></small>`}`;return c.open?`<button type="button" class="fd-card" data-open>${inner}</button>`:`<button type="button" class="fd-card" data-peek="${escapeHtml(c.t)}">${inner}</button>`};
const FEED_CATEGORIES=["For you","Slow burn","Mystery","Fluff & Angst","Fantasy","Romance","Dark academia"];
const FEED_TAGS={
 "The Midnight Letter":["Slow burn","Mystery","Romance","Dark academia"],
 "Lanternlight, Third Floor":["Fluff & Angst","Romance"],
 "Open Door Policy":["Mystery"],
 "Forty-First Floor":["Romance","Dark academia"],
 "Slow Fuse":["Fluff & Angst","Romance"],
 "The Queen’s Second Heir":["Fantasy","Romance"]
};
const matchesFeedCategory=card=>{const category=st.feedCategory||"For you";return category==="For you"||FEED_TAGS[card.t]?.includes(category)};
const feedPage=()=>{
 const category=st.feedCategory||"For you",filtered=category!=="For you",featured=FEED[0].cards[0];
 const cards=FEED.flatMap(row=>row.cards).filter(matchesFeedCategory);
 const shelves=FEED.map((row,i)=>({row:row.row,cards:i?row.cards:row.cards.slice(1)}));
 const body=filtered
  ?`<b class="fd-h">${escapeHtml(category)}</b><div class="fd-grid">${cards.map(feedCard).join("")}</div>`
  :feedHero(featured)+shelves.map(s=>`<b class="fd-h">${s.row}</b><div class="fd-row">${s.cards.map(feedCard).join("")}</div>`).join("");
 return `<header class="fd-top"><span class="fd-search">${ICON.search}<span>Search stories</span></span><span class="fd-bell" aria-hidden="true">${ICON.bell}</span><img src="images/avatar-w6.webp" alt=""></header><div class="fd-pills" role="group" aria-label="Filter stories">${FEED_CATEGORIES.map(name=>`<button type="button" data-feed-category="${escapeHtml(name)}" aria-pressed="${category===name}">${escapeHtml(name)}</button>`).join("")}</div><div class="fd-body">${body}</div><div class="fd-tabs" aria-hidden="true"><span class="on">${ICON.home}</span><span>${ICON.create}</span><span>${ICON.inbox}</span></div>`;
};

const hd=(t,s,img)=>`<div class="s-top" style="--img:url(${`images/${img||"story-stage.webp"}`})"><button type="button" class="s-icon" data-n="0" aria-label="Back to the start">${ICON.back}</button><small>${s}</small><b>${t}</b></div>`;
const V=[
()=>st.open?`<header class="s-bar"><button type="button" class="s-icon" data-feed aria-label="Back to the feed">${ICON.back}</button><b>The Midnight Letter</b><span class="s-icon" aria-hidden="true">${ICON.share}</span></header><div class="story-preview"><img class="sp-cover" src="images/story-cover.webp" alt="Cover of The Midnight Letter"><p>A secluded academy. A sealed letter. Two boys who know more than they admit. Slow burn, secrets and rainy nights.</p><div class="chips"><span>Romance</span><span>Mystery</span><span>Academy</span><span>Slow burn</span></div><div class="sp-guide"><small>Play guide</small><blockquote>You play ${visitor()?`${escapeHtml(visitor())}, `:""}the new arrival who finds the letter. Elias keeps secrets. Rowan plays games. Pick whose side you start on.</blockquote><div class="sp-paths"><button type="button" data-path="elias">Start with Elias</button><button type="button" data-path="rowan">Start with Rowan</button></div></div><div class="sp-by"><img src="images/avatar-w1.webp" alt=""><span>@caelune ·</span><button type="button" data-follow aria-pressed="${!!st.followed}">${st.followed?"Following":"Follow"}</button></div><small>Created 5 days ago</small><div class="sp-stats"><span>${ICON.heart}98k</span><span>${ICON.comment}7</span><span>${ICON.play}1.2m</span><span>${ICON.share}</span></div></div><div class="story-dock"><form class="story-entry" id="start"><input maxlength="180" placeholder="${hint()}" aria-label="Start the story" autocomplete="off"><button aria-label="Start playing" type="submit">${ICON.send}</button></form></div>`:feedPage(),
()=>`<header class="s-bar${storyDraft?" s-dark":""}"><button type="button" class="s-icon" data-n="0" aria-label="Back to the story">${ICON.back}</button><div><b>${storyDraft?"Your story":"The Midnight Letter"}</b><small id="story-take" hidden></small></div><span class="s-tools"><button type="button" class="s-icon" data-rewind aria-label="Rewind your last reply" hidden>${ICON.rewind}</button><button type="button" class="s-icon" data-comments aria-label="Open comments">${ICON.comment}</button><span class="s-icon" aria-hidden="true">${ICON.share}</span></span></header>${storyDraft?`<div class="cr-castbar">${storyCast().map(c=>`<button type="button" data-profile="${escapeHtml(c.id)}" aria-label="See ${escapeHtml(c.name)}’s card">${avatarHtml(c.name,c.hue)}<span>${escapeHtml(c.name)}</span></button>`).join("")}</div>`:""}<div class="story-log" id="log" role="log" aria-live="polite" aria-relevant="additions">${storyDraft?"":sceneHeader()}</div><p class="story-typing" id="story-typing" hidden></p><div class="story-dock"><form class="story-entry" id="own"><input maxlength="180" placeholder="${hint()}" aria-label="Your reply" autocomplete="off"><button aria-label="Send reply" type="submit">${ICON.send}</button></form></div>`,
()=>`${hd("Your impact","Replies shape the story")}<div class="s-body"><p class="you">You: \u201c${escapeHtml(st.reply||"No reply yet")}\u201d</p><div class="imp"><span><b>${escapeHtml(storyCast()[0].name)}</b> trusts you <em>${st.totalDelta>0?"+"+st.totalDelta:st.totalDelta===0?"0":String(st.totalDelta)}</em></span><div class="meter"><i id="m"></i></div><small>${mood[st.m]}</small></div><div class="imp"><span><b>Your approach</b> ${escapeHtml(st.approach||"Undecided")}</span></div><div class="imp"><span><b>The letter</b> ${escapeHtml(st.revelation||"Still a mystery")}</span></div></div><button class="go" data-n="3">See your path</button>`,
()=>{
const tab=st.tab||"path";
const rel=storyCast().map((c,i)=>[c,standing(i).label,standing(i).p]);
const path=`<ol class="path">${storyScript().chapters.map((t,i)=>`<li class="${i<2?"d":i===2?"n":"l"}"><small>Chapter ${i+1}${i===2?" \u00B7 you are here":""}</small><b>${t}</b>${i===2?`<p>You: \u201c${escapeHtml(st.reply||"No reply yet")}\u201d</p>`:""}</li>`).join("")}</ol>`;
const people=`<ul class="rel">${rel.map(([c,l,p])=>`<li><button type="button" class="rel-open" data-profile="${escapeHtml(c.id)}" aria-label="See ${escapeHtml(c.name)}’s profile">${avatarHtml(c.name,c.hue)}<span><b>${escapeHtml(c.name)}<small>${l}</small></b><i style="--p:${Math.round(p*100)}%"></i></span></button></li>`).join("")}</ul>`;
const tabs=[["path","Your path"],["rel","Relationships"]].map(([k,t])=>`<button type="button" role="tab" aria-selected="${tab===k}" data-tab="${k}">${t}</button>`).join("");
return `${hd("Your path","Chapter 03 of 12")}<div class="s-body"><div class="s-tabs" role="tablist">${tabs}</div>${tab==="path"?path:people}</div><a class="go" href="#get">Play the rest in the app</a>`},
()=>`${V[1]()}${commentsSheet()}`
];
const STORY={
start:{nar:["The corridor lights flicker once and settle.","The wax seal is still warm under your thumb."],say:"You weren’t supposed to find this{, name}.",cast:[["rowan","*leaning against the wall* Funny. I thought you’d open it sooner."],["seraphine","Keep your voices down. Someone is always listening."]]},
warn:{nar:["Elias steps closer, his voice low."],say:"Be careful{, name}. Some truths are dangerous.",cast:[["rowan","*not quite laughing* Dramatic. But he isn’t wrong."]]},
paths:{
 elias:[["elias","*stepping between you and the others* Not here. Walk with me."],["rowan","*calling after you* Don’t tell her everything, Elias!"]],
 rowan:[["rowan","*pushing off the wall with a grin* Finally, someone curious. Elias has been hiding that since Tuesday."],["elias","Rowan."],["seraphine","Sit. All of you. That letter came from someone who knows us, and I want to know how."]]},
reveal:{nar:["He glances toward the corridor before closing the door.","For a moment, the only sound is the paper shifting between your fingers."],say:"The seal belongs to the people who took my brother. I thought I had destroyed their last letter.",cast:[["seraphine","*closing the door* Then none of us leaves until this is settled."]]},
chapters:["A New Arrival","Whispers","The Letter","Hidden Motives"],
responses:{warn:{
   inquiry:"Because that letter was addressed to you. And I was afraid you would read it.",
   challenge:"I hid it because I was scared, not because I thought you were foolish.",
   support:"I know you want answers. I do too. I just need you to understand the risk.",
   fear:"You have every reason to be afraid. I won’t ask you to pretend otherwise.",
   affection:"If you matter to me, that makes the truth harder to say. Not easier.",
   neutral:"I should have told you about it sooner."
  },reveal:{
   inquiry:"The handwriting on that envelope was copied from mine. Whoever sent it wants you to trust it.",
   challenge:"You’re right. I kept you outside the truth, and that was my mistake.",
   support:"Then I won’t face this alone. But you need to know what we’re walking into.",
   fear:"We can leave this room. I won’t make you decide anything tonight.",
   affection:"I wanted to keep you away from this. I realise that’s not the same as protecting you.",
   neutral:"I don’t have every answer. But I’ll stop hiding the ones I do have."
  }},
end:{lines:["Then stay. We can look for him together—but I need your word that you’ll be careful.","I don’t expect you to forgive me. The letter is yours to keep. What happens next is your choice.","I can’t ask you to trust me yet. I’ll show you what I know, and you can decide."],revelation:"The seal is linked to Elias’s missing brother",nar:"Beyond the door, the footsteps stop."}
};
const sceneHeader=()=>`<header class="scene"><div class="scene-art"><img src="images/story-stage.webp" alt=""><small>Chapter 1</small><h2>${escapeHtml(storyScript().chapters[0])}</h2></div><div class="scene-cast" role="group" aria-label="In this scene">${storyCast().map((c,i)=>`<button type="button" class="cast-chip" data-profile="${escapeHtml(c.id)}" style="--hue:${c.hue};--i:${i}">${avatarHtml(c.name,c.hue)}<span>${escapeHtml(c.name)}</span></button>`).join("")}</div></header>`;
const STORY_ORDER=["start","warn","reveal"];
let storyDraft=null,storyTake=1,currentStep=0,storyGen=0,storyBeat="start",storyReplies=[],storyHistory=[],storyEnding=false,storyFinished=false;
const storyScroll=()=>{const l=$("#log");if(l)requestAnimationFrame(()=>l.scrollTo({top:l.scrollHeight,behavior:reduce?"instant":"smooth"}))};
const storySleep=ms=>new Promise(resolve=>setTimeout(resolve,reduce?0:ms));
function storyAdd(html){const l=$("#log");if(!l)return;l.insertAdjacentHTML("beforeend",html);storyScroll()}
function storyDock(open){const f=$("#own");if(!f)return;f.dataset.busy=!open;f.querySelector("input").disabled=!open;f.querySelector("button").disabled=!open}
const storyCast=()=>storyDraft?storyDraft.cast.slice(0,3).map((name,i)=>({id:name,name,hue:DEMO_CAST[i].hue})):DEMO_CAST;
const castMember=id=>storyCast().find(c=>c.id===id);
/* Trust, per character. The lead lives in st.m, the other two in st.o. Each one has their own scale of words,
   and their own taste: Rowan enjoys being challenged, Seraphine wants steadiness. Anyone else gets the defaults. */
const MOODS={rowan:["bored","a stranger","amused","charmed","hooked"],seraphine:["dismissive","wary","assessing","respectful","allied"]};
const TASTE={rowan:{inquiry:1,affection:1,challenge:1,fear:-1},seraphine:{support:1,challenge:-1,fear:-1}};
const DEFAULT_TASTE={support:1,affection:1,challenge:-1};
const moodScale=(c,i)=>i?MOODS[String(c.id).toLowerCase()]||mood:mood;
const tasteFor=(c,intent)=>(TASTE[String(c.id).toLowerCase()]||DEFAULT_TASTE)[intent]||0;
const trustOf=i=>i?st.o[i-1]??1:st.m;
const standing=i=>{const c=storyCast()[i],m=trustOf(i);return{label:moodScale(c,i)[m],p:(m+1)/5,delta:i?0:st.totalDelta}};
const trustChip=(c,x)=>{const r=profileFor(c.id).reacts||{up:"warms to you",down:"cools"};return `<div class="trust ${x>0?"up":"down"}">${escapeHtml(c.name)} ${x>0?r.up:r.down}</div>`};
const DRAFT_RESPONSES={
 warn:{inquiry:"Because it matters more than you know. Ask me again in a moment.",challenge:"Fair. I kept things from you, and I won’t pretend that was kind.",support:"I know you want answers. I do too. Stay with me.",fear:"You have every reason to be afraid. I won’t ask you to pretend otherwise.",affection:"If you matter to me, the truth gets harder to say. Not easier.",neutral:"I should have told you sooner."},
 reveal:{inquiry:"Everything leads back to this room. That’s the part I’ve been avoiding.",challenge:"You’re right. I kept you outside the truth, and that was my mistake.",support:"Then I won’t face this alone. But you need to know what we’re walking into.",fear:"We can leave this room. I won’t make you decide anything tonight.",affection:"I wanted to keep you away from this. I realise that’s not the same as protecting you.",neutral:"I don’t have every answer. But I’ll stop hiding the ones I do have."}
};
function draftScript(w){
 const cast=w.cast.slice(0,3),open=/^([^:]{1,24}):\s*(.+)$/.exec(w.opening.trim());
 const by=open&&cast.find(n=>n.toLowerCase()===open[1].trim().toLowerCase());
 return{
  start:{nar:[w.premise],by:by||cast[0],say:(by?open[2]:w.opening.trim())||"*waits for you to speak*",cast:[]},
  warn:{nar:[],say:"*studying you* Go on. I’m listening.",cast:cast[1]?[[cast[1],"*quietly* That wasn’t what I expected."]]:[]},
  reveal:{nar:[],say:"*after a long pause* Fine. You’ve earned some of the truth.",cast:cast[2]?[[cast[2],"Keep going."]]:[]},
  paths:{},
  chapters:["The Opening","Rising Tension","The Turning Point","What Comes Next"],
  responses:DRAFT_RESPONSES,
  end:{lines:["Then stay. I’d like you to see where this goes.","I won’t ask you to stay. What happens next is your choice.","I can’t ask you to trust me yet. Let’s see where this goes."],revelation:"Your story is just getting started",nar:"The scene settles."}
 };
}
const storyScript=()=>storyDraft?draftScript(storyDraft):STORY;
function storyTyping(who){const t=$("#story-typing");if(!t)return;t.hidden=!who;if(who){const c=castMember(who);t.style.setProperty("--hue",c.hue);t.innerHTML=`<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${escapeHtml(c.name)} is typing…`}}
function storyRewindVisibility(){const b=$("[data-rewind]"),t=$("#story-take");if(b)b.hidden=!storyHistory.length;if(t){t.hidden=storyTake<2;t.textContent=`Take ${storyTake}`}}
function storySnapshot(){return {html:$("#log").innerHTML,beat:storyBeat,m:st.m,o:st.o.slice(),reply:st.reply,d:st.d,totalDelta:st.totalDelta,approach:st.approach,revelation:st.revelation,replies:storyReplies.slice()}}
function rewindStory(){
 if(!storyHistory.length||currentStep!==1)return;
 ++storyGen;storyEnding=false;storyFinished=false;
 const previous=storyHistory.pop();
 Object.assign(st,{m:previous.m,o:previous.o.slice(),reply:previous.reply,d:previous.d,totalDelta:previous.totalDelta,approach:previous.approach,revelation:previous.revelation});
 storyReplies=previous.replies.slice();storyBeat=previous.beat;
 const log=$("#log");if(!log)return;log.innerHTML=previous.html;
 storyTake++;
 const input=$("#own input");if(input)input.value="";
 storyDock(true);storyRewindVisibility();storyScroll();
}
function storyLine(who,text){
  const mine=who==="me",c=mine?null:castMember(who),tag=c&&c.id===storyCast()[0].id?`<small>${mood[st.m]}</small>`:"";
  if(mine)return storyAdd(`<div class="line me"><b data-you>${escapeHtml(youLabel())}</b><p>${escapeHtml(text).replace(/\*(.+?)\*/g,"<em>$1</em>")}</p></div>`);
  // Cast lines keep their template (data-tpl) so a name added later rewrites the lines already on screen.
  storyAdd(`<div class="line" style="--hue:${c.hue}"><button type="button" class="who" data-profile="${escapeHtml(c.id)}" aria-label="See ${escapeHtml(c.name)}’s profile">${avatarHtml(c.name,c.hue)}</button><b class="nm">${escapeHtml(c.name)}${tag}</b><p data-tpl="${escapeHtml(text)}">${lineHtml(text)}</p></div>`);
}
// A name added or changed after the scene started rewrites the lines already on screen.
function refreshNames(){
  $$("#log [data-tpl]").forEach(el=>{el.innerHTML=el.classList.contains("nar")?escapeHtml(fillName(el.dataset.tpl)):lineHtml(el.dataset.tpl)});
  $$("#log [data-you]").forEach(el=>{el.textContent=youLabel()});
  $$("#log [data-name-set]").forEach(el=>{el.innerHTML=nameChip()});
}
async function playStory(beat){
 const script=storyScript();
 const token=++storyGen;storyBeat=beat;storyDock(false);
 for(const line of script[beat].nar){await storySleep(beat==="start"?510:560);if(token!==storyGen||currentStep!==1)return;storyAdd(`<p class="nar" data-tpl="${escapeHtml(line)}">${escapeHtml(fillName(line))}</p>`)}
 if(beat==="start"&&!storyDraft&&!visitor()&&!nameDismissed){
  await storySleep(430);if(token!==storyGen||currentStep!==1)return;
  await askName();if(token!==storyGen||currentStep!==1)return;
  await storySleep(380);if(token!==storyGen||currentStep!==1)return;
 }
 await storySleep(430);if(token!==storyGen||currentStep!==1)return;
 let lead="";
 if(beat!=="start"){
  const previous=storyReplies[storyReplies.length-1]||"";
  const intent=classifyReply(previous);
  const response=script.responses[beat][intent];
  lead=`${response} `;
 }
 for(const [who,text] of [[script[beat].by||storyCast()[0].id,lead+script[beat].say],...script[beat].cast,...(beat==="start"?script.paths[st.path]??[]:[])]){
  storyTyping(who);await storySleep(700);if(token!==storyGen||currentStep!==1)return;
  storyTyping();storyLine(who,text);
 }
 storyDock(true);storyScroll();
 if(storyDraft&&beat==="start"&&!$("#cr-publish"))storyAdd(`<div class="cr-publish" id="cr-publish"><b>That is your story talking back.</b><span>Keep going, or publish it for everyone to play.</span><a class="cr-pub-go" href="#get">Publish in the app</a><button type="button" data-edit-draft>Back to editing</button></div>`);
}
// Deterministic offline fallback: recognizes broad reader intentions, not arbitrary natural language.
function classifyReply(raw){
 // Small offline intention matcher, not an AI language model. Test negations
 // before positive signals so "I trust you" is not read as confrontation.
 const t=String(raw).toLowerCase().replace(/[’]/g,"'");
 const rejection=/\b(?:don't|dont|do not|can't|cannot|won't|will not|never|not)\s+(?:\w+\s+){0,2}(?:trust|believe|forgive|love|care)\b/;
 if(rejection.test(t)||/\b(?:liar|lie|lies|lied|lying|hiding|betray|betrayed|angry)\b|\bhow dare\b|\bshould have told\b/.test(t))return "challenge";
 if(/\b(?:love|care about|miss you|kiss|hold you|stay with you)\b/.test(t))return "affection";
 if(/\b(?:together|help|promise|with you|believe you|trust you|trust him|not alone|we'll|we will|protect you)\b|\bfind (?:your|his|the) brother\b/.test(t))return "support";
 const reassured=/\b(?:not|never|don't|dont)\s+(?:\w+\s+){0,2}(?:scared|afraid|worried)\b/;
 if(!reassured.test(t)&&/\b(?:scared|afraid|frightened|danger|worried|terrified|unsafe|run away)\b|\bleave me\b/.test(t))return "fear";
 if(/\b(?:why|what|who|when|where|how|tell|explain|letter|seal|brother|mean|know)\b/.test(t))return "inquiry";
 return "neutral";
}
function changeFor(intent,beat){
 if(intent==="challenge")return -1;
 if(intent==="support"||intent==="affection")return 1;
 if(intent==="inquiry"&&beat!=="start")return 1;
 return 0;
}
async function reply(t){
 t=String(t||"").trim();if(!t||storyEnding||$("#own").dataset.busy==="true")return;
 const beat=storyBeat, intent=classifyReply(t);
 const nextMood=Math.max(0,Math.min(4,st.m+changeFor(intent,beat)));
 const d=nextMood-st.m; // Real change, including at trust limits.
 const cast=storyCast(),opened=secretsOpen();
 const nextOthers=st.o.map((v,k)=>cast[k+1]?Math.max(0,Math.min(4,v+tasteFor(cast[k+1],intent))):v);
 const moved=[d,...nextOthers.map((n,k)=>n-st.o[k])];
 storyHistory.push(storySnapshot());storyRewindVisibility();storyReplies.push(t);
 st.reply=t;st.d=d;st.totalDelta+=d;st.m=nextMood;st.o=nextOthers;
 st.approach=APPROACH[intent];
 storyDock(false);storyLine("me",t);$("#own input").value="";
 const token=storyGen;
 await storySleep(350);if(token!==storyGen||currentStep!==1)return;
 moved.forEach((x,i)=>{if(x&&cast[i])storyAdd(trustChip(cast[i],x))});
 announceUnlocks(opened);
 const next=STORY_ORDER[STORY_ORDER.indexOf(beat)+1];
 if(next){await playStory(next);return}
 storyEnding=true;await storySleep(580);if(token!==storyGen||currentStep!==1)return;
 const {lines:[high,low,mid],revelation,nar}=storyScript().end,final=st.m>=3?high:st.m<=0?low:mid;
 storyLine(storyCast()[0].id,final);st.revelation=revelation;
 await storySleep(480);if(token!==storyGen||currentStep!==1)return;
 const closing="Chapter two is waiting{, name}. Your choices come with you.",held=holdingBack();
 storyAdd(`<p class="nar">${escapeHtml(nar)}</p><p class="story-chapter-note" data-tpl="${escapeHtml(closing)}">${escapeHtml(fillName(closing))}</p>${held?`<p class="story-chapter-note story-held">${escapeHtml(held)}</p>`:""}<button class="go story-next" type="button" data-n="2">See what changed</button>`);
 storyFinished=true;
 refreshProfile();
}
function show(i,draft=null){storyGen++;if(nameWait){const done=nameWait;nameWait=null;done()}if(i===1)storyDraft=draft;currentStep=i;phoneEl.dataset.tone=i===2||i===3?"light":(i===1&&draft?"dark":"paper");$$("#steps li").forEach((l,k)=>l.classList.toggle("on",k==i));screen.innerHTML=V[i]();if(i===1){st.reply=null;st.d=0;st.m=1;st.o=st.path==="rowan"?[2,1]:[1,1];st.totalDelta=0;st.approach=null;st.revelation=null;storyEnding=false;storyFinished=false;storyReplies=[];storyHistory=[];storyTake=1;storyRewindVisibility();playStory("start")}if(i==2)setTimeout(()=>{const m=$("#m");m&&(m.style.width=(25+st.m*18)+"%")},120)}
function toggleLike(b){const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);b.lastElementChild.textContent=+b.dataset.like+(on?1:0)}
function toggleThread(b){const t=b.nextElementSibling,open=t.hidden;t.hidden=!open;b.setAttribute("aria-expanded",open);b.textContent=open?"Hide":`View ${t.children.length} replies`}
function postComment(text){
 const c={u:youLabel(),av:6,t:text,age:"now",n:0,re:[]};
 COMMENTS.unshift(c);
 $$(".c-list").forEach(list=>list.insertAdjacentHTML("afterbegin",commentThread(c)));
 $$(".c-count").forEach(count=>count.textContent=`${commentsTotal()} Comments`);
}
function composeComment(form){const input=form.querySelector("input"),text=input.value.trim();if(!text)return;input.value="";postComment(text)}
function syncLogName(){settleName();const input=$("#own input");if(input)input.placeholder=hintText()}
function closeComments(){$("#comments")?.remove();$(".c-scrim")?.remove();$("[data-comments]")?.focus()}
screen.onkeydown=e=>{if(e.key==="Escape"&&$("#comments"))closeComments()};
$("#steps").onclick=e=>{if(protoMode!=="play")return;const l=e.target.closest("li");if(!l)return;const i=+l.dataset.s;if((i===2||i===3)&&!storyFinished)return;if(i===0)st.open=false;show(i)};
screen.onclick=e=>{if(protoMode!=="play")return;const b=e.target.closest("button");if(!b)return;if(b.dataset.feedCategory){st.feedCategory=b.dataset.feedCategory;screen.innerHTML=V[0]();const pills=$(".fd-pills"),on=$('.fd-pills [aria-pressed="true"]');pills.scrollLeft=on.offsetLeft+on.offsetWidth/2-pills.clientWidth/2-pills.offsetLeft;return}if(storyDraft&&currentStep===1&&(b.dataset.n==="0"||b.dataset.editDraft!==undefined)){storyGen++;setProtoMode("write");return}if(b.dataset.comments!==undefined){if(!$("#comments")){screen.insertAdjacentHTML("beforeend",commentsSheet());$("#comments").focus()}return}
if(b.dataset.close!==undefined){closeComments();return}
if(b.dataset.skipName!==undefined){nameDismissed=true;settleName();return}
if(b.dataset.like!==undefined){toggleLike(b);return}
if(b.dataset.thread!==undefined){toggleThread(b);return}
if(b.dataset.open!==undefined||b.dataset.feed!==undefined){st.open=b.dataset.open!==undefined;screen.innerHTML=V[0]();return}
if(b.dataset.path){st.path=b.dataset.path;return show(1)}
if(b.dataset.follow!==undefined){st.followed=!st.followed;screen.innerHTML=V[0]();return}if(b.dataset.tab){st.tab=b.dataset.tab;return show(3)}if(b.dataset.rewind!==undefined)return rewindStory();if(b.dataset.n)return show(+b.dataset.n)};
screen.onsubmit=e=>{if(protoMode!=="play")return;e.preventDefault();if(e.target.id==="name-add"){const v=e.target.querySelector("input");return v.value.trim()?commitName(v.value):v.focus()}if(e.target.dataset.compose!==undefined)return composeComment(e.target);if(e.target.id==="start"){st.path=null;return show(1)}const t=e.target.querySelector("input").value.trim();t&&reply(t)};

/* ===== profile.js ===== */
/* Character profile card. A sheet that rises inside the phone.
   Opens from a speaker's name in the chat, from the Relationships tab, and from the writer's cast picker.
   Shares globals with story.js (st, mood, standing, storyCast, storyFinished, protoMode, writer). */
const PF_ICON = {
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>`,
  unlock: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.6-1.7"/></svg>`
};

/* A round portrait. The initial sits underneath, so a missing image still looks designed. */
const avatarHtml = (name, hue) =>
  `<span class="av" style="--hue:${escapeHtml(hue || "#5c5a78")}" aria-hidden="true"><span class="av-i">${escapeHtml([...String(name)][0] || "?")}</span><img src="${castPortrait(name)}" alt="" loading="lazy" onerror="this.remove()"></span>`;

// Writers see their own cast; players see the story's cast.
let pfSnap = null;
const pfSnapshot = () => [...writer.cast, ...writerCast.filter(n => !writer.cast.includes(n))];
const profileList = () => protoMode === "write"
  ? (pfSnap || writer.cast).map(n => ({ id: n, name: n, hue: profileFor(n).hue }))
  : storyCast();

let pfOpener = null, pfEdit = false;
/* Writers edit the profile object itself, so the card, the cast row and the test chat all read the same text. */
const editableProfile = name => { const k = String(name).trim().toLowerCase(); return PROFILES[k] || (PROFILES[k] = { ...profileFor(name) }); };

/* A secret opens when that character's trust reaches the rung named in their profile. Writers see everything. */
function secretOpen(c, i) {
  const p = profileFor(c.id), u = p.unlock;
  if (!p.secret) return false;
  if (protoMode === "write" || !u || u.trust == null) return true;
  return trustOf(i) >= u.trust;
}
const secretsOpen = () => storyCast().map(secretOpen);

function unlockState(p, i, c) {
  if (secretOpen(c, i)) return { open: true };
  return { open: false, hint: `Reach “${moodScale(c, i)[p.unlock.trust]}” to unlock this.` };
}

/* When a reply opens a secret, say so, and put the card one tap away. */
let toastTimer = 0;
function announceUnlocks(before) {
  refreshProfile();
  const cast = storyCast(), fresh = cast.map((c, i) => secretOpen(c, i) && !before[i]).map((yes, i) => yes ? i : -1).filter(i => i >= 0);
  if (!fresh.length) return;
  const first = cast[fresh[0]];
  const text = fresh.length > 1 ? `${fresh.length} secrets unlocked` : `${first.name}’s secret unlocked`;
  $(".pf-toast")?.remove();
  screen.insertAdjacentHTML("beforeend", `<div class="pf-toast" role="status">${PF_ICON.unlock}<span>${escapeHtml(text)}</span><button type="button" data-profile="${escapeHtml(first.id)}">Read</button></div>`);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $(".pf-toast")?.remove(), 7000);
}

/* The closing note: who is still keeping something back, and the way to change that. */
function holdingBack() {
  if (protoMode === "write") return "";
  const names = storyCast().filter((c, i) => profileFor(c.id).secret && !secretOpen(c, i)).map(c => c.name);
  if (!names.length) return "";
  const who = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)} are` : `${names[0]} is`;
  return `${who} still holding something back. Tap rewind to answer differently.`;
}


function pfForm(name, p) {
  const f = (key, label, val, max, area) => `<label class="pf-f"><span>${label}</span>${area ? `<textarea data-pf-f="${key}" maxlength="${max}" rows="2">${escapeHtml(val || "")}</textarea>` : `<input data-pf-f="${key}" maxlength="${max}" value="${escapeHtml(val || "")}" autocomplete="off">`}</label>`;
  const opts = [`<option value=""${p.unlock ? "" : " selected"}>Always visible</option>`].concat([1, 2, 3, 4].map(n => `<option value="${n}"${p.unlock && p.unlock.trust === n ? " selected" : ""}>When they feel “${mood[n]}”</option>`)).join("");
  return `<div class="pf-form">${f("role", "Role", p.role, 40)}${f("tagline", "One-liner", p.tagline, 60)}${f("voice", "Says", p.voice, 80)}${f("traits", "Traits (up to 3, comma separated)", (p.traits || []).join(", "), 60)}${f("wants", "Wants", p.wants, 120, true)}${f("secret", "Secret", p.secret, 160, true)}<label class="pf-f"><span>Secret opens</span><select data-pf-f="unlock">${opts}</select></label><button type="button" class="pf-done" data-pf-edit data-fk="done">Done</button></div>`;
}

function profileSheet(i, dir) {
  const list = profileList(), n = list.length;
  i = ((i % n) + n) % n;
  const c = list[i], p = profileFor(c.id), hue = c.hue || p.hue, name = c.name;
  const play = protoMode === "play", s = play ? standing(i) : { label: "", p: 0 }, pct = Math.round(s.p * 100);
  const lock = p.secret ? unlockState(p, i, c) : null;
  const prev = list[(i - 1 + n) % n], next = list[(i + 1) % n];
  const writing = protoMode === "write", inStory = writing && writer.cast.includes(name), full = writing && writer.cast.length >= writerLimits.cast;
  const rows = [
    p.wants && `<div class="pf-row"><b>Wants</b><p>${escapeHtml(p.wants)}</p></div>`,
    p.secret && (lock.open
      ? `<div class="pf-row pf-secret is-open"><b>Secret</b><p>${escapeHtml(p.secret)}</p></div>`
      : `<div class="pf-row pf-secret"><b>Secret</b><p class="pf-locked">${PF_ICON.lock}<span>${escapeHtml(lock.hint)}</span></p></div>`)
  ].filter(Boolean).join("");
  const dots = list.map((m, k) => `<button type="button" class="pf-dot" style="--hue:${escapeHtml(m.hue || profileFor(m.id).hue)}" data-pf-go="${k}" data-fk="dot${k}" aria-label="${escapeHtml(m.name)}"${k === i ? ' aria-current="true"' : ""}></button>`).join("");
  return `<div class="pf${dir ? " pf-swap" : ""}" id="pf" role="dialog" aria-modal="true" aria-labelledby="pf-name" tabindex="-1" data-i="${i}" data-dir="${dir || 0}" style="--hue:${escapeHtml(hue)}">
  <div class="pf-hero">
    <div class="pf-art"><i aria-hidden="true">${escapeHtml([...name][0] || "?")}</i><img src="${castPortrait(name)}" alt="" onerror="this.remove()"></div>
    ${protoMode === "write" ? `<button type="button" class="pf-edit" data-pf-edit data-fk="edit" aria-pressed="${pfEdit}" aria-label="${pfEdit ? "Done editing" : "Edit " + escapeHtml(name)}">${PF_ICON.edit}</button>` : ""}
    ${protoMode === "write" && inStory ? `<span class="pf-badge">${PF_ICON.check}In your story</span>` : ""}
    <button type="button" class="pf-x" data-pf-close data-fk="close" aria-label="Close profile">${PF_ICON.close}</button>
    <div class="pf-cap"><div class="pf-id"><h3 id="pf-name">${escapeHtml(name)}</h3>${p.role ? `<p>${escapeHtml(p.role)}</p>` : ""}</div>
    ${play ? `<div class="pf-stand"><div><span>Trust</span><b>${escapeHtml(s.label)}${s.delta ? `<em>${s.delta > 0 ? "+" : "−"}${Math.abs(s.delta)}</em>` : ""}</b></div><div class="pf-meter" role="meter" aria-label="${escapeHtml(name)}’s trust in you" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></div>` : ""}</div>
  </div>
  <div class="pf-body">
    ${protoMode === "write" && pfEdit ? pfForm(name, p) : ""}
    ${protoMode === "write" && pfEdit ? "" : `${p.tagline ? `<p class="pf-tag">${escapeHtml(p.tagline)}</p>` : ""}
    ${p.voice ? `<blockquote class="pf-voice">“${escapeHtml(p.voice)}”</blockquote>` : ""}
    ${p.traits ? `<ul class="pf-traits">${p.traits.map(t => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}
    ${rows}`}
  </div>
  ${writing && !pfEdit ? `<div class="pf-act">${inStory
    ? `<button type="button" class="pf-add is-in" data-pf-toggle data-fk="toggle">Remove ${escapeHtml(name)} from story</button>`
    : full
      ? `<button type="button" class="pf-add" data-pf-toggle data-fk="toggle" aria-disabled="true">Story is full, ${writerLimits.cast} of ${writerLimits.cast}</button>`
      : `<button type="button" class="pf-add" data-pf-toggle data-fk="toggle">Add ${escapeHtml(name)} to story</button>`}</div>` : ""}
  ${n > 1 ? `<nav class="pf-pager" aria-label="${writing ? "All characters" : "Characters in this story"}"><button type="button" data-pf-go="${(i - 1 + n) % n}" data-dir="-1" data-fk="prev" aria-label="Previous: ${escapeHtml(prev.name)}">${PF_ICON.prev}</button>${n > 6 ? `<span class="pf-count" aria-live="polite"><b>${i + 1}</b> of ${n}</span>` : `<span class="pf-dots">${dots}</span>`}<button type="button" data-pf-go="${(i + 1) % n}" data-dir="1" data-fk="next" aria-label="Next: ${escapeHtml(next.name)}">${PF_ICON.next}</button></nav>` : ""}
</div>`;
}

function openProfile(key, opener) {
  closeProfile(false);
  pfEdit = false;
  $(".pf-toast")?.remove();
  pfSnap = protoMode === "write" ? pfSnapshot() : null;
  const list = profileList(), k = String(key).toLowerCase();
  let i = list.findIndex(c => String(c.id).toLowerCase() === k || c.name.toLowerCase() === k);
  if (i < 0) i = 0;
  pfOpener = opener || null;
  screen.insertAdjacentHTML("beforeend", `<button type="button" class="pf-scrim" data-pf-close tabindex="-1" aria-label="Close profile"></button>${profileSheet(i)}`);
  $("#pf").classList.add("pf-in");
  $("#pf").focus({ preventScroll: true });
}

function closeProfile(restore = true) {
  $("#pf")?.remove();
  pfSnap = null;
  $(".pf-scrim")?.remove();
  pfEdit = false;
  if (restore && protoMode === "write" && typeof showWriter === "function") { pfOpener = null; showWriter(); return; }
  if (restore && pfOpener?.isConnected) pfOpener.focus({ preventScroll: true });
  if (restore) pfOpener = null;
}

// Swap in another character, or redraw the same one when trust or the unlock state changed.
function showProfile(i, dir = 0) {
  const old = $("#pf");
  if (!old) return;
  const key = document.activeElement?.closest?.("#pf") ? document.activeElement.dataset.fk : null;
  const scroll = dir ? 0 : old.querySelector(".pf-body")?.scrollTop || 0;
  old.outerHTML = profileSheet(i, dir);
  const now = $("#pf");
  now.querySelector(".pf-body").scrollTop = scroll;
  (key && now.querySelector(`[data-fk="${key}"]`) || now).focus({ preventScroll: true });
}
const refreshProfile = () => { const pf = $("#pf"); if (pf) showProfile(+pf.dataset.i, 0); };

// Character entry points share one capture-phase route so nested artwork, labels and
// adjacent add/remove controls cannot divert a tap away from the profile sheet.
screen.addEventListener("click", e => {
  const opener = e.target.closest("[data-profile],[data-w-card]");
  if (!opener) return;
  const isWriterCard = protoMode === "write" && opener.hasAttribute("data-w-card");
  const isPlayerCard = protoMode === "play" && opener.hasAttribute("data-profile");
  if (!isWriterCard && !isPlayerCard) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  openProfile(isWriterCard ? opener.dataset.wCard : opener.dataset.profile, opener);
}, true);

screen.addEventListener("click", e => {
  const peek = e.target.closest("[data-peek]");
  if (peek && protoMode === "play") return openPeek(peek.dataset.peek, peek);
  if (e.target.closest("[data-pk-close],.pk-go")) return closePeek();
  const b = e.target.closest("[data-pf-close],[data-pf-go],[data-pf-edit],[data-pf-toggle]");
  if (!b || !$("#pf")) return;
  if (b.hasAttribute("data-pf-toggle")) {
    const i = +$("#pf").dataset.i, name = profileList()[i].name, at = writer.cast.indexOf(name);
    if (at >= 0) writer.cast.splice(at, 1);
    else if (writer.cast.length < writerLimits.cast) writer.cast.push(name);
    return showProfile(i, 0);
  }
  if (b.hasAttribute("data-pf-edit")) { pfEdit = !pfEdit; return showProfile(+$("#pf").dataset.i, 0); }
  if (b.hasAttribute("data-pf-close")) return closeProfile();
  showProfile(+b.dataset.pfGo, +b.dataset.dir || 0);
});


screen.addEventListener("input", e => {
  const key = e.target.dataset && e.target.dataset.pfF;
  if (!key || !$("#pf")) return;
  const name = profileList()[+$("#pf").dataset.i].name, p = editableProfile(name), v = e.target.value;
  if (key === "traits") { const t = v.split(",").map(x => x.trim()).filter(Boolean).slice(0, 3); if (t.length) p.traits = t; else delete p.traits; }
  else if (key === "unlock") { if (v) p.unlock = { trust: +v }; else delete p.unlock; }
  else { if (v.trim()) p[key] = v; else delete p[key]; if (key === "secret" && v.trim() && !p.unlock) { p.unlock = { trust: 3 }; const s = $("#pf select"); if (s) s.value = "3"; } }
});

screen.addEventListener("keydown", e => {
  const pf = $("#pf") || $("#pk");
  if (!pf) return;
  if (e.key === "Escape") { e.preventDefault(); return pf.id === "pk" ? closePeek() : closeProfile(); }
  if (pf.id === "pf" && !e.target.closest("input,textarea,select") && (e.key === "ArrowLeft" || e.key === "ArrowRight") && pf.contains(document.activeElement)) {
    e.preventDefault();
    return showProfile(+pf.dataset.i + (e.key === "ArrowRight" ? 1 : -1), e.key === "ArrowRight" ? 1 : -1);
  }
  if (e.key === "Tab") {
    const items = [...pf.querySelectorAll("button:not([disabled]),input,textarea,select")];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || at === pf)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  }
});

/* Feed preview: any other story in the feed opens a sheet instead of a dead end. */
const peekIcon = n => ICON[n] || "";
let pkOpener = null;
function openPeek(title, opener) {
  closePeek(false);
  const c = FEED.flatMap(r => r.cards).find(x => x.t === title);
  if (!c) return;
  pkOpener = opener || null;
  const stats = c.hearts ? `<p class="pk-stats"><span>${peekIcon("heart")}${escapeHtml(c.hearts)}</span><span>${peekIcon("play")}${escapeHtml(c.plays)}</span></p>` : "";
  screen.insertAdjacentHTML("beforeend", `<button type="button" class="pf-scrim" data-pk-close tabindex="-1" aria-label="Close preview"></button>
<div class="pk pf-in" id="pk" role="dialog" aria-modal="true" aria-labelledby="pk-t" tabindex="-1">
  <div class="pk-cover"><span aria-hidden="true">${escapeHtml([...c.t][0] || "?")}</span><img src="images/${escapeHtml(c.img)}.webp" alt="" onerror="this.remove()"></div>
  <div class="pk-body">
    <h3 id="pk-t">${escapeHtml(c.t)}</h3>
    <p class="pk-prev">${escapeHtml(c.prev)}</p>
    ${stats}
    <p class="pk-note">This preview plays The Midnight Letter. The rest are waiting in the app.</p>
    <a class="pk-go" href="#get">Play it in the app</a>
    <button type="button" class="pk-back" data-pk-close>Back to the feed</button>
  </div>
</div>`);
  $("#pk").focus({ preventScroll: true });
}
function closePeek(restore = true) {
  $("#pk")?.remove();
  $(".pf-scrim")?.remove();
  if (restore && pkOpener?.isConnected) pkOpener.focus({ preventScroll: true });
  if (restore) pkOpener = null;
}

/* ===== writer.js ===== */
/* Create-form prototype: one form, five setup rows, a Test hand-off. */
const writerCast=["Elias","Rowan","Seraphine","Aurelian","Cleo","Dani","Dante","Ilvara","Jaylen","Kai","Kestrel","Lucian","Noor","Soren","Wren","Wyatt"];
const writerTags=["Romance","Mystery","Academy","Slow burn","Fantasy","Fluff","Angst","Enemies to lovers","Friends to lovers","Dark academia","Found family","Slice of life"];
const writerPov=["1st person","2nd person","3rd person"];
const writerTones=["Atmospheric","Witty","Gentle","Dark","Cozy"];
const writerRows=[["cast","people","Characters"],["tags","hash","Tags"],["style","lines","Style"],["opening","notebook","Opening message"],["guide","info","Play guide"]];
const writerLimits={cast:3,tags:4};
const writerInitial=()=>({premise:"A letter arrives for {Y/n} the night before term starts, sealed with a crest nobody at the academy admits to knowing.",cast:["Elias","Rowan","Seraphine"],tags:["Mystery","Slow burn","Academy"],pov:"3rd person",tone:"Atmospheric",opening:"Elias: You weren’t supposed to find this.",guide:"You play the new arrival who finds the letter. Tell me where you want to start. Have fun!"});
let writerTested=false;
let writer=writerInitial(),writerStep="start",writerOpen=null,protoMode="play",homeTab="create",hasDraft=true,writerSetup=false,writerTouched=false;

const writerSummary={cast:w=>w.cast.join(", "),tags:w=>w.tags.join(", "),style:w=>`${w.pov}; ${w.tone}`,opening:w=>w.opening,guide:w=>w.guide};
const writerHighlight=(raw=false)=>!writer.premise?`<span class="cr-ph">Where does your story begin?</span>\n`:raw?escapeHtml(writer.premise).replace(/\{Y\/n(?:’s|'s)?\}/g,m=>`<mark>${m}</mark>`)+"\n":escapeHtml(fillName(writer.premise,true)).replace(/\u0001/g,"<mark>").replace(/\u0002/g,"</mark>")+"\n";
const writerChips=(field,items,art)=>`<div class="cr-chips">${items.map(v=>`<button type="button" class="cr-chip" data-w-pick="${field}" data-w-value="${v}" aria-pressed="${[].concat(writer[field]).includes(v)}">${art?art(v):""}${v}</button>`).join("")}</div>`;
// Faces open the full card. The hint under the row says so once there is someone to tap.
let writerMore=false;
const writerCastHint=()=>writerMore&&writer.cast.length>=writerLimits.cast?"":`<p class="cr-peek-empty">${writer.cast.length?"Tap a face to open their card.":`Tap + to add up to ${writerLimits.cast}. Each one has a card with who they are.`}</p>`;
const writerNewHues=["#e8438f","#3a2ee0","#25793a","#8a5a00","#2a1fa8","#d98200","#9c3d12","#a61e4d"];
const writerCastRow=()=>`<div class="cr-cast">${writer.cast.map(n=>`<span class="cr-cav"><button type="button" class="cr-cpic" data-w-card="${escapeHtml(n)}" aria-haspopup="dialog" aria-label="Open ${escapeHtml(n)} character card">${avatarHtml(n,profileFor(n).hue)}<small>${escapeHtml(n)}</small></button><button type="button" class="cr-x" data-w-pick="cast" data-w-value="${escapeHtml(n)}" aria-label="Remove ${escapeHtml(n)}">×</button></span>`).join("")}<button type="button" class="cr-plus" data-w-more aria-expanded="${writerMore}" aria-label="Add characters">+</button></div>`;
// Tray: a face opens the card, the corner plus adds without opening anything.
const writerFaces=rest=>{const full=writer.cast.length>=writerLimits.cast;return `<div class="cr-faces">${rest.map(v=>{const n=escapeHtml(v);return `<div class="cr-face"><button type="button" class="cr-face-pic" data-w-card="${n}" aria-haspopup="dialog" aria-label="Open ${n} character card">${avatarHtml(v,profileFor(v).hue)}<small>${n}</small></button><button type="button" class="cr-face-add" data-w-pick="cast" data-w-value="${n}" aria-label="Add ${n} to the story"${full?' aria-disabled="true"':""}>+</button></div>`}).join("")}</div>`};
const writerCastMore=()=>{const rest=writerCast.filter(v=>!writer.cast.includes(v));const room=writer.cast.length<writerLimits.cast;return `<div class="cr-more">${room?`<form class="cr-new" data-w-new><input name="n" maxlength="14" placeholder="New character name" aria-label="New character name" autocomplete="off"><button type="submit">Create</button></form>`:""}${writer.cast.length>=writerLimits.cast?`<p class="cr-peek-empty">Up to ${writerLimits.cast}. Remove one to add another.</p>`:""}${writerFaces(rest)}</div>`};
const writerPicker={
 cast:()=>(writer.cast.length?writerCastRow()+writerCastHint():writerCastHint()+writerCastRow())+(writerMore?writerCastMore():""),
 tags:()=>writerChips("tags",writerTags),
 style:()=>writerChips("pov",writerPov)+writerChips("tone",writerTones),
 opening:()=>`<input data-w-field="opening" maxlength="140" aria-label="Opening message" value="${escapeHtml(writer.opening)}">`,
 guide:()=>`<textarea data-w-field="guide" maxlength="400" aria-label="Play guide">${escapeHtml(writer.guide)}</textarea>`
};
const writerRowHtml=([key,icon,label])=>{
 const open=writerOpen===key;
 return `<div class="cr-item"><button type="button" class="cr-row" data-w-row="${key}" aria-label="${label}" aria-expanded="${open}"><span class="cr-icon">${ICON[icon]}</span><span class="cr-txt"><small>${label}</small><span class="cr-sum">${escapeHtml(writerSummary[key](writer)||"Not set")}</span></span><i class="cr-chev" aria-hidden="true"></i></button>${open?`<div class="cr-picker">${writerPicker[key]()}</div>`:""}</div>`;
};
/* An opened row scrolls into view above the dock, and the dock shrinks while a row is open. */
const revealOpen=()=>{
 const body=screen.querySelector(".cr-body"),pk=body?.querySelector(".cr-picker");if(!body||!pk)return;
 const b=body.getBoundingClientRect(),r=pk.getBoundingClientRect(),head=pk.previousElementSibling.getBoundingClientRect();
 const over=r.bottom-b.bottom+14;if(over<=0)return;
 body.scrollTo({top:body.scrollTop+Math.min(over,head.top-b.top-8),behavior:reduce?"auto":"smooth"});
};
const setCount=n=>{const c=screen.querySelector(".cr-count");if(!c)return;c.textContent=`${n}/400`;c.hidden=n<=320};
const writerStack=()=>`<span class="cr-stack">${writer.cast.slice(0,3).map(n=>avatarHtml(n,profileFor(n).hue)).join("")}</span>`;
const writerSetupSummary=()=>{const c=writer.cast.length,t=writer.tags.length;return `${c} character${c===1?"":"s"} · ${t} tag${t===1?"":"s"}`};
const writerContent=()=>{
 const open=writerSetup||writerOpen;
 const scene=`<div class="cr-premise"><div class="cr-hl" aria-hidden="true">${writerHighlight(true)}</div><textarea data-w-field="premise" aria-label="Opening scene" maxlength="400" rows="4">${escapeHtml(writer.premise)}</textarea></div>`;
 const foot=`<div class="cr-foot"><small class="cr-count"${writer.premise.length>320?"":" hidden"}>${writer.premise.length}/400</small></div>${writerTouched||!writer.premise?"":`<p class="cr-tip" id="cr-tip"><i></i>Sample scene. Make it yours.</p>`}`;
 return `<header class="s-bar"><button type="button" class="s-icon" data-w-reset aria-label="Save and close">${ICON.close}</button><b>Your story</b><button type="button" class="cr-save" data-w-reset>Save</button></header><div class="cr-body"><div class="cr-intro"><h2>Start with a scene</h2><p class="cr-lead">Write the moment it all begins. <button type="button" class="cr-info" data-w-info aria-expanded="false" aria-controls="cr-hint" aria-label="About {Y/n}">i</button></p><p class="cr-hint" id="cr-hint" hidden>The reader’s name goes in <b class="yn">{Y/n}</b>. If they skip it, they’re called ${FALLBACK_NAME}.</p></div><div class="cr-card"><div class="cr-card-head"><b>Opening scene</b></div>${scene}${foot}</div><div class="cr-card cr-setup${open?" is-open":""}"><button type="button" class="cr-setup-head" data-w-setup aria-expanded="${!!open}">${writerStack()}<span class="cr-txt"><b>Story setup</b><small>${writerSetupSummary()}</small></span><i class="cr-chev" aria-hidden="true"></i></button>${open?`<div class="cr-setup-rows">${writerRows.map(writerRowHtml).join("")}</div>`:""}</div></div><div class="story-dock${open?" is-compact":""}">${writerStep==="share"?`<p class="cr-note">Publishing happens in the app. <a href="#get">Get the app</a></p>`:""}<button type="button" class="cr-next cr-testbtn" data-w-test>${ICON.play}Test your story</button></div>`;
};



const writerShare=()=>{
 const c=writer.cast.length,t=writer.tags.length,has=writer.premise.trim().length>0;
 const items=[
  [has,"Opening scene",has?"Written":"Add the first moment","premise"],
  [c>0,"Characters",c?`${c} in your story`:"Add at least one","cast"],
  [t>0,"Tags",t?`${t} chosen`:"Help readers find it","tags"],
  [writerTested,"Play test",writerTested?"You’ve played it":"Try it before anyone else does","test"]];
 const done=items.filter(x=>x[0]).length;
 const act=k=>k==="test"?"data-w-test":`data-w-edit="${k}"`;
 return `<header class="s-bar"><button type="button" class="s-icon" data-w-edit="premise" aria-label="Back to editing">${ICON.back}</button><b>Ready to share</b><button type="button" class="cr-save" data-w-reset>Save</button></header><div class="cr-body cr-share"><div class="sh-cover"><div class="sh-stack">${writerStack()}</div><h3>The Midnight Letter</h3><p>${escapeHtml(fillName(writer.premise))}</p><div class="sh-tags">${writer.tags.map(x=>`<span>${escapeHtml(x)}</span>`).join("")}</div></div><div class="sh-prog"><b>${done} of ${items.length} ready</b><span class="sh-bar"><i style="width:${done/items.length*100}%"></i></span></div><ul class="sh-list">${items.map(([ok,l,d,k])=>`<li class="${ok?"ok":""}"><i aria-hidden="true">${ok?"✓":""}</i><span><b>${l}</b><small>${d}</small></span>${ok?"":`<button type="button" ${act(k)}>${k==="test"?"Play":"Add"}</button>`}</li>`).join("")}</ul></div><div class="story-dock"><p class="cr-note">Publishing happens in the app.</p><a class="cr-next cr-testbtn" href="#get">Get the app to publish</a><button type="button" class="cr-ghost" data-w-test>${ICON.play}Test your story</button></div>`;
};
const homeTiles=[["prompt","spark","Writing prompt","Get inspired"],["blank","pen","Blank story","Start from scratch"],["import","up","Import draft","Bring in your work"]];
const homeIco={pen:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',up:'<path d="M12 19V6M6 12l6-6 6 6"/>'};
const homeCreate=()=>`<div class="cr-hero"><img src="images/write-hero-create.webp" alt="" onerror="this.remove()"><div class="cr-hero-copy"><h3>Create your story</h3><p>Bring your idea to life and share it with the community.</p><button type="button" data-w-start="prompt">Start writing</button></div></div>
<h4 class="cr-h4">Or start with</h4><div class="cr-tiles">${homeTiles.map(([k,i,t,d])=>`<button type="button" class="cr-tile" data-w-start="${k}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${homeIco[i]}</svg></i><span><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>`;
const homeDrafts=()=>{
 if(!hasDraft)return `<p class="cr-peek-empty">No drafts yet. Anything you start is saved here.</p>`;
 const c=writer.cast.length,t=writer.tags.length;
 return `<article class="dr-card"><div class="dr-art">${writerStack()}<span class="dr-badge">Draft</span></div><div class="dr-body"><h3>The Midnight Letter</h3><small>Edited just now</small><p>${escapeHtml(fillName(writer.premise))}</p><div class="dr-tags">${writer.tags.map(x=>`<span>${escapeHtml(x)}</span>`).join("")}</div><div class="dr-meta"><span><b>${c}</b> character${c===1?"":"s"}</span><span><b>${t}</b> tag${t===1?"":"s"}</span><span>${escapeHtml(writer.pov)}</span></div><button type="button" class="dr-go" data-w-start="resume">Continue writing</button></div></article>`;
};
const writerHome=()=>`<div class="cr-home"><div class="cr-tabs" role="tablist" aria-label="Create"><button type="button" role="tab" aria-selected="${homeTab==="create"}" data-w-tab="create">Create</button><button type="button" role="tab" aria-selected="${homeTab==="drafts"}" data-w-tab="drafts">Drafts${hasDraft?'<i aria-label="1 draft"></i>':""}</button></div><div class="cr-homebody">${homeTab==="create"?homeCreate():homeDrafts()}</div><div class="fd-tabs" aria-hidden="true"><span>${ICON.home}</span><span class="on">${ICON.create}</span><span>${ICON.inbox}</span></div></div>`;
function showWriter(){
 const top=screen.querySelector(".cr-body")?.scrollTop||0;
 phoneEl.dataset.tone="paper";
 screen.innerHTML=writerStep==="start"?writerHome():writerStep==="share"?writerShare():writerContent();
 const cb=screen.querySelector(".cr-body");if(cb)cb.scrollTop=top;
 document.querySelectorAll("#write-steps li").forEach(li=>li.classList.toggle("on",li.dataset.writeStep===(writerStep==="setup"?"premise":writerStep)));
}
function setProtoMode(mode){protoMode=mode;document.querySelectorAll("[data-proto-mode]").forEach(button=>button.setAttribute("aria-selected",String(button.dataset.protoMode===mode)));document.getElementById("steps").hidden=mode==="write";document.getElementById("write-steps").hidden=mode!=="write";if(mode==="write")showWriter();else show(currentStep);}
function writerTest(){
 writerTested=true;
 if(!writer.cast.length){writerOpen="cast";writerStep="setup";showWriter();return}
 setProtoMode("play");show(1,writer);document.getElementById("steps").hidden=true;document.getElementById("write-steps").hidden=false;document.querySelectorAll("#write-steps li").forEach(li=>li.classList.toggle("on",li.dataset.writeStep==="test"));
}

document.querySelector(".proto-modes").addEventListener("click",e=>{const button=e.target.closest("[data-proto-mode]");if(button)setProtoMode(button.dataset.protoMode)});
document.getElementById("write-steps").addEventListener("click",e=>{
 const li=e.target.closest("li");if(!li)return;
 if(protoMode!=="write"&&li.dataset.writeStep!=="test")setProtoMode("write");
 if(li.dataset.writeStep==="test")return writerTest();
 writerStep=li.dataset.writeStep;writerOpen=writerStep==="setup"?"cast":null;showWriter();
});
screen.addEventListener("click",e=>{
 if(protoMode!=="write")return;
 const b=e.target.closest("button");if(!b)return;
 const d=b.dataset;
 if(d.wInfo!==undefined){const h=screen.querySelector("#cr-hint");if(h){h.hidden=!h.hidden;b.setAttribute("aria-expanded",String(!h.hidden))}return}
 if(d.wEdit){if(d.wEdit==="premise"){writerStep="premise";writerOpen=null}else{writerStep="setup";writerOpen=d.wEdit}showWriter();return}
 if(d.wTab){homeTab=d.wTab;showWriter();return}
 if(d.wSetup!==undefined){writerSetup=!(writerSetup||writerOpen);if(!writerSetup)writerOpen=null;writerMore=false;showWriter();if(writerSetup)screen.querySelector(".cr-setup")?.scrollIntoView({block:"start",behavior:"smooth"});return}

 if(d.wStart){
  if(d.wStart==="import"){screen.querySelector(".cr-note")?.remove();b.closest(".cr-tiles").insertAdjacentHTML("afterend",`<p class="cr-note">Importing happens in the app. <a href="#get">Get the app</a></p>`);return}
  if(d.wStart==="blank"){writer={...writerInitial(),premise:"",cast:[],tags:[],opening:"",guide:""};hasDraft=true}
  else if(d.wStart==="prompt")writer=writerInitial();
  writerStep="premise";writerOpen=null;writerMore=false;writerSetup=false;writerTouched=d.wStart==="blank";showWriter();
  if(d.wStart==="blank")screen.querySelector('[data-w-field="premise"]')?.focus();
  return;
 }
 if(d.wMore!==undefined){writerMore=!writerMore;showWriter();return}
 if(d.wRow){writerMore=false;writerOpen=writerOpen===d.wRow?null:d.wRow;writerStep="setup";showWriter();revealOpen();return}
 if(d.wPick){
  const list=writer[d.wPick];
  if(!Array.isArray(list))writer[d.wPick]=d.wValue;
  else if(list.includes(d.wValue))list.splice(list.indexOf(d.wValue),1);
  else if(list.length<writerLimits[d.wPick]){list.push(d.wValue);if(d.wPick==="cast"&&list.length>=writerLimits.cast)writerMore=false}
  showWriter();return;
 }
 if(d.wNext!==undefined){writerStep="share";writerOpen=null;showWriter();return}
 if(d.wTest!==undefined){writerTest();return}
 if(d.wReset!==undefined){writerMore=false;writerStep="start";homeTab="drafts";writerOpen=null;showWriter()}
});
screen.addEventListener("submit",e=>{
 if(protoMode!=="write"||!e.target.matches("[data-w-new]"))return;
 e.preventDefault();
 const name=e.target.n.value.trim().replace(/\s+/g," ");if(!name)return;
 const known=writerCast.find(v=>v.toLowerCase()===name.toLowerCase())||name;
 const k=known.toLowerCase();
 if(!PROFILES[k])PROFILES[k]={name:known,hue:writerNewHues[Object.keys(PROFILES).length%writerNewHues.length],role:"Character in your story"};
 if(!writerCast.includes(known))writerCast.push(known);
 if(!writer.cast.includes(known)&&writer.cast.length<writerLimits.cast)writer.cast.push(known);
 writerMore=false;showWriter();
 openProfile(known,null);pfEdit=true;showProfile(+$("#pf").dataset.i,0);
});
screen.addEventListener("input",e=>{
 if(protoMode!=="write")return;
 const {dataset,value}=e.target;if(!dataset.wField)return;
 writer[dataset.wField]=value;
 if(dataset.wField==="premise"){writerTouched=true;$("#cr-tip")?.remove();screen.querySelector(".cr-hl").innerHTML=writerHighlight(true);setCount(value.length)}
 else screen.querySelector(`[data-w-row="${dataset.wField}"] .cr-sum`).textContent=value||"Not set";
});


document.querySelectorAll("[data-theme-pick]").forEach(b=>b.addEventListener("click",()=>{phoneEl.dataset.theme=b.dataset.themePick;document.querySelectorAll("[data-theme-pick]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)))}));

/* ===== page glue ===== */
/* Page glue. The hero name field (#nameIn) is the one source of truth for the reader's name:
   the phone reads it, and the phone's own name card writes back to it. */
const nameInput=$("#nameIn");
function updatePersonalisation(){
  if(protoMode==="play"){if(currentStep===0)screen.innerHTML=V[0]();else if(currentStep===1||currentStep===4){syncLogName();refreshNames();}}
  else showWriter();
}
// Apply the name once the visitor is done (Enter or tapping away), not on every keystroke.
const commitName=(raw=nameInput.value,final=true)=>{
  const v=raw.trim();
  const clean=v.charAt(0).toLocaleUpperCase()+v.slice(1);
  // While they are still typing, leave the field alone so a space or capital is never rewritten under them.
  if(final||document.activeElement!==nameInput)nameInput.value=clean;
  if(clean===you)return;
  you=clean;
  nameInput.dispatchEvent(new Event("input",{bubbles:true})); // lets the page's own {name} slots follow
  updatePersonalisation();
};
let nameTimer=0;
nameInput.addEventListener("change",()=>commitName());
nameInput.addEventListener("input",()=>{clearTimeout(nameTimer);nameTimer=setTimeout(()=>commitName(undefined,false),900)});
nameInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();commitName();nameInput.blur();}});
show(0);

// Nav "Write" links open the Write tab of the prototype.
const openWriter=()=>{setProtoMode("write");};
document.querySelectorAll('a[href="#write"]').forEach(a=>a.addEventListener("click",e=>{
  e.preventDefault();openWriter();
  document.getElementById("play").scrollIntoView({behavior:reduce?"auto":"smooth"});
}));
document.querySelectorAll('a[href="#play"]').forEach(a=>a.addEventListener("click",()=>setProtoMode("play")));
if(location.hash==="#write")openWriter();

// Phone status bar: real device time, connection and (where the browser allows) battery.
const sbTime=$("#sb-time"),sbWifi=$("#sb-wifi"),sbBattery=$("#sb-battery");
const tickClock=()=>{sbTime.textContent=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}).replace(/\s?[AP]M$/i,"");setTimeout(tickClock,60000-Date.now()%60000)};
tickClock();
const syncOnline=()=>sbWifi.classList.toggle("is-off",!navigator.onLine);
addEventListener("online",syncOnline);addEventListener("offline",syncOnline);syncOnline();
navigator.getBattery?.().then(b=>{const sync=()=>{sbBattery.style.setProperty("--lvl",b.level);sbBattery.classList.toggle("is-low",b.level<=.2&&!b.charging);sbBattery.classList.toggle("is-charging",b.charging)};["levelchange","chargingchange"].forEach(t=>b.addEventListener(t,sync));sync()}).catch(()=>{});

// Community card: two scenes (comments and writers, then a group chat with a vote).
// Rotates like the Characters card: pauses on hover or focus, holds after a pip click, still under reduced motion.
(()=>{
  const tile=document.getElementById("tile-comments");if(!tile)return;
  const scenes=[...tile.querySelectorAll(".ft-scene")],pips=[...tile.querySelectorAll(".ft-pip")];
  let now=0,visible=false,hovered=false,focused=false,holdUntil=0;
  const show=i=>{
    now=(i+scenes.length)%scenes.length;
    scenes.forEach((s,k)=>s.setAttribute("aria-hidden",k!==now));
    pips.forEach((p,k)=>p.toggleAttribute("aria-current",k===now));
  };
  const flip=button=>{const on=button.getAttribute("aria-pressed")!=="true";button.setAttribute("aria-pressed",on);return on};

  const votes={a:31,b:12,c:7};let mine=null;
  const opts=[...tile.querySelectorAll(".ft-opt")],count=tile.querySelector("#ftVotes");
  const paint=()=>{
    const total=votes.a+votes.b+votes.c;
    opts.forEach(o=>{const k=o.dataset.k,p=Math.round(votes[k]/total*100);o.style.setProperty("--p",p+"%");o.lastElementChild.textContent=p+"%";o.classList.toggle("mine",mine===k)});
    count.textContent=total+" votes";
  };
  paint();

  tile.addEventListener("click",e=>{
    const follow=e.target.closest(".ft-follow"),like=e.target.closest(".ft-like"),opt=e.target.closest(".ft-opt"),pip=e.target.closest(".ft-pip");
    if(follow)follow.textContent=flip(follow)?"Following":"Follow";
    else if(like)like.lastElementChild.textContent=+like.dataset.like+(flip(like)?1:0);
    else if(opt&&mine!==opt.dataset.k){if(mine)votes[mine]--;votes[opt.dataset.k]++;mine=opt.dataset.k;paint()}
    else if(pip){holdUntil=Date.now()+9000;show(+pip.dataset.i)}
  });
  tile.addEventListener("mouseenter",()=>hovered=true);
  tile.addEventListener("mouseleave",()=>hovered=false);
  tile.addEventListener("focusin",()=>focused=true);
  tile.addEventListener("focusout",e=>{if(!tile.contains(e.relatedTarget))focused=false});
  new IntersectionObserver(([e])=>visible=e.isIntersecting,{threshold:.25}).observe(tile);
})();

/* ===== character-card.js ===== */
/* "They have opinions about you" tile. Rotates through the showcase characters (data in cast.js).
   Each portrait gets a card: name, role, a line in their voice and two traits.
   Dots let a visitor pick one; picking holds the rotation for a few seconds so it doesn't snatch it back. */
const featureCharacterImage = document.querySelector('.feature-character-img');
if (featureCharacterImage && typeof SHOWCASE !== 'undefined') {
  const tile = featureCharacterImage.closest('.tile');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ROTATE_MS = 3800, HOLD_MS = 9000, FADE_MS = 280;
  let index = 0, visible = false, hovered = false, focused = false, holdUntil = 0, swapTimer = 0;

  tile.classList.add('cc-tile');
  const card = document.createElement('div');
  card.className = 'cc';
  card.innerHTML = '<b class="cc-name"></b><span class="cc-role"></span><p class="cc-tag"></p><ul class="cc-traits"></ul>';
  const dots = document.createElement('div');
  dots.className = 'cc-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Choose a character');
  dots.innerHTML = SHOWCASE.map((c, i) => `<button type="button" class="cc-dot" data-i="${i}" aria-label="${c.name}, ${c.role}" tabindex="-1"></button>`).join('');
  tile.append(card, dots);
  const $card = s => card.querySelector(s);
  const dotButtons = [...dots.children];

  function paintCharacter(i) {
    const c = SHOWCASE[i];
    featureCharacterImage.src = `images/card-${c.id}.webp`;
    featureCharacterImage.alt = `${c.name}, ${c.role}`;
    tile.style.setProperty('--cc-hue', c.hue);
    $card('.cc-name').textContent = c.name;
    $card('.cc-role').textContent = c.role;
    $card('.cc-tag').textContent = c.tagline;
    $card('.cc-traits').innerHTML = c.traits.map(t => `<li>${t}</li>`).join('');
    dotButtons.forEach((d, k) => {
      if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      d.tabIndex = k === i ? 0 : -1;
    });
  }

  function showCharacter(i) {
    index = (i + SHOWCASE.length) % SHOWCASE.length;
    clearTimeout(swapTimer);
    if (reduced.matches) return paintCharacter(index);
    card.classList.add('is-out');
    swapTimer = setTimeout(() => { paintCharacter(index); card.classList.remove('is-out'); }, FADE_MS);
  }

  // If a portrait is missing, show the colour card on its own instead of a broken-image icon.
  featureCharacterImage.addEventListener('error', () => featureCharacterImage.setAttribute('hidden-art', ''));
  featureCharacterImage.addEventListener('load', () => featureCharacterImage.removeAttribute('hidden-art'));
  paintCharacter(0);

  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.25 }).observe(tile);
  tile.addEventListener('mouseenter', () => { hovered = true; });
  tile.addEventListener('mouseleave', () => { hovered = false; });
  tile.addEventListener('focusin', () => { focused = true; });
  tile.addEventListener('focusout', e => { if (!tile.contains(e.relatedTarget)) focused = false; });

  dots.addEventListener('click', e => {
    const b = e.target.closest('.cc-dot');
    if (!b) return;
    holdUntil = Date.now() + HOLD_MS;
    showCharacter(+b.dataset.i);
  });
  dots.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    holdUntil = Date.now() + HOLD_MS;
    showCharacter(index + (e.key === 'ArrowRight' ? 1 : -1));
    setTimeout(() => dotButtons[index].focus(), reduced.matches ? 0 : FADE_MS + 20);
  });

  if (!reduced.matches) {
    setInterval(() => {
      if (!visible || hovered || focused || document.hidden || Date.now() < holdUntil || !window.__tileActive(tile)) return;
      showCharacter(index + 1);
    }, ROTATE_MS);
  }
}

/* ===== rewind-demo.js ===== */
/* Rewind demo: plays while the card is at least half on screen, stops when it leaves,
   and starts again from the top when it comes back. Reduced-motion visitors keep the static frame. */
(() => {
  const tile = document.querySelector('[data-rewind-demo]');
  if (!tile || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const thread = tile.querySelector('.rw-thread');
  const typed = tile.querySelector('.rw-typed');
  const take = tile.querySelector('.rw-take');
  const btn = tile.querySelector('.rw-btn');
  const OPENER = '“You weren’t supposed to find this.”';
  const TAKES = [
    { you: '“Then tell me why.”', them: '“Because I was trying to protect you.”', mood: 'Dante softens', cool: false },
    { you: '“Who else knows?”', them: '“Nobody. Yet.”', mood: 'Dante pulls away', cool: true }
  ];
  const CANCEL = Symbol('cancel');
  let run = 0, inView = false;

  const node = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
  const bubble = (who, text) => { const b = node('div', 'rw-b ' + who, text); thread.append(b); return b; };
  const dots = () => { const b = node('div', 'rw-b them rw-dots'); b.innerHTML = '<span></span><span></span><span></span>'; thread.append(b); return b; };
  const chip = t => { const c = node('div', 'rw-chip' + (t.cool ? ' cool' : '')); c.innerHTML = '<i></i>'; c.append(t.mood); thread.append(c); return c; };
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const setTake = n => { take.textContent = 'Take ' + n; if (n > 1) restart(take, 'roll'); else take.classList.remove('roll'); };
  const reset = () => {
    thread.replaceChildren(); thread.classList.remove('fade');
    typed.textContent = ''; typed.classList.remove('typing');
    setTake(1);
  };

  async function play(id) {
    const wait = ms => new Promise(r => setTimeout(r, ms)).then(() => { if (id !== run) throw CANCEL; });
    const type = async text => {
      typed.classList.add('typing');
      for (const ch of text) { typed.textContent += ch; await wait(36 + Math.random() * 40); }
    };
    const unplay = async n => { n.classList.add('out'); await wait(230); n.remove(); };
    try {
      for (;;) {
        reset(); await wait(500);
        const d = dots(); await wait(1000); d.remove();
        bubble('them', OPENER); await wait(900);
        for (let i = 0; i < TAKES.length; i++) {
          const t = TAKES[i];
          if (i > 0) {
            restart(btn, 'is-press'); await wait(320);
            for (const n of [...thread.children].slice(1).reverse()) await unplay(n);
            setTake(i + 1); await wait(450);
          }
          await type(t.you); await wait(350);
          typed.textContent = ''; typed.classList.remove('typing');
          bubble('me', t.you); await wait(500);
          const d2 = dots(); await wait(1200); d2.remove();
          bubble('them', t.them); await wait(450);
          chip(t);
          await wait(i === TAKES.length - 1 ? 3200 : 1900);
        }
        thread.classList.add('fade'); await wait(500);
      }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  const start = () => play(++run);
  const stop = () => { run++; };

  reset();
  let seen = false;
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= 0.5) seen = true;
    else if (e.intersectionRatio < 0.15) seen = false;
  }, { threshold: [0, 0.15, 0.5] }).observe(tile);
  setInterval(() => {
    const want = seen && !document.hidden && window.__tileActive(tile);
    if (want && !inView) { inView = true; start(); }
    else if (!want && inView) { inView = false; stop(); }
  }, 400);
})();

/* ===== guide.js ===== */
/* Demo guide. Reads the demo's state and adds three things, without changing how the demo works:
   a caption under the phone, one pulse on the next tap target (only after a pause),
   and tappable reply ideas in the story dock. Runs after story.js, so it shares its globals. */
(() => {
  const steps = $("#steps"), coach = $("#coach"), NUDGE_MS = 2500, NOTICE_MS = 3200;
  const IDEAS = {
    start: ["Why was it hidden?", "I don’t trust you.", "Let’s find the truth together."],
    warn: ["What aren’t you telling me?", "You should have told me.", "I’m staying. I promise."],
    reveal: ["Who else knows about the seal?", "You lied to me.", "I’ll help you find your brother."]
  };
  const done = new Set();
  let frame = 0, nudgeTimer = 0, noticeTimer = 0, notice = "", rewindTried = false;

  // Steps 3 and 4 unlock after the scene ends. This mirrors the rule in story.js.
  const isLocked = i => (i === 2 || i === 3) && !storyFinished;

  function nextTarget() {
    switch (currentStep) {
      case 0: return st.open ? $(".sp-paths button[data-path]") : $(".fd-card[data-open]");
      case 1:
        if (storyFinished) return $(".story-next");
        // After the first reply, point at rewind once. It is the demo's best trick and easy to miss.
        return storyReplies.length === 1 && !rewindTried ? $("[data-rewind]:not([hidden])") : null;
      case 4: return $(".c-compose");
      default: return $(".go");
    }
  }

  function caption() {
    switch (currentStep) {
      case 0: return st.open ? "Pick a path to start the story." : "Tap The Midnight Letter to open it.";
      case 1:
        if (storyFinished) return "That’s the scene. See what your replies changed.";
        if (storyReplies.length === 1 && !rewindTried) return "Not sold on that answer? Tap rewind and say something else.";
        return "Type a reply or tap an idea. Tap a face to meet them.";
      case 2: return "This is what your replies changed. Tap below to see your path.";
      case 3: return "Your path and your relationships. Tap a character for their card.";
      default: return "Comments work too. Add one.";
    }
  }

  function say(message) {
    if (coach.textContent !== message) coach.textContent = message;
  }

  function flash(message) {
    notice = message;
    say(message);
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice = ""; schedule(); }, NOTICE_MS);
  }

  function clearNudge() {
    clearTimeout(nudgeTimer);
    $$(".guide-pulse").forEach(el => el.classList.remove("guide-pulse"));
  }

  function armNudge() {
    clearNudge();
    const target = nextTarget();
    if (target) nudgeTimer = setTimeout(() => target.isConnected && target.classList.add("guide-pulse"), NUDGE_MS);
  }

  function renderIdeas() {
    const dock = $("#own"), existing = $(".ideas");
    const beat = currentStep === 1 && !storyDraft && !storyEnding && !storyFinished && dock?.dataset.busy === "false" ? storyBeat : "";
    if (!IDEAS[beat]) return existing?.remove();
    if (existing?.dataset.beat === beat) return;
    existing?.remove();
    const box = document.createElement("div");
    box.className = "ideas";
    box.dataset.beat = beat;
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Reply ideas");
    box.innerHTML = IDEAS[beat].map(text => `<button type="button" class="idea"><span>${text}</span><small>${APPROACH[classifyReply(text)]}</small></button>`).join("");
    dock.before(box);
    storyScroll();
  }

  function updateScrollCues() {
    screen.querySelectorAll(scrollRows).forEach(row => {
      const max = row.scrollWidth - row.clientWidth;
      if (max <= 1) {
        row.removeAttribute("data-scroll-cue");
        return;
      }
      const atStart = row.scrollLeft <= 1;
      const atEnd = row.scrollLeft >= max - 1;
      row.dataset.scrollCue = atStart ? "right" : atEnd ? "left" : "both";
    });
  }

  screen.addEventListener("scroll", e => {
    if (e.target.matches?.(scrollRows)) updateScrollCues();
  }, true);

  function sync() {
    frame = 0;
    updateScrollCues();
    const playing = !steps.hidden;
    coach.hidden = !playing;
    if (!playing) return clearNudge();
    done.add(currentStep);
    steps.querySelectorAll("li").forEach(li => {
      const i = +li.dataset.s, locked = isLocked(i);
      li.classList.toggle("locked", locked);
      li.classList.toggle("done", done.has(i) && i !== currentStep);
      li.setAttribute("aria-disabled", locked);
    });
    say(notice || caption());
    renderIdeas();
    armNudge();
  }

  function schedule() {
    frame ||= requestAnimationFrame(sync);
  }

  screen.addEventListener("click", e => {
    const idea = e.target.closest(".idea");
    if (idea) return reply(idea.firstElementChild.textContent);
  });
  // Every sideways row supports trackpad/wheel input and a subtle desktop edge nudge.
  const scrollRows = ".fd-pills, .fd-row, .ideas, .scene-cast, .cr-castbar";
  const edgeSize = 34, maxSpeed = 8;
  const hoverRows = new Map();
  let hoverFrame = 0;

  function stopHover(row) {
    hoverRows.delete(row);
    if (!hoverRows.size && hoverFrame) cancelAnimationFrame(hoverFrame);
    if (!hoverRows.size) hoverFrame = 0;
  }

  function tickHover() {
    hoverFrame = 0;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let moved = false;
    for (const [row, pointerX] of hoverRows) {
      if (!row.isConnected) {
        stopHover(row);
        continue;
      }
      const rect = row.getBoundingClientRect();
      const left = rect.left + edgeSize;
      const right = rect.right - edgeSize;
      const maxScroll = row.scrollWidth - row.clientWidth;
      let velocity = 0;
      if (pointerX < left && row.scrollLeft > 0) velocity = -maxSpeed * Math.min(1, (left - pointerX) / edgeSize);
      else if (pointerX > right && row.scrollLeft < maxScroll) velocity = maxSpeed * Math.min(1, (pointerX - right) / edgeSize);
      if (velocity) {
        const before = row.scrollLeft;
        row.scrollLeft += velocity;
        moved ||= row.scrollLeft !== before;
      }
    }
    if (moved && hoverRows.size) hoverFrame = requestAnimationFrame(tickHover);
  }

  screen.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const row = e.target.closest(scrollRows);
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    hoverRows.set(row, e.clientX);
    if (!hoverFrame) hoverFrame = requestAnimationFrame(tickHover);
  });
  screen.addEventListener("pointerover", e => {
    const row = e.target.closest(scrollRows);
    if (row && row.scrollWidth > row.clientWidth + 1 && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hoverRows.set(row, e.clientX);
      if (!hoverFrame) hoverFrame = requestAnimationFrame(tickHover);
    }
  });
  screen.addEventListener("pointerout", e => {
    const row = e.target.closest(scrollRows);
    if (row && !row.contains(e.relatedTarget)) stopHover(row);
  });
  screen.addEventListener("pointerleave", () => {
    hoverRows.clear();
    if (hoverFrame) cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
  });
  screen.addEventListener("wheel", e => {
    const row = e.target.closest(scrollRows);
    if (!row || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const next = row.scrollLeft + e.deltaY;
    if (next < 0 || next > row.scrollWidth - row.clientWidth) return;
    e.preventDefault();
    row.scrollLeft = next;
  }, { passive: false });
  steps.addEventListener("click", e => {
    if (e.target.closest("li.locked")) flash("Finish the scene first. Your replies unlock this step.");
  });
  screen.addEventListener("click", e => { if (e.target.closest("[data-rewind]")) rewindTried = true; });
  phoneEl.addEventListener("pointerdown", clearNudge);
  phoneEl.addEventListener("keydown", clearNudge);

  new MutationObserver(schedule).observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-busy"] });
  new MutationObserver(schedule).observe(steps, { attributes: true, attributeFilter: ["hidden"] });
  sync();
})();

// Keyboard access for the step lists beside the phone (Play and Write).
// Each step can be focused, Enter or Space activates it (through the normal click handlers,
// so a locked step still shows its hint), and the current step is exposed as aria-current.
(function () {
  document.querySelectorAll("#steps, #write-steps").forEach(list => {
    const mark = () => list.querySelectorAll("li").forEach(li => {
      li.tabIndex = 0;
      if (li.classList.contains("on")) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    mark();
    new MutationObserver(mark).observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] });
    list.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const li = e.target.closest("li");
      if (!li || li !== e.target) return;
      e.preventDefault();
      li.click();
    });
  });
})();
})();
