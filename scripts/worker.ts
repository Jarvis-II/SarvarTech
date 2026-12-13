import 'dotenv/config';
import {releaseExpired} from '../lib/orders.js';
import {database,close} from '../lib/db.js';
let stopping=false;
let wake:ReturnType<typeof setTimeout>;
const pause=()=>new Promise<void>(resolve=>{wake=setTimeout(resolve,5000)});
for(const signal of ['SIGINT','SIGTERM'] as const)process.on(signal,()=>{stopping=true;clearTimeout(wake);void close().finally(()=>process.exit(0))});
console.log('Reservation worker started: checks SQL deadlines every 5 seconds.');
while(!stopping){try{const count=await releaseExpired();if(count)console.log(`Expired reservations checked: ${count}`);await database().session.deleteMany({where:{expires_at:{lt:new Date()}}})}catch(e){console.error('Worker:',e instanceof Error?e.message:String(e))}await pause()}
