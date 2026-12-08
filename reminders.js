function reminderSelect(minutes=0){
 return select(reminderOptions.map(([,label])=>label),reminderOffsets.indexOf(minutes));
}

function reminderDate(date,time,minutes){
 const due=new Date(date+"T"+time);
 if(minutes===1440){
   due.setDate(due.getDate()-1);
   return due;
 }
 return new Date(due.getTime()-minutes*60000);
}

function pastReminder(task,now=Date.now()){
 return task.repeat===repeats[0]&&task.reminder>=0&&reminderDate(task.date,task.time,task.reminder).getTime()<=now;
}

function parseReminderRows(text,reference=new Date()){
 const drafts=[];
 let headerDate="",pending=null;
 const datePattern=/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-](?:\d{4}|\d{2}))?|depois de amanhã|amanhã|hoje)(?![\p{L}\d])/iu;
 const clockPattern=/\b([01]?\d|2[0-3])(?::([0-5]\d)|\s*h\s*([0-5]\d)?)(?![\d\p{L}])/iu;
 const lines=text.split(/[\r\n;•]+/).flatMap(line=>{
   const cells=line.split("|").map(cell=>cell.trim());
   const complete=cells.filter(cell=>datePattern.test(cell)&&clockPattern.test(cell));
   return complete.length>=2?cells:[line.trim()];
 }).filter(Boolean);
 for(const line of lines){
   const date=line.match(datePattern);
   const clock=line.match(clockPattern)||line.match(/(?:^|\s)(?:às|pelas)\s+([01]?\d|2[0-3])\b(?!\s*[:h])/iu);
   let day="";
   if(date){
     const value=date[0].toLowerCase();
     if(/^\d{4}-/.test(value)){
       day=value;
     }else if(/^\d/.test(value)){
       const [d,m,y]=value.split(/[\/.\-]/);
       const year=y?.length===2?2000+Number(y):y||reference.getFullYear();
       day=year+"-"+pad(m)+"-"+pad(d);
     }else{
       const target=new Date(reference);
       target.setDate(target.getDate()+(value==="hoje"?0:value==="amanhã"?1:2));
       day=dayKey(target);
     }
     if(!validDay(day))day="";
   }
   const time=clock?pad(clock[1])+":"+pad(clock[2]||clock[3]||0):"";
   let title=line
     .replace(date?.[0]||/^$/," ")
     .replace(clock?.[0]||/^$/," ")
     .replace(/\b(?:data|hora)\s*:/giu," ")
     .replace(/^\s*(?:[-–—*☐□]|\d+[.)](?=\s))+\s*/u,"")
     .replace(/(?:\s+(?:às|pelas|em|dia|de|a))+\s*[|,:\-–— ]*$/iu,"")
     .replace(/[|\t]+/g," ")
     .replace(/^[\s,:\-–—]+|[\s,:\-–—]+$/g,"")
     .replace(/\s{2,}/g," ");
   if(/^(?:agenda|lembretes|lista de lembretes|data hora (?:título|tarefa|lembrete))\s*:?$/iu.test(title))title="";
   if(title){
     pending={title:title.slice(0,160),date:day||(date?"":headerDate),time};
     drafts.push(pending);
     continue;
   }
   if(date&&!clock&&(!pending||pending.date||pending.time)){
     headerDate=day;
     pending=null;
     continue;
   }
   if(!date&&!clock)continue;
   if(pending&&(!date||!pending.date)&&(!clock||!pending.time)){
     if(date)pending.date=day;
     if(clock)pending.time=time;
   }else{
     pending={title:"",date:day||(date?"":headerDate),time};
     drafts.push(pending);
   }
 }
 return drafts;
}

function reviewReminderBatch(text){
 const cards=el("div","stack");
 const globalReminder=reminderSelect();
 const entries=[];
 const saveButton=btn("Criar todos",()=>batchForm.requestSubmit(),"primary");
 function updateCount(){
   saveButton.textContent=entries.length===1?"Criar 1 lembrete":"Criar "+entries.length+" lembretes";
   saveButton.disabled=!entries.length;
   entries.forEach((entry,index)=>entry.label.textContent="Lembrete "+(index+1));
 }
 function addEntry(draft={}){
   const title=input("text",draft.title||"",160),date=input("date",draft.date||""),time=input("time",draft.time||"");
   const reminder=reminderSelect(reminderOffsets[globalReminder.selectedIndex]);
   title.required=date.required=time.required=true;
   const label=heading("");
   const entry={title,date,time,reminder,label};
   const remove=btn("Retirar",()=>{
     entries.splice(entries.indexOf(entry),1);
     section.remove();
     updateCount();
   });
   const section=card(el("div","row spread",label,remove),field("Título",title),formPair(field("Data",date),field("Hora",time)),reminderField(reminder));
   entries.push(entry);
   cards.append(section);
   updateCount();
 }
 const batchForm=el("form","stack",cards,btn("＋ Adicionar lembrete",()=>addEntry()),saveButton);
 batchForm.onsubmit=event=>{
   event.preventDefault();
   if(!entries.length)return;
   const tasks=entries.map(({title,date,time,reminder})=>({
     id:crypto.randomUUID(),title:title.value.trim(),date:date.value,time:time.value,
     repeat:repeats[0],priority:1,reminder:reminderOffsets[reminder.selectedIndex],readAloud:true,notes:"",done:{}
   }));
   const invalid=tasks.findIndex(task=>!task.title||pastReminder(task));
   if(invalid>=0){
     const task=tasks[invalid],entry=entries[invalid];
     alert(!task.title?"Preenche o título do lembrete "+(invalid+1)+".":"O aviso do lembrete "+(invalid+1)+" já passou. Ajusta a data, a hora ou a antecedência.");
     (!task.title?entry.title:entry.reminder).focus();
     return;
   }
   if(data.tasks.length+tasks.length>10000){
     alert("O lote ultrapassa o limite de 10 000 tarefas.");
     return;
   }
   const previous=data.tasks;
   data.tasks=previous.concat(tasks);
   try{save(true)}catch{
     data.tasks=previous;
     alert("Não foi possível guardar os lembretes. Os dados já guardados estão disponíveis.");
     return;
   }
   closeSheet();
   render();
   notice(tasks.length===1?"1 lembrete criado.":tasks.length+" lembretes criados.");
 };
 const source=el("details","batch-review",el("summary","","Texto reconhecido"),el("pre","ocr-text",text));
 const shared=select(["Igual para todos","Por lembrete"],0);
 const apply=btn("Aplicar a todos",()=>entries.forEach(entry=>{
   entry.reminder.selectedIndex=globalReminder.selectedIndex;
   entry.reminder.dispatchEvent(new Event("change"));
 }),"full-width");
 const global=reminderField(globalReminder);
 shared.onchange=()=>{global.hidden=apply.hidden=shared.selectedIndex===1};
 openSheet("Rever lembretes da imagem",[source,labeledControl("Antecedência do aviso",pills(shared)),global,apply,batchForm],
   {subtitle:"Confirma os títulos, as datas e as horas antes de guardar."});
 const drafts=parseReminderRows(text);
 for(const draft of drafts.length?drafts:[{}])addEntry(draft);
}

window.recognizedBatch=reviewReminderBatch;
