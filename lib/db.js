import { PrismaClient } from '../generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import { createClient } from 'redis';
const g=globalThis;
export function database(){
  if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  if(!g.st2prisma) g.st2prisma=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000},{schema:'stage2'})});
  return g.st2prisma;
}
export async function redis(){
  if(!process.env.REDIS_URL) throw new Error('REDIS_URL is missing');
  if(!g.st2redis){
    const client=createClient({url:process.env.REDIS_URL,socket:{connectTimeout:3000,reconnectStrategy:false},disableOfflineQueue:true});
    client.on('error',err=>console.warn('Redis:',err.message));
    g.st2redis=client; g.st2redisConnect=client.connect().catch(e=>{g.st2redis=null;g.st2redisConnect=null;throw e});
  }
  await g.st2redisConnect;
  if(!g.st2redis?.isReady){g.st2redis=null;g.st2redisConnect=null;throw new Error('Redis disconnected; retry');}
  return g.st2redis;
}
export async function close(){if(g.st2redis?.isOpen)await g.st2redis.quit();if(g.st2prisma)await g.st2prisma.$disconnect()}
