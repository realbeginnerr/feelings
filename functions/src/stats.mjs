import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
export class StatsError extends Error{constructor(code,message){super(message);this.code=code}}
const fail=(code,message)=>{throw new StatsError(code,message)};
const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);
export function createStatsService(db,secret,now=()=>Date.now()){
 if(typeof secret!=='string'||secret.length<32)throw Error('Statistics signing secret must be at least 32 characters.');
 const hmac=s=>createHmac('sha256',secret).update(s).digest('hex');
 const doc=(collection,key)=>db.collection(collection).doc(key);
 const ttl=ms=>new Date(now()+ms);
 const limitRef=(ip,scope,window=60000)=>doc('counselRateLimits',hmac(scope+':'+Math.floor(now()/window)+':'+ip));
 function checkLimit(snapshot,max){if(snapshot.exists&&snapshot.data().count>=max)fail('resource-exhausted','Too many requests. Try again later.')}
 function rateWrite(tx,ref,snapshot){tx.set(ref,{count:(snapshot.exists?snapshot.data().count:0)+1,expiresAt:ttl(2*60*60*1000)})}
 function verify(token){
  if(typeof token!=='string'||token.length>1024)fail('unauthenticated','Invalid reading session.');
  const [payload,signature,extra]=token.split('.');
  if(extra||!payload||!signature||!/^[a-f0-9]{64}$/.test(signature)||!timingSafeEqual(Buffer.from(signature),Buffer.from(hmac(payload))))fail('unauthenticated','Invalid reading session.');
  let data;try{data=JSON.parse(Buffer.from(payload,'base64url').toString())}catch{fail('unauthenticated','Invalid reading session.')}
  if(!id(data.nonce)||!Number.isFinite(data.iat)||!Number.isFinite(data.exp)||data.exp<=now()||data.iat>now()||data.exp-data.iat!==3600000)fail('unauthenticated','Reading session expired.');return data;
 }
 async function open(ip){
  const ref=limitRef(ip,'session');
  await db.runTransaction(async tx=>{const snapshot=await tx.get(ref);checkLimit(snapshot,20);rateWrite(tx,ref,snapshot)});
  const payload=Buffer.from(JSON.stringify({nonce:randomBytes(24).toString('hex'),iat:now(),exp:now()+3600000})).toString('base64url');return {token:payload+'.'+hmac(payload)};
 }
 async function record(input,ip){
  if(!input||typeof input!=='object'||Object.keys(input).some(k=>!['token','kind','requestId','tagIds','quoteId'].includes(k)))fail('invalid-argument','Invalid event.');
  const session=verify(input.token);
  if(!['emotion','view'].includes(input.kind))fail('invalid-argument','Invalid event kind.');
  let ids;
  if(input.kind==='emotion'){
   if(!id(input.requestId)||!Array.isArray(input.tagIds)||!input.tagIds.length||input.tagIds.length>50||!input.tagIds.every(id))fail('invalid-argument','Invalid emotion selection.');
   ids=[...new Set(input.tagIds)];
  }else{if(!id(input.quoteId))fail('invalid-argument','Invalid quote.');if(now()-session.iat<1000)fail('failed-precondition','Quote exposure is too short.');ids=[input.quoteId];}
  const receipt=doc('counselEventReceipts',hmac(session.nonce+':'+input.kind+':'+(input.kind==='view'?input.quoteId:input.requestId)));
  const ipRate=limitRef(ip,'event'),sessionRate=limitRef(session.nonce,'event-session');
  const targets=ids.map(key=>doc(input.kind==='emotion'?'counselTags':'counselQuotes',key));
  const counters=ids.map(key=>doc(input.kind==='emotion'?'counselEmotionStats':'counselQuoteStats',key));
  const total=doc('counselStats','totals');
  return db.runTransaction(async tx=>{
   const [receiptSnap,ipSnap,sessionSnap,...rest]=await Promise.all([tx.get(receipt),tx.get(ipRate),tx.get(sessionRate),...targets.map(ref=>tx.get(ref)),...counters.map(ref=>tx.get(ref)),tx.get(total)]);
   checkLimit(ipSnap,180);checkLimit(sessionSnap,90);
   if(receiptSnap.exists){rateWrite(tx,ipRate,ipSnap);rateWrite(tx,sessionRate,sessionSnap);return {duplicate:true}}
   for(const target of rest.slice(0,ids.length)){if(!target.exists)fail('not-found','Content unavailable.');const d=target.data();if(input.kind==='emotion'?!d.isActive:(d.status!=='published'||d.copyrightStatus!=='approved'))fail('not-found','Content unavailable.');}
   rateWrite(tx,ipRate,ipSnap);rateWrite(tx,sessionRate,sessionSnap);
   rest.slice(ids.length,ids.length*2).forEach((snapshot,i)=>tx.set(counters[i],{count:(snapshot.exists?snapshot.data().count:0)+1,updatedAt:new Date(now())}));
   const totals=rest.at(-1),previous=totals.exists?totals.data():{};
   tx.set(total,{emotionSelections:(previous.emotionSelections||0)+(input.kind==='emotion'?ids.length:0),quoteViews:(previous.quoteViews||0)+(input.kind==='view'?1:0),updatedAt:new Date(now())});
   tx.create(receipt,{expiresAt:new Date(session.exp+30*60000)});
   return {duplicate:false};
  });
 }
 async function order(ip){
  const ref=limitRef(ip,'order');await db.runTransaction(async tx=>{const snap=await tx.get(ref);checkLimit(snap,30);rateWrite(tx,ref,snap)});
  const [tagData,statData]=await Promise.all([db.collection('counselTags').where('isActive','==',true).get(),db.collection('counselEmotionStats').get()]);
  const counts=new Map(statData.docs.map(d=>[d.id,d.data().count||0])),groups=new Map();
  for(const d of tagData.docs){const count=counts.get(d.id)||0;if(!groups.has(count))groups.set(count,[]);groups.get(count).push(d.id)}
  return {groups:[...groups].sort((a,b)=>b[0]-a[0]).map(([,ids])=>ids)};
 }
 return {open,record,order,verify};
}
