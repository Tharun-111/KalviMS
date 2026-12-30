'use strict';
const K=globalThis.KalviDemo;
let state=K.seed();
const $=q=>document.querySelector(q);
const esc=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const line=(a,b)=>'<div class="line"><div>'+a+'</div>'+b+'</div>';
const panel=(title,body)=>'<section class="panel"><h2>'+title+'</h2>'+body+'</section>';
const studentName=id=>esc(state.students.find(x=>x.id===id)?.name||id);
const stats=()=>[['Courses',state.courses.length],['Sample learners',state.students.length],['Attendance entries',state.attendance.length],['Submitted work',state.submissions.length]];
function render(){
document.querySelectorAll('[data-role]').forEach(b=>{const active=b.dataset.role===state.role;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
$('#overview').innerHTML='<div class="summary">'+stats().map(x=>'<div class="stat"><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div>';
const roster=state.courses.map(c=>'<h3>'+esc(c.title)+' <span class="type">'+c.id+'</span></h3><p class="type">'+c.students.length+' enrolled · '+esc(c.teacher)+'</p>');
let body=[];
if(state.role==='admin')body.push(panel('Course administration',state.courses.map((c,i)=>roster[i]+c.students.map(id=>line(studentName(id),'<span class="pill">Enrolled</span>')).join('')+state.students.filter(x=>!c.students.includes(x.id)).map(x=>line(studentName(x.id),'<button data-action="enroll" data-course="'+c.id+'" data-student="'+x.id+'">Enroll</button>')).join('')).join('')));
if(state.role==='teacher'){
body.push(panel('Attendance register',state.courses.map((c,i)=>roster[i]+c.students.map(id=>{const saved=state.attendance.find(r=>r.course===c.id&&r.student===id)?.status;return line(studentName(id)+' <span class="type">'+(saved?'Recorded: '+esc(saved):'Not recorded')+'</span>','<div class="controls"><select aria-label="Attendance for '+studentName(id)+' in '+c.id+'" data-course="'+c.id+'" data-student="'+id+'">'+K.STATES.map(s=>'<option value="'+s+'" '+(saved===s?'selected':'')+'>'+s+'</option>').join('')+'</select><button data-action="attendance" data-course="'+c.id+'" data-student="'+id+'">Save</button></div>')}).join('')).join('')));
body.push(panel('Grade submitted assignments',state.assignments.map(a=>{const s=state.submissions.find(s=>s.assignment===a.id);return line('<b>'+esc(a.title)+'</b><br><span class="type">'+a.course+' · '+(s?(s.marks===null?'Awaiting grade':s.marks+'/'+a.total):'No submitted work')+'</span>',s?'<div class="controls"><input type="number" aria-label="Marks for '+esc(a.title)+'" data-assignment="'+a.id+'" min="0" max="'+a.total+'" value="'+(s.marks??a.total)+'"><button data-action="grade" data-assignment="'+a.id+'">Save grade</button></div>':'<span class="type">Awaiting learner</span>')}).join('')));
}
if(state.role==='student'){
body.push(panel('My attendance',state.courses.filter(c=>c.students.includes('s1')).map(c=>line(esc(c.title),'<span class="pill">'+esc(state.attendance.find(r=>r.course===c.id&&r.student==='s1')?.status||'Not recorded')+'</span>')).join('')));
body.push(panel('My assignments & marks',state.assignments.filter(a=>state.courses.find(c=>c.id===a.course)?.students.includes('s1')).map(a=>{const s=state.submissions.find(s=>s.assignment===a.id);return line('<b>'+esc(a.title)+'</b><br><span class="type">'+a.course+' · '+(s?(s.marks===null?'Submitted · awaiting grade':s.marks+'/'+a.total+' marks'):'Pending')+'</span>','<button data-action="submit" data-assignment="'+a.id+'" '+(s?'disabled':'')+'>'+ (s?'Submitted':'Submit sample work')+'</button>')}).join('')));
}
body.push(panel('Study materials',state.materials.map(m=>line(esc(m.title),'<span class="type">'+esc(m.course)+' · sample resource</span>')).join('')));
$('#workspace').innerHTML='<div class="split">'+body.join('')+'</div>';
$('#audit').innerHTML=state.audit.length?state.audit.map(s=>'<li>'+esc(s)+'</li>').join(''):'<li>No changes yet. Try a sample action above.</li>';
}
function act(action){try{state=K.apply(state,action);$('#message').className='';$('#message').textContent='Saved to this sample workshop.';render()}catch(e){$('#message').className='error';$('#message').textContent=e.message;}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.role){act({type:'role',role:b.dataset.role});return;}if(b.id==='reset'){state=K.seed();$('#message').className='';$('#message').textContent='Sample data reset.';render();return;}const {action,course,student,assignment}=b.dataset;if(!action)return;let next={type:action,course,student,assignment};if(action==='attendance')next.status=document.querySelector('select[data-course="'+course+'"][data-student="'+student+'"]').value;if(action==='grade')next.marks=document.querySelector('input[data-assignment="'+assignment+'"]').valueAsNumber;act(next);});
render();
