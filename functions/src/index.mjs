import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {defineSecret} from 'firebase-functions/params';
import {createStatsService,StatsError} from './stats.mjs';
initializeApp();
const secret=defineSecret('COUNSEL_STATS_SECRET');
const options={region:'asia-northeast3',enforceAppCheck:process.env.FUNCTIONS_EMULATOR!=='true',secrets:[secret],maxInstances:3,minInstances:0,memory:'256MiB',timeoutSeconds:15,cors:['https://realbeginnerr.github.io',/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/]};
function handler(action){return onCall(options,async request=>{try{const service=createStatsService(getFirestore(),secret.value());const ip=request.rawRequest.ip||request.rawRequest.socket.remoteAddress||'unknown';return await action(service,request.data,ip)}catch(error){if(error instanceof StatsError)throw new HttpsError(error.code,error.message);throw new HttpsError('internal','Statistics are temporarily unavailable.')}})}
export const openReadingSession=handler((service,_data,ip)=>service.open(ip));
export const recordReadingEvent=handler((service,data,ip)=>service.record(data,ip));
export const getPublicTagOrder=handler((service,_data,ip)=>service.order(ip));
