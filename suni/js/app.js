const $=s=>document.querySelector(s), money=n=>new Intl.NumberFormat('es-CR',{style:'currency',currency:'CRC',maximumFractionDigits:0}).format(n), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), wa=p=>`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(p?`¡Hola! Me gustaría consultar por la disponibilidad de ${p.name}, con precio de ${money(p.price)}. Muchas gracias.`:'¡Hola! Me gustaría consultar sobre los productos de SUNI.')}`, route=(cat='',sub='')=>`#catalogo?cat=${encodeURIComponent(cat)}&sub=${encodeURIComponent(sub)}`;
// Fotografías por código de barras; conserva las galerías anteriores.
const PHOTO_COUNT=(typeof FOTOS==='object'&&FOTOS)||{},PLACEHOLDER='images/producto-pendiente.svg';
const photoCode=p=>String(p.barcode??'').trim()||String(p.id);
const photoFallbacks=new Map();
PRODUCTS.forEach(p=>{
    const code=photoCode(p),legacy=String(p.inventoryCode??'').trim()||String(p.barcode??'').trim();
    const n=Math.max(1,parseInt(PHOTO_COUNT[code]??PHOTO_COUNT[legacy],10)||1);
    p.photos=Array.from({length:n},(_,i)=>{
        // Orden de intento: .jpeg → .jpg → foto anterior (si hay) → imagen pendiente
        const base='images/products/'+code+(i?'-'+(i+1):''),src=base+'.jpeg',old=legacy?'images/productos/'+legacy+'-'+(i+1)+'.jpg':'';
        photoFallbacks.set(src,base+'.jpg');
        photoFallbacks.set(base+'.jpg',old||PLACEHOLDER);
        if(old)photoFallbacks.set(old,PLACEHOLDER);
        return src;
    });
    p.image=p.photos[0];
});
const gallery=(p,frame,bg='')=>{const ph=p.photos;return `<div class="gallery"><div class="gallery-frame ${frame}"${bg?` style="background:${esc(bg)}"`:''}><img class="gallery-main" src="${esc(ph[0])}" alt="${esc(p.name)}"></div>${ph.length>1?`<div class="thumbs" role="group" aria-label="Fotos de ${esc(p.name)}">${ph.map((src,i)=>`<button type="button" class="thumb${i?'':' active'}" data-thumb="${esc(src)}" aria-label="Ver foto ${i+1} de ${ph.length}" aria-pressed="${!i}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}</div>`};
document.addEventListener('click',e=>{const t=e.target.closest('[data-thumb]');if(!t)return;const g=t.closest('.gallery'),main=g.querySelector('.gallery-main');g.querySelectorAll('.thumb').forEach(b=>{const on=b===t;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});const img=t.querySelector('img'),next=img.complete&&img.naturalWidth?img.getAttribute('src'):t.dataset.thumb;if(main.getAttribute('src')===next)return;main.classList.remove('swap');void main.offsetWidth;main.src=next;main.classList.add('swap')});
// Respaldo para catálogo, galería y carrito, sin bucles de error.
document.addEventListener('error',e=>{
    const i=e.target;if(i.tagName!=='IMG')return;
    const src=i.getAttribute('src')||'';
    // Cada ruta tiene un solo siguiente paso y la imagen pendiente es el final: no hay bucles
    if(photoFallbacks.has(src)){
        i.src=photoFallbacks.get(src);return;
    }
    if(src.startsWith('images/products/')){
        if(src!==PLACEHOLDER)i.src=PLACEHOLDER;return;
    }
    if(!src.startsWith('images/productos/'))return;
    const thumb=i.closest('.thumb');if(thumb){thumb.hidden=true;return;}
    i.src=PLACEHOLDER;
},true);
// Favoritos: se guardan en este navegador (localStorage), sin cuenta y sin pasar por el carrito
const FAV_KEY='suni-favoritos',HEART='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.5 8.3 3.4 4.5 7 4.5c2.1 0 3.7 1.2 5 3 1.3-1.8 2.9-3 5-3 3.6 0 5.5 3.8 4.3 6.9-1.8 4.5-9.3 9.1-9.3 9.1Z" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const readFavs=()=>{try{const v=JSON.parse(localStorage.getItem(FAV_KEY)||'[]');return new Set((Array.isArray(v)?v:[]).map(Number).filter(id=>PRODUCTS.some(p=>p.id===id)))}catch{return new Set()}};
let favs=readFavs();
const saveFavs=()=>{try{localStorage.setItem(FAV_KEY,JSON.stringify([...favs]))}catch{}};
const favLabel=(p,on)=>`${on?'Quitar de':'Guardar en'} favoritos: ${p.name}`;
const favBtn=p=>{const on=favs.has(p.id);return `<button type="button" class="fav${on?' on':''}" data-fav="${p.id}" aria-pressed="${on}" aria-label="${esc(favLabel(p,on))}" title="${on?'Quitar de favoritos':'Guardar en favoritos'}">${HEART}</button>`};
const favAction=p=>{const on=favs.has(p.id);return `<button type="button" class="fav-action${on?' on':''}" data-fav="${p.id}" aria-pressed="${on}">${HEART}<span>${on?'En tus favoritos':'Guardar en favoritos'}</span></button>`};
function syncFavs(bump){
    const n=favs.size,count=$('#fav-count');count.textContent=n;count.hidden=!n;
    if(bump){count.classList.remove('bump');void count.offsetWidth;count.classList.add('bump')}
    document.querySelectorAll('[data-fav]').forEach(b=>{const id=Number(b.dataset.fav),on=favs.has(id),p=PRODUCTS.find(p=>p.id===id);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));if(b.classList.contains('fav-action'))b.querySelector('span').textContent=on?'En tus favoritos':'Guardar en favoritos';else{b.setAttribute('aria-label',favLabel(p,on));b.title=on?'Quitar de favoritos':'Guardar en favoritos'}});
    if(!$('#catalog').hidden&&params.get('fav')==='1')render();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const id=Number(b.dataset.fav);if(favs.has(id))favs.delete(id);else favs.add(id);saveFavs();b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');syncFavs(true)});
// Si se cambia en otra pestaña (por ejemplo, la página de producto), se actualiza aquí también
window.addEventListener('storage',e=>{if(e.key===FAV_KEY||e.key===null){favs=readFavs();syncFavs(false)}});
const barcodeLine=p=>{const b=String(p.barcode??"").trim();return b?`<p class="barcode">Código: ${esc(b)}</p>`:""};
const card=(p,tag)=>`<article class="product"><div class="photo">${favBtn(p)}<button class="photo-open" type="button" data-product="${p.id}" aria-label="Vista rápida de ${esc(p.name)}"><img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}"></button>${p.tags.length?`<span class="tag">${esc(typeof tag==='string'?tag:p.tags.includes('oferta')?'oferta':p.tags[0])}</span>`:''}<button class="quick" data-product="${p.id}">Vista rápida</button></div><h3>${esc(p.name)}</h3>${barcodeLine(p)}<div class="price ${p.oldPrice?'sale':''}">${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}${money(p.price)}</div><button class="add-cart"
        type="button"
        data-cart-add="${p.id}">
    + Agregar al carrito
</button>

<a class="wa"
   href="${wa(p)}"
   target="_blank"
   rel="noopener">
    Consultar por WhatsApp ↗️
</a></article>`;
$('#nav').innerHTML = CATEGORIES.map(c => `
    <div class="navitem">
        <a href="${route(c.id)}">${c.name}</a>

        <button class="nav-toggle"
                aria-label="Subcategorías de ${c.name}"
                aria-expanded="false"
                type="button">
            ⌄
        </button>

        <div class="dropdown">
            ${c.subs.map(s => `
                <a href="${route(c.id, s)}">${s}</a>
            `).join('')}
        </div>
    </div>
`).join('');
const navItems = [...document.querySelectorAll('.navitem')];

function openNav(item = null) {
    navItems.forEach(n => {
        const active = n === item;

        n.classList.toggle('is-open', active);

        n.querySelector('.nav-toggle')
            .setAttribute('aria-expanded', String(active));
    });
}

navItems.forEach(item => {

    item.addEventListener('pointerenter', e => {
        if (
            e.pointerType === 'mouse' &&
            matchMedia('(min-width:801px)').matches
        ) {
            openNav(item);
        }
    });

    item.addEventListener('pointerleave', e => {
        if (
            e.pointerType === 'mouse' &&
            matchMedia('(min-width:801px)').matches &&
            item.classList.contains('is-open')
        ) {
            openNav();
        }
    });

    item.querySelector('.nav-toggle')
        .addEventListener('click', () => {
            openNav(
                item.classList.contains('is-open')
                    ? null
                    : item
            );
        });

    item.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => openNav());
    });
});

document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.navitem')) {
        openNav();
    }
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const active = document.querySelector('.navitem.is-open');

        openNav();

        if (active) {
            active.querySelector('.nav-toggle').focus();
        }
    }
});

document.addEventListener('focusin', e => {
    const active = document.querySelector('.navitem.is-open');

    if (active && !active.contains(e.target)) {
        openNav();
    }
});
$('#categories').innerHTML=CATEGORIES.map(c=>`<a class="category" style="--cat:${c.color}" href="${route(c.id)}"><img src="images/${c.image}.svg" alt=""><strong>${c.name} <span>↗</span></strong></a>`).join('');
const shown=new Set();
for(const [id,tag] of [['new','novedad'],['gifts','regalo'],['offers','oferta']]){const list=PRODUCTS.filter(p=>p.tags.includes(tag)&&!shown.has(p.id)).slice(0,4);list.forEach(p=>shown.add(p.id));$('#'+id).innerHTML=list.map(p=>card(p,tag)).join('')}
$('#address').textContent=STORE.address;$('#hours').textContent=STORE.hours;if(STORE.maps){$('#maps-link').href=STORE.maps;$('#maps-link').hidden=false}$('#year').textContent=new Date().getFullYear();$('#footer-wa').href=$('#floating').href=$('#faq-wa').href=wa();
// Preguntas frecuentes del pie (textos en js/faq.js)
$('#faq-list').innerHTML=(typeof FAQ!=='undefined'&&Array.isArray(FAQ)?FAQ:[]).filter(f=>f&&f.pregunta&&f.respuesta).map(f=>`<details><summary>${esc(f.pregunta)}</summary><div class="faq-answer">${String(f.respuesta).replace(/\{direccion\}/g,STORE.address).replace(/\{horario\}/g,STORE.hours).split('\n').filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join('')}</div></details>`).join('');
// Despliegue suave: anima la altura al abrir y al cerrar (funciona igual con mouse, toque y teclado)
$('#faq-list').addEventListener('click',e=>{
    const s=e.target.closest('summary');
    if(!s||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    e.preventDefault();
    const d=s.parentElement,start=d.getBoundingClientRect().height,closing=d.open&&!d.classList.contains('closing');
    if(d._anim)d._anim.cancel();
    d.style.overflow='hidden';
    let end;
    if(closing){
        const cs=getComputedStyle(d);
        end=s.offsetHeight+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth);
        d.classList.add('closing');
    }else{
        d.classList.remove('closing');
        d.open=true;
        d.style.height='';
        end=d.getBoundingClientRect().height;
    }
    const anim=d._anim=d.animate({height:[start+'px',end+'px']},{duration:Math.min(480,Math.max(260,Math.abs(end-start)*1.8)),easing:'cubic-bezier(.4,0,.2,1)'});
    anim.onfinish=()=>{if(closing)d.open=false;d.classList.remove('closing');d.style.overflow='';d._anim=null};
    anim.oncancel=()=>{d.style.overflow=''};
});
let params=new URLSearchParams();/* [transiciones] */let currentView='';const replay=(el,cls)=>{el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)};const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Paginaci\u00f3n del cat\u00e1logo: ?pag=N (p\u00e1gina) y ?orden=asc|desc (orden) en la URL
const PER_PAGE=24,SORTS=['default','asc','desc'];let catalogScroll='';
const pageList=(cur,last)=>last<=7?Array.from({length:last},(_,i)=>i+1):cur<=3?[1,2,3,4,'\u2026',last]:cur>=last-2?[1,'\u2026',last-3,last-2,last-1,last]:[1,'\u2026',cur-1,cur,cur+1,'\u2026',last];
const pageHref=n=>{const q=new URLSearchParams(params),s=$('#sort').value;if(s!=='default')q.set('orden',s);else q.delete('orden');if(n>1)q.set('pag',n);else q.delete('pag');return '#catalogo?'+q.toString()};
function renderPagination(cur,last){const nav=$('#pagination');nav.hidden=last<=1;if(last<=1){nav.replaceChildren();return}const arrow=(n,label,sym)=>n<1||n>last?`<span class="page-arrow" aria-disabled="true">${sym}</span>`:`<a class="page-arrow" href="${esc(pageHref(n))}" aria-label="${label}">${sym}</a>`;nav.innerHTML=arrow(cur-1,'P\u00e1gina anterior','\u2039')+pageList(cur,last).map(n=>n==='\u2026'?'<span class="page-gap" aria-hidden="true">\u2026</span>':n===cur?`<span class="page-num active" aria-current="page">${n}</span>`:`<a class="page-num" href="${esc(pageHref(n))}" aria-label="P\u00e1gina ${n}">${n}</a>`).join('')+arrow(cur+1,'P\u00e1gina siguiente','\u203a')+`<form class="page-jump" novalidate><label for="page-input">Ir a la p\u00e1gina</label><input id="page-input" type="number" inputmode="numeric" min="1" max="${last}" step="1" placeholder="${cur}" aria-describedby="page-total"><small id="page-total">de ${last}</small><button type="submit">Ir</button></form>`}
$('#pagination').addEventListener('click',e=>{if(e.target.closest('a'))catalogScroll='catalog'});
$('#pagination').addEventListener('submit',e=>{e.preventDefault();const input=e.target.querySelector('input'),last=Number(input.max),n=Number(input.value);if(!Number.isInteger(n)||n<1||n>last){input.classList.remove('shake');void input.offsetWidth;input.classList.add('shake');input.setAttribute('aria-invalid','true');input.title=`Escribe un n\u00famero del 1 al ${last}`;input.select();input.focus();return}input.removeAttribute('aria-invalid');catalogScroll='catalog';const next=pageHref(n);if(location.hash===next){catalogScroll='';$('.catalog-layout').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}else location.hash=next});
$('#pagination').addEventListener('input',e=>{if(e.target.matches('input'))e.target.removeAttribute('aria-invalid')});
// Filtro por precio: ?min=N&max=N en la URL (colones, ambos incluidos)
const PRICE_RANGES=[['Todos',null,null],[`Menos de ${money(1000)}`,null,999],[`${money(1000)} a ${money(3000)}`,1000,3000],[`Más de ${money(3000)} a ${money(10000)}`,3001,10000],[`Más de ${money(10000)}`,10001,null]];
const priceNum=v=>{if(v==null||String(v).trim()==='')return null;const n=Number(v);return Number.isInteger(n)&&n>=0?n:NaN};
function priceRange(){const rawMin=params.get('min')??'',rawMax=params.get('max')??'',min=priceNum(rawMin),max=priceNum(rawMax),bad=Number.isNaN(min)||Number.isNaN(max),inverted=!bad&&min!=null&&max!=null&&min>max,ok=!bad&&!inverted;return{min:ok?min:null,max:ok?max:null,rawMin,rawMax,error:bad?'El precio del enlace no es válido. Escribe montos enteros, sin decimales.':inverted?`El mínimo (${money(min)}) es mayor que el máximo (${money(max)}). Revisa el rango.`:''}}
const priceLabel=(min,max)=>{const o=PRICE_RANGES.find(r=>r[1]===min&&r[2]===max);return o?o[0]:min!=null&&max!=null?`${money(min)} a ${money(max)}`:min!=null?`Desde ${money(min)}`:`Hasta ${money(max)}`};
function goPrice(min,max){if(min==null)params.delete('min');else params.set('min',min);if(max==null)params.delete('max');else params.set('max',max);params.delete('pag');const next='#catalogo?'+params.toString();if(location.hash===next)render();else{catalogScroll='catalog';location.hash=next}}
function renderPrice(pr,scoped){const box=$('#price-options'),active=pr.min!=null||pr.max!=null;box.replaceChildren();for(const [label,min,max] of PRICE_RANGES){const n=scoped.filter(p=>(min==null||p.price>=min)&&(max==null||p.price<=max)).length,on=!pr.error&&min===pr.min&&max===pr.max,b=document.createElement('button');b.type='button';b.className='side-option'+(on?' active':'')+(n?'':' empty');b.setAttribute('aria-pressed',String(on));const t=document.createElement('span');t.className='side-name';t.textContent=label;const k=document.createElement('span');k.className='side-count';k.textContent=n;b.append(t,k);b.onclick=()=>goPrice(min,max);box.append(b)}
const minI=$('#price-min'),maxI=$('#price-max'),err=$('#price-error');minI.value=pr.rawMin;maxI.value=pr.rawMax;err.textContent=pr.error;err.hidden=!pr.error;[minI,maxI].forEach(i=>pr.error?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid'));
$('#price-clear').hidden=!active&&!pr.error;$('#price-summary').textContent=pr.error?'Revisar':active?priceLabel(pr.min,pr.max):'Todos';$('.price-filter').classList.toggle('has-filter',active||!!pr.error);if(pr.error)$('.price-filter').classList.add('open'),$('.price-toggle').setAttribute('aria-expanded','true')}
$('#price-form').addEventListener('submit',e=>{e.preventDefault();const minI=$('#price-min'),maxI=$('#price-max'),err=$('#price-error'),min=priceNum(minI.value),max=priceNum(maxI.value);let msg='',bad=[];
if(minI.validity.badInput||Number.isNaN(min)){msg='Escribe el mínimo como un monto entero, sin decimales ni signos.';bad=[minI]}else if(maxI.validity.badInput||Number.isNaN(max)){msg='Escribe el máximo como un monto entero, sin decimales ni signos.';bad=[maxI]}else if(min!=null&&max!=null&&min>max){msg=`El mínimo (${money(min)}) no puede ser mayor que el máximo (${money(max)}).`;bad=[minI,maxI]}
[minI,maxI].forEach(i=>bad.includes(i)?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid'));err.textContent=msg;err.hidden=!msg;if(msg){bad[0].focus();bad[0].select();return}goPrice(min,max)});
$('#price-form').addEventListener('input',e=>{if(e.target.matches('input')){e.target.removeAttribute('aria-invalid');$('#price-error').hidden=true}});
$('#price-clear').onclick=()=>goPrice(null,null);
$('#results').addEventListener('click',e=>{if(e.target.closest('[data-price-clear]'))goPrice(null,null)});
$('.price-toggle').onclick=()=>{const box=$('.price-filter'),open=!box.classList.contains('open');box.classList.toggle('open',open);$('.price-toggle').setAttribute('aria-expanded',String(open))};
// Menú lateral (computadora) / fila deslizable (celular): subcategorías con su cantidad.
// Sin categoría elegida muestra las categorías. Las cantidades respetan la búsqueda y la etiqueta actuales.
function renderSide(c,sub,base,inCat){const side=$('#subfilters');side.replaceChildren();$('#side-title').textContent=c?c.name:'Categorías';const opts=c?[['Todos',inCat.length,!sub,()=>params.delete('sub')],...c.subs.map(s=>[s,inCat.filter(p=>p.subcategory===s).length,s===sub,()=>params.set('sub',s)])]:[['Todas',base.length,true,()=>{}],...CATEGORIES.map(x=>[x.name,base.filter(p=>p.category===x.id).length,false,()=>{params.set('cat',x.id);params.delete('sub')}])];for(const [name,n,active,apply] of opts){const b=document.createElement('button');b.type='button';b.className='side-option'+(active?' active':'')+(n?'':' empty');b.setAttribute('aria-pressed',String(active));const label=document.createElement('span');label.className='side-name';label.textContent=name;const count=document.createElement('span');count.className='side-count';count.textContent=n;b.append(label,count);b.onclick=()=>{apply();params.delete('pag');location.hash='catalogo?'+params.toString()};side.append(b)}const act=side.querySelector('.active');if(act&&side.scrollWidth>side.clientWidth)side.scrollLeft=act.offsetLeft-(side.clientWidth-act.offsetWidth)/2}
function render(){const oldTitle=$('#catalog-title').textContent;const c=CATEGORIES.find(c=>c.id===params.get('cat')),sub=params.get('sub')||'',q=params.get('q')||'',tag=params.get('tag')||'',fav=params.get('fav')==='1';const pr=priceRange(),pre=PRODUCTS.filter(p=>(!fav||favs.has(p.id))&&(!tag||p.tags.includes(tag))&&(!q||normalize(p.name+' '+p.subcategory+' '+(p.barcode||'')+' '+(p.inventoryCode||'')).includes(normalize(q)))),base=pre.filter(p=>(pr.min==null||p.price>=pr.min)&&(pr.max==null||p.price<=pr.max)),inCat=c?base.filter(p=>p.category===c.id):base;let list=inCat.filter(p=>!sub||p.subcategory===sub);const sort=$('#sort').value;if(sort!=='default')list.sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);else if(fav){const order=[...favs].reverse();list.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))}$('#catalog-title').textContent=fav?'Mis favoritos':q?`Resultados para “${q}”`:c?c.name:({novedad:'Novedades',regalo:'Ideas para regalo',oferta:'Ofertas'}[tag]||'Todos los productos');$('#catalog-banner').style.background=c?.color||'#F3DCE4';renderSide(c,sub,base,inCat);renderPrice(pr,pre.filter(p=>(!c||p.category===c.id)&&(!sub||p.subcategory===sub)));const total=list.length,pages=Math.max(1,Math.ceil(total/PER_PAGE)),page=Math.min(pages,Math.max(1,parseInt(params.get('pag'),10)||1)),start=(page-1)*PER_PAGE,items=list.slice(start,start+PER_PAGE);$('#count').textContent=total?`Mostrando ${start+1}–${start+items.length} de ${total} ${total===1?'producto':'productos'}`:'0 productos';$('#results').innerHTML=total?items.map(p=>card(p)).join(''):(fav&&!favs.size?'<p class="fav-empty">Aún no tienes favoritos. Toca el ♡ de un producto para guardarlo aquí.</p>':pr.min!=null||pr.max!=null?`<div class="price-empty"><p><strong>No hay productos en el rango «${esc(priceLabel(pr.min,pr.max))}»</strong> con los filtros actuales.</p><p>Prueba otro rango de precio o quita el filtro.</p><button type="button" class="btn" data-price-clear>Limpiar filtro de precio</button></div>`:'<p>No encontramos productos. Prueba otra búsqueda.</p>');renderPagination(page,pages);/* [transiciones] */if(oldTitle!==$('#catalog-title').textContent)replay($('#catalog-title'),'soft-enter');replay($('#count'),'soft-enter');$('#results').classList.remove('enter');void $('#results').offsetWidth;$('#results').classList.add('enter')}
function navigate(){openNav();const hash=location.hash;
const isCatalog=hash.startsWith('#catalogo');const isProduct=hash.startsWith('#producto');/* [transiciones] vista anterior y actual */const prevView=currentView;currentView=isCatalog?'catalog':isProduct?'product':'home';document.title='suni | De todo, en un solo lugar';$('#product-view').hidden=!isProduct;$('#home').hidden=isCatalog||isProduct;$('#catalog').hidden=!isCatalog;$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');if(isCatalog){params=new URLSearchParams(hash.split('?')[1]||'');$('#query').value=params.get('q')||'';if(SORTS.includes(params.get('orden')))$('#sort').value=params.get('orden');render();if(catalogScroll==='catalog')$('.catalog-layout').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});else if(catalogScroll!=='none'){/* [transiciones] dentro del catálogo: solo sube, al instante, si el inicio de la lista quedó fuera de la vista; al llegar de otra vista empieza arriba sin desplazamiento animado */if(prevView==='catalog'){if($('.catalog-layout').getBoundingClientRect().top<130)$('.catalog-layout').scrollIntoView({behavior:'instant',block:'start'})}else window.scrollTo({top:0,behavior:'instant'})}catalogScroll=''}else if(isProduct){renderProduct(Number(new URLSearchParams(hash.split('?')[1]||'').get('id')));window.scrollTo(prevView==='product'?{top:0}:{top:0,behavior:'instant'})}else if(hash==='#visitanos'){requestAnimationFrame(()=>$('#visitanos').scrollIntoView())}else{window.scrollTo(prevView==='home'?{top:0}:{top:0,behavior:'instant'})}
/* [transiciones] al cambiar de vista, la nueva aparece con un fade; y se quita la protección del primer pintado */if(prevView!==currentView)replay(isCatalog?$('#catalog'):isProduct?$('#product-view'):$('#home'),'view-enter');document.documentElement.classList.remove('boot-producto','boot-catalogo')}
$('#search').onsubmit=e=>{e.preventDefault();location.hash='catalogo?q='+encodeURIComponent($('#query').value.trim())};$('#sort').onchange=()=>{const s=$('#sort').value;if(s==='default')params.delete('orden');else params.set('orden',s);params.delete('pag');const next='#catalogo?'+params.toString();if(location.hash===next)render();else{catalogScroll='none';location.hash=next}};$('#menu').onclick=()=>{$('#menu').setAttribute('aria-expanded',String($('#nav').classList.toggle('open')))};window.addEventListener('hashchange',navigate);
const actions=p=>`<div class="actions"><button class="add-cart" type="button" data-cart-add="${p.id}">+ Agregar al carrito</button><a class="btn" href="${wa(p)}" target="_blank" rel="noopener">Consultar por WhatsApp ↗</a>${favAction(p)}</div>`;
function renderProduct(id){const p=PRODUCTS.find(p=>p.id===id),view=$('#product-view');if(!p){view.innerHTML='<p>No encontramos ese producto.</p><a class="btn" href="#catalogo">Ver catálogo</a>';return}const c=CATEGORIES.find(c=>c.id===p.category),rel=PRODUCTS.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4),info=Object.entries({'Categoría':c.name,'Tipo':p.subcategory,'Material':'Por confirmar','Medidas':'Por confirmar','Colores disponibles':'Por confirmar',...p.details});document.title=`${p.name} | suni`;view.innerHTML=`<a href="#inicio">Inicio</a> / <a href="${route(c.id)}">${esc(c.name)}</a> / ${esc(p.name)}<div class="full-grid">${gallery(p,'full-photo',c.color)}<div><small>${esc(p.subcategory)}</small><h1>${esc(p.name)}</h1>${barcodeLine(p)}<p class="price ${p.oldPrice?'sale':''}">${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}${money(p.price)}</p><p>${esc(p.description)}</p>${actions(p)}<h3>Detalles</h3><dl>${info.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>${rel.length?`<h2>También te puede gustar</h2><div class="products">${rel.map(x=>card(x)).join('')}</div>`:''}`}
const dialog=$('#detail');syncFavs(false);navigate();document.addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(!b)return;const p=PRODUCTS.find(p=>p.id===Number(b.dataset.product));$('#detail-content').innerHTML=`<div class="detail-grid">${gallery(p,'detail-photo')}<div><small>${esc(p.subcategory)}</small><h2 id="detail-title">${esc(p.name)}</h2>${barcodeLine(p)}<p class="price">${money(p.price)}</p><p>${esc(p.description)}</p>${actions(p)}<a class="more" href="#producto?id=${p.id}" target="_blank" rel="noopener">Ver todos los detalles (otra pestaña) ↗</a></div></div>`;dialog.setAttribute('aria-labelledby','detail-title');dialog.showModal()});$('.close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
/* [transiciones] las secciones .reveal ya empiezan ocultas desde el CSS (.js .reveal); aquí solo se muestran al entrar en pantalla */
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('revealed'));
window.__suniReady=true;
