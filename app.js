const API = "/api";
const sampleProducts = [
  {id:"gift-mug",name:"كوب مخصص بالاسم",category:"personalized",category_label:"هدايا مخصصة",price:89,currency:"MAD",description:"كوب بتصميم أنيق مع الاسم أو العبارة التي تختارها.",active:true},
  {id:"couple-box",name:"بوكس لحظاتنا",category:"sets",category_label:"بوكسات الهدايا",price:249,currency:"MAD",description:"علبة هدية مختارة بعناية للمناسبات الخاصة.",active:true},
  {id:"couple-shirt",name:"تيشيرت ثنائي مخصص",category:"personalized",category_label:"هدايا مخصصة",price:179,currency:"MAD",description:"تصميم خاص بكما مع إمكانية إضافة الأسماء.",active:true},
  {id:"keepsake",name:"إكسسوار تذكاري",category:"accessories",category_label:"إكسسوارات",price:129,currency:"MAD",description:"قطعة بسيطة تحمل ذكرى مميزة.",active:true},
  {id:"memory-box",name:"صندوق الذكريات",category:"sets",category_label:"بوكسات الهدايا",price:299,currency:"MAD",description:"هدية أنيقة لتجميع أجمل التفاصيل.",active:true},
  {id:"custom-frame",name:"إطار بصورة وعبارة",category:"personalized",category_label:"هدايا مخصصة",price:119,currency:"MAD",description:"أضف صورتك والعبارة التي تريد الاحتفاظ بها.",active:true}
];
let products = [];
const money = (n,c="MAD") => `${Number(n).toLocaleString("ar-MA")} ${c==="MAD"?"د.م":c}`;
const grid = document.querySelector("#product-grid");

function productCard(p){
  const el=document.createElement("article"); el.className="product-card"; el.dataset.category=p.category||"all";
  const visual=document.createElement("div"); visual.className="product-image";
  if(p.image_url){const img=document.createElement("img");img.src=p.image_url;img.alt=p.name;img.loading="lazy";visual.append(img)}
  else {const icon=document.createElement("span");icon.className="placeholder-icon";icon.textContent="♡";visual.append(icon)}
  const info=document.createElement("div");info.className="product-info";
  const cat=document.createElement("small");cat.className="product-category";cat.textContent=p.category_label||"من مجموعة ZAMELUNE";
  const title=document.createElement("h3");title.textContent=p.name;
  const desc=document.createElement("p");desc.className="product-category";desc.textContent=p.description||"هدية مختارة بعناية.";
  const bottom=document.createElement("div");bottom.className="product-bottom";
  const price=document.createElement("span");price.className="price";price.textContent=money(p.price,p.currency);
  const btn=document.createElement("button");btn.type="button";btn.textContent="اطلب الآن";btn.addEventListener("click",()=>openOrder(p));
  bottom.append(price,btn);info.append(cat,title,desc,bottom);el.append(visual,info);return el;
}
function renderProducts(filter="all"){
  grid.replaceChildren();
  const visible=products.filter(p=>p.active!==false&&(filter==="all"||p.category===filter));
  if(!visible.length){const empty=document.createElement("div");empty.className="empty-state";empty.textContent="لا توجد منتجات في هذا التصنيف حالياً.";grid.append(empty);return}
  visible.forEach(p=>grid.append(productCard(p)));
}
async function loadProducts(){
  try{
    const response=await fetch(`${API}/products`,{headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error("API unavailable");
    const data=await response.json();
    if(!Array.isArray(data.products))throw new Error("Invalid products");
    products=data.products;
  }catch(_){products=sampleProducts}
  renderProducts();
}
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));renderProducts(btn.dataset.filter);
}));
const dialog=document.querySelector("#order-dialog"), form=document.querySelector("#order-form");
function openOrder(p){
  form.reset();document.querySelector("#order-product-id").value=p.id;
  document.querySelector("#selected-product").textContent=`${p.name} — ${money(p.price,p.currency)}`;
  document.querySelector("#form-status").textContent="";dialog.showModal();
}
document.querySelector("#close-dialog").addEventListener("click",()=>dialog.close());
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const fd=new FormData(form);
  if(fd.get("website"))return;
  const payload=Object.fromEntries(fd.entries());
  payload.quantity=Number(payload.quantity);
  const button=form.querySelector(".submit-order"),status=document.querySelector("#form-status");
  button.disabled=true;button.textContent="جارٍ إرسال الطلب…";status.textContent="";
  try{
    const response=await fetch(`${API}/orders`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data=await response.json();
    if(!response.ok||!data.ok)throw new Error(data.message||"تعذر إرسال الطلب");
    status.textContent="توصلنا بطلبك بنجاح. سنتواصل معك لتأكيد التفاصيل.";
    form.reset();
  }catch(err){status.textContent=err.message==="Failed to fetch"?"خدمة الطلبات لم تُربط بعد. جرّب لاحقاً.":err.message}
  finally{button.disabled=false;button.textContent="إرسال طلب الشراء"}
});
document.querySelector("#year").textContent=new Date().getFullYear();
loadProducts();