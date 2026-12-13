import { randomBytes, createHash, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { database } from './db.js';
import { fail,text,normalizeEmail } from './rules.mjs';
const scrypt=promisify(scryptCb);
const digest=s=>createHash('sha256').update(s).digest('hex');
export async function hashPassword(password){const p=text(password,128);if(p.length<8)fail(400,'Құпиясөз кемінде 8 таңба');const salt=randomBytes(16).toString('hex');return `${salt}:${(await scrypt(p,salt,64)).toString('hex')}`}
export async function verifyPassword(p,hash){if(typeof p!=='string'||p.length>128)return false;const [salt,hex]=hash.split(':');const expected=Buffer.from(hex,'hex');const actual=await scrypt(p.trim(),salt,64);return expected.length===actual.length&&timingSafeEqual(expected,actual)}
export const safeUser=u=>({id:u.id,email:u.email,name:u.name,role:u.role});
export async function currentUser(req){const token=req.cookies.get('st_session')?.value;if(!token||!/^[a-f0-9]{64}$/.test(token))return null;const s=await database().session.findUnique({where:{token_hash:digest(token)},include:{user:true}});return s&&s.expires_at>new Date()?safeUser(s.user):null}
export async function requireRole(req,...roles){const user=await currentUser(req);if(!user)fail(401,'Алдымен жүйеге кіріңіз');if(roles.length&&!roles.includes(user.role))fail(403,'Бұл әрекетке рұқсат жоқ');return user}
const cookieOptions={httpOnly:true,sameSite:'lax',path:'/',secure:process.env.COOKIE_SECURE==='true'};
export async function login(body,response){const email=normalizeEmail(body.email);const u=await database().user.findUnique({where:{email}});if(!u||!await verifyPassword(body.password,u.password_hash))fail(401,'Email немесе құпиясөз қате');const token=randomBytes(32).toString('hex');await database().session.create({data:{token_hash:digest(token),user_id:u.id,expires_at:new Date(Date.now()+7*86400000)}});response.cookies.set('st_session',token,{...cookieOptions,maxAge:7*86400});return safeUser(u)}
export async function register(body){const email=normalizeEmail(body.email),name=text(body.name,120),password_hash=await hashPassword(body.password);return safeUser(await database().user.create({data:{email,name,password_hash,role:'BUYER'}}))}
export async function logout(req,response){const t=req.cookies.get('st_session')?.value;if(t)await database().session.deleteMany({where:{token_hash:digest(t)}});response.cookies.set('st_session','',{...cookieOptions,maxAge:0})}
