const $=s=>document.querySelector(s);
function el(tag,cls,...kids){const n=document.createElement(tag);if(cls)n.className=cls;n.append(...kids.filter(k=>k!=null));return n}
const txt=s=>el("p","",s), heading=s=>el("h2","",s),card=(...kids)=>el("section","card",...kids),row=(...kids)=>el("div","row",...kids);
function btn(s,fn,cls=""){let b=el("button",cls,s);b.type="button";b.onclick=fn;return b}
function field(label,input){return el("label","",label,input)}
function input(type,value="",max){let i=el("input");i.type=type;i.value=value;if(max)i.maxLength=max;return i}
function num(v,min,max){let n=input("number",v);Object.assign(n,{min,max,required:true});return n}
function area(v,max){let i=el("textarea");i.value=v;i.maxLength=max;return i}
function select(options,current){let s=el("select");options.forEach((v,i)=>s.add(new Option(v,String(i))));s.selectedIndex=current;return s}
const dialog=$("#planner-dialog"),page=$("#page");function closeSheet(){dialog.close()}
function sheet(title,...items){openSheet(title,items)}
function form(items,action,label="Guardar"){let f=el("form","",...items),b=el("button","primary",label);b.type="submit";f.append(b);f.onsubmit=e=>{e.preventDefault();action()};return f}
let noticeTimer;
function notice(s){
 const toast=$("#toast");
 ($("#offset-dialog").open?$("#offset-dialog"):dialog.open?dialog:document.body).append(toast);
 toast.textContent=s;
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>toast.textContent="",6500);
}
let tab="Hoje",returnPage="",day=today(),devDay=today(),trainingDay=today(),lastDay=today();
function go(to,remember=true){
 if(to!==tab) returnPage=remember&&!mainTabs.includes(to)?tab:"";
 tab=to;
 render();
 window.scrollTo(0,0);
}
function dayPicker(value,change){return dateControl(value,change)}
function pug(){
 const custom=validPugPhoto(data.pugPhoto);
 const i=el("img",custom?"pug wave pug-photo":"pug wave");
 i.src=custom?"data:image/jpeg;base64,"+data.pugPhoto:"pug.png";
 i.alt=custom?"Fotografia de "+data.name:data.name+" com bandana verde";
 if(!custom)i.style.filter=["none","grayscale(1)","sepia(.5)"][data.appearance||0];
 function play(){i.classList.remove("wave");void i.offsetWidth;i.classList.add("wave")}
 i.onclick=play;i.tabIndex=0;i.setAttribute("role","button");
 i.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();play()}};
 return i;
}
function progress(n,total){let p=el("progress");p.max=Math.max(total,1);p.value=n;p.setAttribute("aria-label",n+" de "+total);return p}
function render(){
 document.documentElement.classList.toggle("dark",!!data.dark);
 document.documentElement.dataset.theme=data.theme||0;
 native("appearance",{dark:!!data.dark});
 renderMast();
 page.dataset.page=tab;
 page.replaceChildren();
 const pages={Hoje:home,Agenda:agenda,"Bem-estar":wellbeing,Explorar:explore,"Por retomar":resumeTasks,
   Hábitos:habits,Foco:focus,Pug:settings,Meditação:meditation,Devocional:devotional,Treinos:training,
   Fitness:fitness,Receitas:recipes,"Meu pet":pets,Comportamentos:petCare,"Calorias dos alimentos":food};
 pages[tab]();
}
function tasksFor(d){return data.tasks.filter(t=>occurs(t,d)).sort((a,b)=>a.time.localeCompare(b.time))}
function taskEntry(task,date){
 const done=!!task.done[date];
 const toggle=btn(done?"✓":"",()=>{task.done[date]=!done;save(true);render()},"task-check"+(done?" checked":""));
 toggle.setAttribute("aria-label",(done?"Reabrir ":"Concluir ")+task.title);
 toggle.setAttribute("aria-pressed",done);
 const due=tab==="Por retomar"?dateWords(date)+" · "+task.time:task.time;
 const body=btn("",()=>taskForm(task),"task-entry-text"+(done?" complete":""));
 body.append(el("strong","",task.title),el("small","",due+(task.repeat!==repeats[0]?" · "+task.repeat.toLowerCase():"")));
 const priority=el("small","priority",priorities[task.priority]);
 priority.dataset.priority=task.priority;
 return el("div","task-entry",toggle,body,priority,iconButton("pen","Editar "+task.title,()=>taskForm(task),"task-edit"));
}
function taskList(tasks,date){
 return el("div","task-list",...(tasks.length?tasks.map(t=>taskEntry(t,date??t.date)):
   [el("p","empty","Ainda não tens tarefas para este dia.")]));
}
function outstanding(){
 const date=today();
 return data.tasks.filter(t=>t.date<date&&t.repeat===repeats[0]&&!t.done[t.date])
   .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
}
function resumeTasks(){
 const tasks=outstanding();
 page.append(taskList(tasks),txt("Toca numa tarefa para a editar ou no círculo para a concluir."));
}
function home() {
 const now=new Date(),date=today(),tasks=tasksFor(date),n=tasks.filter(t=>t.done[date]).length;
 const current=pad(now.getHours())+":"+pad(now.getMinutes());
 const next=tasks.find(t=>!t.done[date]&&t.time>=current);
 const meter=el("div","day-meter",el("strong","",n+"/"+tasks.length));
 meter.style.setProperty("--fraction",tasks.length?n/tasks.length:0);
 const progressCard=el("div","today-progress",meter,el("small","",tasks.length===n?"Concluídas":(tasks.length-n)+" por fazer"));
 progressCard.setAttribute("aria-label",n+" de "+tasks.length+" tarefas concluídas");
 const nextCard=el("div","today-next");
 const nextLabel=el("small","","A seguir"+(next?" · "+next.time:""));
 const nextTitle=el("strong","",next?.title||"Sem tarefas agendadas");
 if(next){
   const edit=btn("",()=>taskForm(next),"next-task-edit");
   edit.append(nextLabel,nextTitle);
   const complete=iconButton("check","Concluir próxima tarefa: "+next.title,()=>{
     next.done[date]=true;save(true);render();
   },"next-task-check");
   nextCard.append(edit,el("div","row spread",el("span","",priorities[next.priority]),complete));
 }else nextCard.append(nextLabel,nextTitle);
 page.append(el("div","today-at-a-glance",progressCard,nextCard),heading("As tuas prioridades"),
   taskList(tasks.slice().sort((a,b)=>Number(!!a.done[date])-Number(!!b.done[date])||b.priority-a.priority),date));
 const overdue=outstanding();
 if(overdue.length)page.append(feature(overdue.length+(overdue.length===1?" tarefa por retomar":" tarefas por retomar"),
   overdue[0].title+" · "+dateWords(overdue[0].date),"clock","clay",()=>go("Por retomar")));
 page.append(heading("Um momento para ti"),el("div","shortcuts",
   shortcut("Foco",(data.focusMinutes||25)+" min","clock","lilac",()=>go("Foco")),
   shortcut("Treino","De hoje","weight","sage",()=>workout("strength")),
   shortcut("Reflexão","Do dia","book","sand",()=>{devDay=date;go("Devocional")})));
}
let calendarMonth=day.slice(0,7),habitDay=today();
function calendar(){
 const start=new Date(calendarMonth+"-01T12:00:00"), year=start.getFullYear(),month=start.getMonth();
 function shift(n){calendarMonth=dayKey(new Date(year,month+n,1,12)).slice(0,7);render()}
 const grid=el("div","calendar");
 for(const label of ["S","T","Q","Q","S","S","D"])grid.append(el("small","",label));
 for(let n=0;n<(start.getDay()+6)%7;n++)grid.append(el("span"));
 const last=new Date(year,month+1,0).getDate();
 for(let n=1;n<=last;n++){const stamp=calendarMonth+"-"+pad(n),has=data.tasks.some(t=>occurs(t,stamp));
 const b=btn(String(n),()=>{day=stamp;render()},stamp===day?"selected":"");if(has)b.classList.add("marked");b.setAttribute("aria-label",stamp+(has?", com tarefas":""));grid.append(b)}
 return el("section","card agenda-calendar",el("div","row spread",iconButton("back","Mês anterior",()=>shift(-1)),heading(start.toLocaleDateString("pt-PT",{month:"long",year:"numeric"})),iconButton("arrow","Mês seguinte",()=>shift(1))),grid,btn("Ir para hoje",()=>{day=today();calendarMonth=day.slice(0,7);render()},"full-width"));
}
function agenda(){
 const tasks=tasksFor(day);
 page.append(calendar(),heading(dateWords(day)),taskList(tasks,day),
   btn("＋ Agendar tarefa",()=>taskChooser(day),"primary full-width"));
}
function capture(kind){
 if(kind==="voice"){
   const phrase=area("",4000),preview=el("div","task-list"),review=btn("Rever lembrete",()=>
     taskForm(parseText(phrase.value)),"primary full-width");
   phrase.placeholder="Escreve ou dita a tua frase";
   function update(){
     const parsed=phrase.value.trim()?parseText(phrase.value):null;
     review.disabled=!parsed;
     preview.replaceChildren(...(parsed?[["Título",parsed.title],["Data",validDay(parsed.date)?dateWords(parsed.date):"Por indicar"],["Hora",parsed.time||"Por indicar"]].map(([label,value])=>
       el("div","preview-row",el("small","",label),el("strong","",value))):[el("p","empty","A pré-visualização aparece aqui.")]));
   }
   phrase.oninput=update;
   update();
   openSheet("Ditar lembrete",[field("A tua frase",phrase),panel("sand",txt("Toca no microfone do teclado do iPhone para ditar.")),
     heading("O que percebemos"),preview,review],{subtitle:"Usa o microfone do teclado ou escreve uma frase."});
   return;
 }
 const layout=select(["Um lembrete","Vários lembretes"],0);
 const photos=el("div","form-pair",...["Fototeca","Câmara"].map((label,index)=>
   shortcut(label,"",index?"camera":"photo",index?"lilac":"sage",()=>{
     const mode=layout.selectedIndex===1?"reminderBatch":"reminder";
     if(native("photo",{camera:index===1,mode}))closeSheet();
     else notice("A leitura da imagem está disponível na app para iPhone.");
   })));
 sheet("Criar a partir de imagem",labeledControl("O que contém a imagem?",pills(layout)),
   txt("Usa uma lista, um horário ou um papel com várias datas."),photos,
   txt("O texto da imagem é lido no próprio iPhone."),btn("Cancelar",closeSheet,"full-width"));
}
window.recognized=text=>taskForm(parseText(text));

function taskForm(t={}){
 let title=input("text",t.title||"",160),notes=area(t.notes||"",4000),date=input("date",t.date??today()),time=input("time",t.time??"09:00"),p=select(priorities,t.priority??1),r=select(repeats,Math.max(0,repeats.indexOf(t.repeat))),rem=reminderSelect(t.reminder);
 let readAloud=t.readAloud!==false;
 title.required=date.required=time.required=true;
 sheet(t.id?"Editar tarefa":t.source?"Rever lembrete":"Escrever tarefa",t.source?card(txt(t.source),txt("Confirma o assunto, a data e a hora.")):null,form([field("Título",title),field("Notas",notes),formPair(field("Data",date),field("Hora",time)),labeledControl("Prioridade",pills(p)),labeledControl("Repetição",pills(r,["Não repete","Diária","Semanal"])),reminderField(rem),toggleField("Ler em voz alta","O Pug lê o lembrete na hora",readAloud,v=>readAloud=v)],()=>{
 if(!title.value.trim())return title.focus();
 const task={id:t.id||crypto.randomUUID(),title:title.value.trim(),notes:notes.value,date:date.value,time:time.value,priority:p.selectedIndex,repeat:repeats[r.selectedIndex],reminder:reminderOffsets[rem.selectedIndex],readAloud,done:t.done||{}};
 const timingChanged=!t.id||["date","time","repeat","reminder"].some(key=>task[key]!==t[key]);
 if(timingChanged&&pastReminder(task))return alert("O aviso já passou. Ajusta a data, a hora ou a antecedência.");
 if(t.id)data.tasks[data.tasks.indexOf(t)]=task;else data.tasks.push(task);save(true);closeSheet();render()}),t.id?btn("Eliminar tarefa",()=>{if(confirm("Eliminar a tarefa e todas as suas repetições?")){data.tasks=data.tasks.filter(x=>x.id!==t.id);save(true);closeSheet();render()}},"danger full-width"):null)
}
function habitCard(h){
 const d=tab==="Hábitos"?habitDay:today(),n=h.counts[d]||0;
 function change(delta){
   if(d>today()||delta>0&&n>=h.target)return;
   h.counts[d]=Math.max(0,Math.min(999,n+delta));save();render();
 }
 const edit=btn("Editar",()=>habitForm(h),"compact");
 const minus=iconButton("minus","Diminuir "+h.title,()=>change(-1));
 const plus=iconButton("plus","Registar "+h.title,()=>change(1),"primary");
 minus.disabled=d>today()||!n;
 plus.disabled=d>today()||n>=h.target;
 const icon=/água|hidrata|pausa|descans/i.test(h.title)?"leaf":"book";
 const title=el("div","habit-title",el("span","feature-icon",glyph(icon)),el("div","feature-text",
   el("strong","",h.title),el("small","",n+" de "+h.target+" "+h.unit)));
 return el("section","card habit-card",el("div","row spread",title,edit),progress(n,h.target),
   el("div","row spread",minus,el("small","",n>=h.target?"Objetivo atingido":d>today()?"Dia futuro":d===today()?"Podes registar até hoje":"Registo do dia"),plus));
}
function habits(){
 const dayOfWeek=(new Date(habitDay+"T12:00:00").getDay()+6)%7;
 const first=dateChange(habitDay,-dayOfWeek);
 function change(date){habitDay=date;render()}
 const week=el("div","habit-week",...Array.from({length:7},(_,i)=>{
   const date=dateChange(first,i),button=btn("",()=>change(date),date===habitDay?"selected":"");
   button.append(el("small","","Seg Ter Qua Qui Sex Sáb Dom".split(" ")[i]),el("strong","",String(Number(date.slice(-2)))));
   button.setAttribute("aria-label",dateWords(date));return button;
 }));
 page.append(el("section","card habit-calendar",week,el("div","row spread",
   btn("‹ Semana",()=>change(dateChange(habitDay,-7)),"compact"),
   btn("Semana ›",()=>change(dateChange(habitDay,7)),"compact")),
   dayPicker(habitDay,change)),...data.habits.map(habitCard),
   btn("＋ Novo hábito",()=>habitForm(),"primary full-width"));
}
function habitForm(h){
 const name=input("text",h?.title||"",80),target=num(h?.target||1,1,999),unit=input("text",h?.unit||"vezes",30);
 name.required=true;target.setAttribute("aria-label","Objetivo diário");
 const preview=el("strong"),unitButtons=["copos","minutos","páginas","pausas"].map(value=>btn(value,()=>{unit.value=value;update()},"compact"));
 function update(){
   preview.textContent=(h?.counts[habitDay]||0)+" de "+target.value+" "+unit.value;
   unitButtons.forEach(b=>b.classList.toggle("selected",b.textContent===unit.value));
 }
 target.oninput=target.onchange=unit.oninput=update;update();
 sheet(h?"Editar hábito":"Novo hábito",form([field("Nome",name),labeledControl("Objetivo diário",stepper(target,1)),
   field("Unidade",unit),row(...unitButtons),panel("sage",el("small","","Pré-visualização"),preview)],()=>{
     if(!name.value.trim())return name.focus();
     const obj=h||newHabit("",1,"");
     Object.assign(obj,{title:name.value.trim(),target:+target.value,unit:unit.value});
     if(!h)data.habits.push(obj);
     save();closeSheet();render();
   }),h?btn("Eliminar hábito",()=>{
     if(confirm("Eliminar este hábito e o seu histórico?")){data.habits=data.habits.filter(x=>x!==h);save();closeSheet();render()}
   },"danger full-width"):null);
}
const moodLabels=["Muito em baixo","Em baixo","Razoável","Bem","Muito bem"];
const energyLabels=["Baixa","Média","Alta"];
function checkinHistory(){
 const days=Object.entries(data.checkins||{})
   .filter(([date,entry])=>validDay(date)&&(moodLabels[entry?.mood]||energyLabels[entry?.energy]))
   .sort(([a],[b])=>b.localeCompare(a));
 const entries=days.map(([date,entry])=>el("div","checkin-entry",
   el("strong","",dateWords(date)),txt([
     moodLabels[entry.mood]&&"Humor · "+moodLabels[entry.mood],
     energyLabels[entry.energy]&&"Energia · "+energyLabels[entry.energy]
   ].filter(Boolean).join("  |  "))));
 return el("details","card checkin-history",el("summary","","Histórico de bem-estar"),
   entries.length?el("div","feature-list",...entries):txt("Os teus registos diários aparecem aqui."));
}
function wellbeing(){let d=today(),check=data.checkins?.[d]||{},mode=select(modes,data.homeMode??2);mode.onchange=()=>{data.homeMode=mode.selectedIndex;save();render()};
 function choices(key,opts){return el("div","checkin-choices "+key,...opts.map((s,i)=>{
   const b=btn("",()=>{
     try{saveCheckin(today(),key,i)}
     catch{notice("Não foi possível guardar o registo de bem-estar.");return}
     render();
     notice("Registo de bem-estar guardado.");
   },check[key]===i?"selected":"");
   if(key==="mood")b.append(glyph("mood"+i));
   b.append(el("small","",s));b.setAttribute("aria-label",s);b.setAttribute("aria-pressed",check[key]===i);return b;
 }))}
 page.append(card(heading("Organização do dia"),labeledControl("Como queres organizar o dia?",pills(mode,["Autocuidado","Trabalho","Misto"])),heading("Como te sentes?"),choices("mood",moodLabels),el("strong","field-label","Energia"),choices("energy",energyLabels),check.updated?el("small","","Registado hoje às "+new Date(check.updated).toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit"})):null),checkinHistory(),el("section","card evergreen",el("small","kicker","Reflexão do dia · "+["Autocuidado","Trabalho","Misto"][data.homeMode??2]),txt(([["O teu ritmo também merece cuidado.", "Uma pausa pode ser o próximo passo.", "Hoje, reserva um pequeno momento para ti.", "Descansar também faz parte do caminho.", "Não precisas de fazer tudo para ter um bom dia.", "Escolhe um gesto de cuidado que caiba no teu dia.", "Começa por aquilo de que precisas agora."], ["Escolhe uma prioridade e dá-lhe espaço.", "Uma coisa de cada vez também é progresso.", "Um pequeno começo vale mais do que um plano perfeito.", "Deixa margem entre duas tarefas.", "Uma pausa pode ajudar a recuperar a atenção.", "Terminar uma etapa já conta.", "Define o próximo passo, não o caminho inteiro."], ["O dia tem espaço para fazer e para cuidar.", "O importante também inclui o teu bem-estar.", "Planeia com intenção e deixa espaço para a vida.", "Um passo pequeno continua a ser um passo.", "Podes ajustar o plano à energia de hoje.", "Fazer menos, com atenção, também conta.", "Entre uma tarefa e outra, lembra-te de ti."]])[data.homeMode??2][(dayNum(d)%7+7)%7]),txt(["Hoje, começa por um gesto de cuidado.","Escolhe uma tarefa essencial e um bloco de foco.","Equilibra uma prioridade com um momento para ti."][data.homeMode??2])),el("div","row spread",heading("Hábitos essenciais"),btn("Ajustar",()=>go("Hábitos"),"compact")), ...data.habits.filter(h=>/água|hidrata|pausa|descans|^ler$|leitura/i.test(h.title)).map(habitCard),heading("Tempo para ti"),el("div","shortcuts",shortcut("Treinos","Move-te","weight","sage",()=>go("Fitness")),shortcut("Meditação","Práticas e vídeos","leaf","lilac",()=>go("Meditação")),shortcut("Devocional","Do dia","book","sand",()=>go("Devocional"))))}
function devotional(){let r=reading(devDay),note=area(data.devotional?.[devDay]||"",10000);note.oninput=()=>{(data.devotional??={})[devDay]=note.value;save()};page.append(dayPicker(devDay,v=>{devDay=v;render()}),el("section","card evergreen",el("small","kicker","Reflexão"),heading(r[0]),...r[1].split("\n\n").map(txt)),panel("sand",heading("Oração ou intenção"),txt(r[2])),card(heading("Reflexão pessoal"),txt(r[3]),field("A tua nota",note),txt("Guardada automaticamente neste dispositivo.")))}
function link(label,url){let a=el("a","action",label);try{if(new URL(url).protocol!=="https:")throw Error();a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.onclick=e=>{if(native("open",{url}))e.preventDefault()}}catch{a.removeAttribute("href")}return a}
function meditation(){
 const practices=[
   ["Como começar a meditar","Senta-te de forma confortável. Deixa os ombros soltos e repara na respiração. Sempre que te distraíres, volta com calma à sensação de respirar.","lilac"],
   ["Percorrer o corpo com atenção","Começa pelos pés e vai levando a atenção às pernas, ao tronco e à cabeça. Observa o que sentes em cada zona.","sand"],
   ["Atenção à respiração","Repara no ar a entrar e a sair. Deixa a respiração seguir ao seu ritmo. Quando a atenção se afastar, volta a reparar no ar.","blue"]
 ];
 const list=el("div","feature-list");
 for(const [title,guide,tone] of practices){
   const details=el("details","practice",el("summary","feature",el("span","feature-icon",glyph("leaf")),
     el("strong","",title),el("span","feature-arrow",glyph("arrow"))),
     el("ol","practice-steps",...guide.split(/(?<=\.)\s+/).map(s=>el("li","",s))));
   details.dataset.tone=tone;list.append(details);
 }
 list.firstElementChild.open=true;
 page.append(list);
 const classes=[
   ["Yoga dinâmico","sage",[
     ["Yoga Matinal — Começar o Dia Bem","bjIaBMaI3bk","20 min · Prática fluida para começar o dia."],
     ["Yoga para Iniciantes — Aula Completa","1BEJVlOnb_o","30 min · Aquecimento, Saudação ao Sol e posturas de Guerreiro."],
     ["Yoga para iniciantes: aprenda do jeito certo","30Dv2g5WXiA","Posturas passo a passo, com atenção ao alinhamento."]
   ]],
   ["Pilates dinâmico","lilac",[
     ["Pilates Passo a Passo em Casa","8fWcOdaIM8U","Iniciantes · Exercícios no tapete, sem saltos."],
     ["Pilates em Casa do Zero — Aula 1","vcBkGzUPl3Q","Exercícios em pé para mobilidade, equilíbrio e força."]
   ]]
 ];
 for(const [title,tone,videos] of classes){
   const lessons=videos.map(([name,id,description])=>el("div","practice-video",
     link(name,"https://www.youtube.com/watch?v="+id),txt(description)));
   page.append(panel(tone,heading(title),el("div","feature-list",...lessons)));
 }
}
function remaining(end){return Math.max(0,Math.ceil((end-Date.now())/1000))}
function displayTime(sec){return pad(Math.floor(sec/60))+":"+pad(sec%60)}
function focus(){let minutes=num(data.focusMinutes||25,1,180);minutes.disabled=!!data.focusRunning;minutes.setAttribute("aria-label","Duração do foco em minutos");minutes.onchange=()=>{if(minutes.checkValidity()){data.focusMinutes=+minutes.value;resetFocus()}};
 let time=el("div","timer",displayTime(data.focusRunning?remaining(data.focusEnd):data.focusRemaining??1500));time.id="focusTime";
 let choices=["Foco livre",...data.tasks.map(t=>t.title)],choice=select(choices,1+data.tasks.findIndex(t=>t.id===data.focusTask));choice.onchange=()=>{data.focusTask=data.tasks[choice.selectedIndex-1]?.id||"";save()};page.append(el("section","card focus-task",el("span","feature-icon",glyph("clock")),field("Tarefa atual",choice)));
 page.append(el("section","card focus-card",el("div","focus-ring",time,el("small","",data.isBreak?"Pausa":"Concentração")),el("div","focus-pug",pug()),labeledControl("Duração do foco",stepper(minutes,1,"min")),el("div","focus-actions",btn(data.focusFinished?"Preparar "+(data.isBreak?"foco":"pausa"):data.focusRunning?"Pausar":"Começar",()=>{if(data.focusFinished){data.isBreak=!data.isBreak;data.focusRemaining=(data.isBreak?5:data.focusMinutes||25)*60;data.focusFinished=false}else if(data.focusRunning){data.focusRemaining=remaining(data.focusEnd);data.focusRunning=false}else{data.focusEnd=Date.now()+(data.focusRemaining??1500)*1000;data.focusRunning=true}save(true);render()},"primary"),btn("Repor",resetFocus))),
   el("div","feature-list",feature("Pausa de 5 minutos","Disponível quando a sessão termina","clock","sand",()=>{
     if(data.focusFinished&&!data.isBreak){data.isBreak=true;data.focusRemaining=300;data.focusFinished=false;save(true);render()}
     else notice("Podes preparar uma pausa de 5 minutos quando terminares uma sessão de foco.");
   }),feature("Aviso de fim","Depende das permissões do iPhone","bell","sage",diagnoseAlarms)))}
function resetFocus(){Object.assign(data,{focusRunning:false,focusFinished:false,isBreak:false,focusRemaining:(data.focusMinutes||25)*60});save(true);render()}
function tick(){if(lastDay!==today()){lastDay=today();if(!dialog.open)render()}const clock=$(".planner-clock");if(clock)clock.textContent=clockText();if(data.focusRunning){let s=remaining(data.focusEnd);if($("#focusTime"))$("#focusTime").textContent=displayTime(s);if(!s){data.focusRunning=false;data.focusFinished=true;data.focusRemaining=0;save();if(tab==="Foco")render()}}if(data.trainingEnd){let s=remaining(data.trainingEnd);if($("#trainingTime"))$("#trainingTime").textContent=displayTime(s);if(!s){data.trainingEnd=0;save();if(tab==="Treinos")render();notice("Temporizador de treino terminado.")}}}
save();
