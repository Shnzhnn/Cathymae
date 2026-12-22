const currency = new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:2,minimumFractionDigits:0});
export const money = n => currency.format(n||0);
export const dateLabel = value => new Date(value).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
export function totals(items, fee, promo) {
  const subtotal=items.reduce((sum,p)=>sum+p.price*p.quantity,0);
  const discount=promo==='FOODIE10'?Math.round(subtotal*10)/100:0;
  const delivery=subtotal ? Number(fee) : 0;
  return {subtotal,fee:delivery,discount,total:Math.round((subtotal+delivery-discount)*100)/100};
}
export const formValues = event => Object.fromEntries(new FormData(event.currentTarget));
export const match = (query, ...values) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase());
export const initials = name => (name||'').split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase();
export const id = () => crypto.randomUUID();
export async function uploadImage(file) {
  if(!file?.type.startsWith('image/')) throw Error('Choose an image file.');
  const bitmap=await createImageBitmap(file);
  try {
    const scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',0.78);
  } finally { bitmap.close(); }
}
