export class AppError extends Error {constructor(status,message){super(message);this.status=status}}
export const fail=(status,message)=>{throw new AppError(status,message)};
export const roleNames={BUYER:'Сатып алушы',CONTENT:'Контент-менеджер',WAREHOUSE:'Қойма / тапсырыс менеджері'};
export const states={RESERVED:'15 минутқа резерв',PAID:'Төленді (демо)',SHIPPED:'Жолда',DELIVERED:'Жеткізілді',EXPIRED:'Резерв аяқталды',CANCELLED:'Бас тартылды',LEGACY:'Алдыңғы кезең'};
export function positiveInt(v,max=2147483647){if(typeof v!=='number'||!Number.isInteger(v)||v<1||v>max)fail(400,'Оң бүтін сан қажет');return v}
export function nonnegativeInt(v,max=2147483647){if(typeof v!=='number'||!Number.isInteger(v)||v<0||v>max)fail(400,'Теріс емес бүтін сан қажет');return v}
export function text(v,max=200,required=true){if(typeof v!=='string') {if(!required&&(v===undefined||v===null))return '';fail(400,'Мәтін қажет')}const s=v.trim();if((required&&!s)||s.length>max)fail(400,`Мәтін ұзындығын тексеріңіз (≤ ${max})`);return s}
export function normalizeEmail(v){const s=text(v,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))fail(400,'Email дұрыс емес');return s}
export function cartItems(items){if(!Array.isArray(items)||!items.length||items.length>30)fail(400,'Себетте 1–30 позиция болуы тиіс');const m=new Map();for(const i of items){const id=positiveInt(i?.product_id);const q=positiveInt(i?.quantity,20);const total=(m.get(id)||0)+q;positiveInt(total,20);m.set(id,total)}return [...m].map(([product_id,quantity])=>({product_id,quantity})).sort((a,b)=>a.product_id-b.product_id)}
export function serialsFor(items, serials){if(!serials||typeof serials!=='object'||Array.isArray(serials))fail(400,'Сериялық нөмірлер қажет');const seen=new Set();const rows=[];for(const item of items){const arr=serials[String(item.id)];if(!Array.isArray(arr)||arr.length!==item.quantity)fail(400,`${item.product_name}: ${item.quantity} сериялық нөмір қажет`);for(const raw of arr){const sn=text(raw,80).toUpperCase();if(!/^[A-Z0-9][A-Z0-9._-]{2,79}$/.test(sn)||seen.has(sn))fail(400,'Сериялық нөмір қайталанды немесе пішімі жарамсыз');seen.add(sn);rows.push({order_item_id:item.id,serial_number:sn,months:item.warranty_months})}}return rows}
export function addMonths(date,months){const d=new Date(date), day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);const last=new Date(d);last.setUTCMonth(last.getUTCMonth()+1,0);d.setUTCDate(Math.min(day,last.getUTCDate()));return d}
export const reserveSeconds=()=>{const s=Number(process.env.RESERVATION_SECONDS||900);return Number.isInteger(s)&&s>=10&&s<=900?s:900};
export const reserveKey=id=>`sarvartech:stage2:reservation:${id}`;

export const paidHoldKey=id=>`sarvartech:stage2:paid-hold:${id}`;
