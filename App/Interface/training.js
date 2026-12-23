let section="strength",lastCatalogSection="strength",query="",filters={};
const names={strength:"Musculação",stretch:"Alongar",plan:"Treino do dia",pilates:"Pilates",outdoor:"Sem ginásio"};
function training(){
 const p=plan();
 if(section!=="plan"){
   const kinds=Object.keys(names).filter(k=>k!=="plan");
   const kindsMenu=select(kinds.map(k=>names[k]),kinds.indexOf(section));
   kindsMenu.onchange=()=>{section=lastCatalogSection=kinds[kindsMenu.selectedIndex];filters={};query="";render()};
   page.append(pills(kindsMenu,undefined,"chips"),dayPicker(trainingDay,v=>{trainingDay=v;render()}),
     btn("Treino do dia"+(p.length?" · "+p.length:""),()=>{section="plan";render();window.scrollTo(0,0)},"primary full-width"));
 }else page.append(dayPicker(trainingDay,v=>{trainingDay=v;render()}));
 if(data.trainingEnd){
   const timer=el("strong","training-timer",displayTime(remaining(data.trainingEnd)));timer.id="trainingTime";
   page.append(el("section","card evergreen",el("small","kicker",data.trainingLabel),
     el("div","row spread",timer,btn("Cancelar temporizador",()=>{data.trainingEnd=0;save(true);render()}))));
 }
 if(section==="plan")return workoutPlan();
 const all=CONTENT.catalog.filter(x=>x.kind===section),search=input("search",query),list=el("div","catalog-list");
 function matches(x,k,v){return !v||[x[k]].flat().includes(v)}
 function show(){let found=all.filter(x=>normalized(x.name).includes(normalized(query))&&Object.entries(filters).every(([k,v])=>matches(x,k,v)));list.replaceChildren(txt(found.length+" exercícios"),...found.map((x,index)=>{const entry=card(feature(x.name,x.group+" · "+x.tags.join(" · "),"weight",["sage","sand","lilac"][index%3],()=>exercise(x)),formPair(btn("Ver execução",()=>exercise(x)),btn("＋ Treino",()=>addTraining(x),"primary")));return entry}))}
 search.oninput=()=>{query=search.value;show()};const tools=card(field("Pesquisar exercício",search));
 let details=el("details","",el("summary","","Filtros"));for(let [key,title] of [["group","Grupo"],["areas","Região"],["tags","Equipamento ou adaptação"],...(section==="stretch"?[["moment","Momento"]]:[])]){let options=["Todos",...new Set(all.flatMap(x=>x[key]||[]))],s=select(options,Math.max(0,options.indexOf(filters[key])));s.onchange=()=>{filters[key]=s.selectedIndex?options[s.selectedIndex]:"";show()};details.append(field(title,s))}tools.append(details);page.append(tools,list);show()}
function plan(){return (data.workouts??={})[trainingDay]??=[]}
function permittedLink(value,demo){if(!value)return true;try{let u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&(/(^|\.)youtube\.com$/.test(u.hostname)||u.hostname==="youtu.be"||!demo&&["spotify.com","open.spotify.com","music.apple.com"].includes(u.hostname))}catch{return false}}
function exercise(x){
 const personal=data.workoutSettings?.links?.[x.id]||{};
 const music=input("url",personal.music||"");
 const links=el("details","",el("summary","","Atalhos pessoais"),form([field("Playlist pessoal",music)],()=>{
   if(!permittedLink(music.value,false))return alert("Usa uma ligação HTTPS do YouTube, Spotify ou Apple Music.");
   const settings=data.workoutSettings??={};
   (settings.links??={})[x.id]={...personal,music:music.value};
   save();exercise(x);
 }));
 const detail=[["Preparação",x.start],["Postura",x.cue],["Respiração",x.breath],["Cadência",x.cadence],["Limites",x.limit]];
 const demo=x.id==="out_taichi"?
   panel("sage",heading("Tai Chi · oito movimentos"),
     txt("Cerca de 4 min · Sequência lenta em espelho para seguir os movimentos dos braços e dos pés."),
     link("Ver demonstração da Yogalily no YouTube","https://www.youtube.com/watch?v=EUcxq8eWke8")):
   shortDemo(CONTENT.videos[x.id],x.name,CONTENT.poses[x.id]);
 openSheet(x.name,[demo,heading("Zonas trabalhadas"),row(...x.areas.map(area=>el("span","area-chip",area))),heading("Como executar"),el("div","feature-list exercise-steps",
   ...detail.map(([k,v])=>el("div","",el("strong","",k),txt(v)))),
   personal.music?link("Ouvir playlist pessoal",personal.music):null,links,
btn("＋ Adicionar ao treino de "+trainingDay,()=>addTraining(x),"primary full-width")],
   {full:true,backLabel:"Treinos",subtitle:x.group+" · "+x.tags.join(" · ")});
}
function addTraining(exercise){
 const current=plan();
 if(current.some(item=>item.exercise===exercise.id))return alert("Este exercício já faz parte do treino.");
 current.push({exercise:exercise.id,sets:exercise.sets,reps:exercise.reps,seconds:exercise.hold,rest:exercise.rest,
   load:exercise.tags.includes("Peso do corpo")?"Peso do corpo":"Por definir",done:[]});
 save();closeSheet();section="plan";render();window.scrollTo(0,0);
}
function editSet(x,e){
 const sets=num(e.sets,1,10),reps=num(e.reps,0,100),sec=num(e.seconds,0,3600),rest=num(e.rest,0,600),load=input("text",e.load,40);
 const controls=[["Séries",sets,1],["Repetições",reps,1],["Execução em segundos",sec,5],["Descanso em segundos",rest,5]];
 for(const [label,control] of controls)control.setAttribute("aria-label",label);
 sheet("Ajustar exercício",txt(x.name),form([...controls.map(([label,control,step])=>
   el("div","adjust-row",el("strong","",label),stepper(control,step))),field("Carga",load)],()=>{
   if(!(+reps.value + +sec.value))return alert("Indica repetições ou tempo de execução.");
   Object.assign(e,{sets:+sets.value,reps:+reps.value,seconds:+sec.value,rest:+rest.value,load:load.value,done:e.done.slice(0,+sets.value)});
   save();closeSheet();render();
 }));
}
function startTraining(label,seconds){if(!seconds)return;data.trainingLabel=label;data.trainingEnd=Date.now()+seconds*1000;save(true);render()}
function musicSheet(){
 const music=input("url",data.workoutSettings?.music||"");
 sheet("Música para treinar",el("div","feature-list",
   link("YouTube","https://www.youtube.com/"),link("Spotify","https://open.spotify.com/"),
   link("Apple Music","https://music.apple.com/"),
   data.workoutSettings?.music?link("Ouvir playlist pessoal",data.workoutSettings.music):null),
   form([field("Playlist pessoal",music)],()=>{
     if(!permittedLink(music.value,false))return alert("Ligação musical inválida.");
     (data.workoutSettings??={}).music=music.value;save();closeSheet();render();
   },"Guardar ligação"));
}
function copyWorkout(p){
 const source=input("date"),days=Object.keys(data.workouts||{}).filter(d=>d!==trainingDay&&data.workouts[d]?.length).sort().reverse();
 const options=el("div","feature-list",...days.map(d=>{
   const radio=input("radio",d);radio.name="training-copy";
   radio.onchange=()=>{source.value=d};
   return el("label","radio-row",el("span","",dateWords(d),el("small","copy-count",data.workouts[d].length+" exercícios")),radio);
 }));
 source.onchange=()=>options.querySelectorAll("input").forEach(i=>i.checked=i.value===source.value);
 sheet("Copiar treino",txt("Copia os exercícios e os ajustes para "+dateWords(trainingDay)+"."),
   form([days.length?options:txt("Ainda não tens treinos noutras datas."),field("Data de origem",source),
     p.length?panel("clay",txt("Já existe um treino para esta data.")):null],()=>{
       const other=data.workouts[source.value];
       if(!other?.length||source.value===trainingDay)return alert("Escolhe outra data com treino.");
       if(p.length&&!confirm("Substituir o treino desta data?"))return;
       data.workouts[trainingDay]=other.map(e=>({...e,done:[]}));save();closeSheet();render();
   },"Copiar treino"));
}
function workoutPlan(){
 const p=plan();
 if(!p.length)page.append(txt("Escolhe um exercício no catálogo e adiciona-o a este dia."));
 p.forEach((e,i)=>{let x=CONTENT.catalog.find(x=>x.id===e.exercise);function move(step){let j=i+step;if(j<0||j>=p.length)return;[p[i],p[j]]=[p[j],p[i]];save();render()}
 page.append(card(heading(x.name),txt(e.sets+" séries · "+e.reps+" repetições · "+e.seconds+" s · "+e.load),el("div","row set-buttons",...Array.from({length:e.sets},(_,j)=>{
   const button=btn(String(j+1),()=>{e.done=Array.from({length:e.sets},(_,k)=>k===j?!e.done[k]:!!e.done[k]);save();render()},e.done[j]?"selected":"");
   button.setAttribute("aria-label","Série "+(j+1));button.setAttribute("aria-pressed",!!e.done[j]);return button;
 })),row(btn("Ficha",()=>exercise(x)),btn("Ajustar",()=>editSet(x,e)),i>0?btn("Subir",()=>move(-1)):null,i<p.length-1?btn("Descer",()=>move(1)):null),row(e.seconds?btn("Executar · "+e.seconds+" s",()=>startTraining(x.name,e.seconds)):null,e.rest?btn("Descansar · "+e.rest+" s",()=>startTraining("Descanso",e.rest)):null,btn("Remover",()=>{p.splice(i,1);save();render()},"compact danger"))))});
 page.append(btn("Copiar treino de outra data",()=>copyWorkout(p),"full-width"),heading("Música para treinar"),
   el("div","feature-list",feature("Playlist pessoal","YouTube, Spotify e Apple Music","music","lilac",musicSheet)));
}
