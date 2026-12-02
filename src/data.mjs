export const profile = {
  name: 'Akshat Aswal',
  email: 'akshataswal84@gmail.com',
  github: 'https://github.com/akshat3021',
  linkedin: 'https://linkedin.com/in/akshat-aswal-3021m',
  leetcode: 'https://leetcode.com/akshat3021',
  form: 'https://formspree.io/f/mljedpjq',
};
export const projects = [
  {id:'smartseat', name:'SmartSeat', year:'2026', type:'Algorithms', tagline:'Make constraints work together.', summary:'Automated examination seating that separates adjacent students from the same branch.', stack:['C++','Python','Flask','SQLite'], capabilities:['Algorithms','Backend','Full stack'], image:'smartseat.webp', live:'https://smartseat-d3zt.onrender.com/', repo:'https://github.com/akshat3021/SmartSeat', problem:'Manual exam seating is time-consuming and must respect room capacity and branch separation.', approach:'A Flask application validates CSV inputs and invokes a C++ constraint solver to generate an arrangement. Admin and student workflows make the allocation usable.', architecture:['Student & room CSV','Flask validation','C++ solver','Seating map / PDF'], evidence:['Custom constraint-based allocation','Bulk CSV import and visual seating','Student and administrator workflows'], lab:'seating'},
  {id:'medislot', name:'Medislot', year:'2026', type:'Concurrent systems', tagline:'One appointment. One owner.', summary:'Healthcare booking with a multithreaded backend, role-based access and booking conflict prevention.', stack:['C++17','React','PostgreSQL','Supabase'], capabilities:['Backend','Algorithms','Full stack','Data'], image:'medislot.webp', repo:'https://github.com/akshat3021/Medislot', live:'https://medislot-self.vercel.app/', problem:'Concurrent requests must not reserve the same appointment twice.', approach:'A C++ HTTP server handles requests with an eight-worker pool, semaphore scheduling and a wait-for graph. PostgreSQL enforces persistent booking constraints.', architecture:['React clients','C++ HTTP API','Scheduler / auth','PostgreSQL'], evidence:['Patient, doctor and admin roles','Concurrent booking conflict handling','Database-backed persistence and cancellation rules'], lab:'booking'},
  {id:'aegis', name:'Aegis Intelligence', year:'2026', type:'Intelligent interfaces', tagline:'A more personal interface to AI.', summary:'AI productivity companion combining conversational assistance, memory and interactive 3D characters.', stack:['Next.js','TypeScript','Supabase','Groq','Three.js'], capabilities:['AI','Full stack'], image:'aegis.webp', live:'https://aegis-intelligence-v2.vercel.app', repo:'https://github.com/akshat3021/Aegis-Intelligence-V2', problem:'A productivity assistant should retain useful context across conversations instead of starting from scratch.', approach:'The project combines Groq-hosted LLM chat, persona-aware context, PostgreSQL memory, speech-to-text, ElevenLabs text-to-speech and interactive 3D companions.', architecture:['Web / Android UI','Conversation interface','AI assistance','Context / memory'], evidence:['Interactive 3D companion interface','Text and voice assistance','Persistent relevance-scored memory and per-user row-level security']},
  {id:'winddesk', name:'WindDesk', year:'2026', type:'Data engineering', tagline:'Measure the forecast, not the promise.', summary:'Half-hourly analysis of UK wind generation forecasts against actual generation.', stack:['FastAPI','React','TypeScript','Python'], capabilities:['Data','Backend','Full stack'], image:'winddesk.webp', live:'https://aksasw.vercel.app', repo:'https://github.com/akshat3021/jksaawr', problem:'Day-ahead wind forecasts need to be evaluated against generation observations.', approach:'A FastAPI backend compares Elexon forecast and actual data from cached JSON, selecting forecasts available before the decision cutoff. A React dashboard presents half-hourly differences. The deployed version does not perform live ingestion.', architecture:['Elexon data','Cached JSON','FastAPI evaluation','React analytics'], evidence:['Forecast versus actual comparison','Half-hourly data processing','Accuracy evaluation API'], lab:'forecast'},
  {id:'civicfix', name:'CivicFix', year:'2026', type:'Backend applications', tagline:'Give civic issues a clear lifecycle.', summary:'Citizens report, upvote and track complaints while administrators manage resolution.', stack:['Java','Servlets','Tomcat','SQLite'], capabilities:['Backend','Full stack','Data'], image:'civicfix.webp', live:'https://civicfix-r2if.onrender.com', repo:'https://github.com/akshat3021/CivicFix', problem:'Civic complaints are hard to track without a structured reporting and resolution workflow.', approach:'A Java servlet application separates citizen and administrator operations and stores issue records in SQLite.', architecture:['Citizen / admin','Java servlets','Complaint logic','SQLite'], evidence:['Citizen reporting and upvoting','Administrative resolution workflow','Persistent complaint status']},
  {id:'cloudstorage', name:'Cloud File Storage', year:'2025', type:'Cloud applications', tagline:'Keep every user’s files separate.', summary:'Cloud file management with authenticated upload, download, deletion and role-based access.', stack:['React','Material UI','Supabase','PostgreSQL'], capabilities:['Data','Full stack','Backend'], image:'cloudstorage.webp', live:'https://filedalokhiseb.netlify.app', repo:'https://github.com/akshat3021/cloud-file-storage', problem:'A shared storage application needs clear ownership boundaries and authenticated file operations.', approach:'React and Material UI provide the client; Supabase handles authentication, database records and object storage.', architecture:['React / MUI','Supabase Auth','PostgreSQL','Object storage'], evidence:['Authenticated file operations','User and admin access separation','Cloud-hosted storage']},
  {id:'bookmyslot', name:'BookMySlot', year:'2026', type:'Product engineering', tagline:'Make booking a service simpler.', summary:'Service discovery, appointment booking and administration in a full-stack application.', stack:['React','Node.js','Express','PostgreSQL','Stripe'], capabilities:['Full stack','Backend','Data'], image:'bookmyslot.webp', live:'https://book-my-slot-mu.vercel.app', repo:'https://github.com/akshat3021/bookmyslot', problem:'Small businesses need a unified experience for service discovery, scheduling and administration.', approach:'A React client and Express API manage bookings with PostgreSQL transactional row locking, HTTP 409 conflict handling and Stripe Checkout in test mode.', architecture:['Customer UI','Express API','Booking transaction','PostgreSQL'], evidence:['Service discovery and scheduling','Transactional row locking and conflict handling','Stripe Checkout (test mode) and admin analytics']}
];
export const capabilities = [
  {name:'Algorithms', detail:'Constraint solving and scheduling', code:'ALG', x:115,y:108},
  {name:'Backend', detail:'APIs, authentication, concurrency', code:'API', x:430,y:92},
  {name:'Data', detail:'Relational data and analysis', code:'DB', x:460,y:280},
  {name:'AI', detail:'Conversational product interfaces', code:'AI', x:285,y:340},
  {name:'Full stack', detail:'Interfaces through deployment', code:'UI', x:85,y:284}
];
export const skills = [
  ['Languages','C · C++ · Java · Python · JavaScript · TypeScript · SQL'],
  ['Frontend','React · Next.js · HTML · CSS · Tailwind CSS · Material UI'],
  ['Backend','Flask · FastAPI · Node.js · Java Servlets · REST APIs'],
  ['Data & cloud','PostgreSQL · SQLite · Supabase · MySQL · Git · GitHub']
];
export function filterProjects(filter='All', list=projects) {
  return filter==='All' ? list : list.filter(p=>p.capabilities.includes(filter));
}
export function searchPortfolio(query) {
  const tokens=query.toLowerCase().match(/[a-z0-9]+(?:\+\+|#)?/g) || [];
  const stop=new Set(['what','which','your','you','the','about','show','me','do','does','how','is','are','a','an','and','in','of','to','with','for','can','i','have','tell']);
  const terms=tokens.filter(t=>!stop.has(t));
  const records=[
    ...projects.map(p=>({title:p.name,text:p.summary+' '+p.approach,keywords:[p.name,p.type,...p.stack,...p.capabilities,...p.evidence,...(p.id==='medislot'?['concurrency','race condition','multithreading']:[])].join(' '),target:'#project-'+p.id})),
    {title:'Résumé',text:'Download the updated résumé.',keywords:'resume cv download qualifications',target:'assets/resume.pdf'},
    {title:'Experience',text:'Web Development Intern, InAmigos Foundation — July 2026. Built an awareness webpage and conducted a UX and technical audit.',keywords:'internship work experience ngo foundation',target:'#about'},
    {title:'Technical capabilities',text:skills.map(s=>s.join(': ')).join(' | '),keywords:'skills technology programming languages technical',target:'#capabilities'},
    {title:'Education',text:'B.Tech Computer Science & Engineering, Graphic Era Hill University, 2024–2028 (expected).',keywords:'college university degree education student',target:'#about'},
    {title:'Contact',text:profile.email,keywords:'email contact hire opportunities linkedin github',target:'#contact'},
    {title:'Engineering lab',text:'Explore a seating solver, booking conflict model and forecast error calculator.',keywords:'simulation playground experiment demo lab',target:'#lab'}
  ];
  if(!terms.length)return [];
  return records.map(r=>({...r,score:terms.reduce((s,t)=>s+(r.keywords.toLowerCase().includes(t)?3:0)+(r.text.toLowerCase().includes(t)?1:0),0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
}
