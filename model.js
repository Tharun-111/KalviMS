(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KalviDemo=api;})(globalThis,()=>{
const ROLES=['admin','teacher','student'],STATES=['present','absent','late'];
const seed=()=>({role:'teacher',courses:[{id:'CS101',title:'Python Programming',teacher:'Sample Faculty',students:['s1','s2','s3']},{id:'CS205',title:'Database Systems',teacher:'Sample Faculty',students:['s1','s2']}],students:[{id:'s1',name:'Learner A'},{id:'s2',name:'Learner B'},{id:'s3',name:'Learner C'}],attendance:[],assignments:[{id:'a1',course:'CS101',title:'Control Flow Lab',total:20},{id:'a2',course:'CS205',title:'SQL Query Practice',total:30}],submissions:[],materials:[{course:'CS101',title:'Loops and conditions · lesson outline'},{course:'CS205',title:'Relational joins · practice outline'}],audit:[]});
const requireRole=(s,...roles)=>{if(!roles.includes(s.role))throw Error('Not permitted in this demo role');};
const course=(s,id)=>{const c=s.courses.find(c=>c.id===id);if(!c)throw Error('Unknown course');return c;};
const assignment=(s,id)=>{const a=s.assignments.find(a=>a.id===id);if(!a)throw Error('Unknown assignment');return a;};
const note=(s,msg)=>{s.audit.unshift(msg);};
function apply(state,action){const s=JSON.parse(JSON.stringify(state));
 switch(action.type){
 case 'role': if(!ROLES.includes(action.role))throw Error('Unknown role');s.role=action.role;break;
 case 'attendance':{requireRole(s,'teacher');const c=course(s,action.course);if(!c.students.includes(action.student)||!STATES.includes(action.status))throw Error('Invalid attendance record');const old=s.attendance.find(r=>r.course===c.id&&r.student===action.student);if(old)old.status=action.status;else s.attendance.push({course:c.id,student:action.student,status:action.status});note(s,'Recorded '+action.status+' for '+action.student+' in '+c.id);break;}
 case 'submit':{requireRole(s,'student');const a=assignment(s,action.assignment);if(!course(s,a.course).students.includes('s1'))throw Error('Not enrolled');if(s.submissions.some(x=>x.assignment===a.id&&x.student==='s1'))throw Error('Already submitted');s.submissions.push({assignment:a.id,student:'s1',marks:null});note(s,'Sample submission received for '+a.title);break;}
 case 'grade':{requireRole(s,'teacher');const a=assignment(s,action.assignment);const submission=s.submissions.find(x=>x.assignment===a.id&&x.student==='s1');if(!submission)throw Error('No submitted work');if(!Number.isInteger(action.marks)||action.marks<0||action.marks>a.total)throw Error('Marks outside allowed range');submission.marks=action.marks;note(s,'Graded '+a.title+': '+action.marks+'/'+a.total);break;}
 case 'enroll':{requireRole(s,'admin');const c=course(s,action.course);if(!s.students.some(x=>x.id===action.student))throw Error('Unknown student');if(c.students.includes(action.student))throw Error('Already enrolled');c.students.push(action.student);note(s,'Enrolled '+action.student+' in '+c.id);break;}
 default:throw Error('Unknown action');
 } return s;
}
return {seed,apply,ROLES,STATES};
});
