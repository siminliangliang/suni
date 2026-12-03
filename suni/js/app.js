const $=s=>document.querySelector(s), money=n=>new Intl.NumberFormat('es-CR',{style:'currency',currency:'CRC',maximumFractionDigits:0}).format(n), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), wa=p=>`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(p?`¡Hola! Me gustaría consultar por la disponibilidad de ${p.name}, con precio de ${money(p.price)}. Muchas gracias.`:'¡Hola! Me gustaría consultar sobre los productos de SUNI.')}`, route=(cat='',sub='')=>`#catalogo?cat=${encodeURIComponent(cat)}&sub=${encodeURIComponent(sub)}`;
const card=(p,tag)=>`<article class="product"><div class="photo"><button class="photo-open" type="button" data-product="${p.id}" aria-label="Vista rápida de ${esc(p.name)}"><img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}"></button>${p.tags.length?`<span class="tag">${esc(typeof tag==='string'?tag:p.tags.includes('oferta')?'oferta':p.tags[0])}</span>`:''}<button class="quick" data-product="${p.id}">Vista rápida</button></div><h3>${esc(p.name)}</h3><div class="price ${p.oldPrice?'sale':''}">${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}${money(p.price)}</div><button class="add-cart"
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
$('#address').textContent=STORE.address;$('#hours').textContent=STORE.hours;$('#year').textContent=new Date().getFullYear();$('#footer-wa').href=$('#floating').href=wa();
let params=new URLSearchParams();const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function render(){const c=CATEGORIES.find(c=>c.id===params.get('cat')),sub=params.get('sub')||'',q=params.get('q')||'',tag=params.get('tag')||'';let list=PRODUCTS.filter(p=>(!c||p.category===c.id)&&(!sub||p.subcategory===sub)&&(!tag||p.tags.includes(tag))&&(!q||normalize(p.name+' '+p.subcategory).includes(normalize(q))));const sort=$('#sort').value;if(sort!=='default')list.sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);$('#catalog-title').textContent=q?`Resultados para “${q}”`:c?c.name:({novedad:'Novedades',regalo:'Ideas para regalo',oferta:'Ofertas'}[tag]||'Todos los productos');$('#catalog-banner').style.background=c?.color||'#F3DCE4';$('#subfilters').replaceChildren();for(const s of ['Todos',...(c?.subs||[])]){const b=document.createElement('button');b.textContent=s;b.classList.toggle('active',s===(sub||'Todos'));b.setAttribute('aria-pressed',String(s===(sub||'Todos')));b.onclick=()=>{if(s==='Todos')params.delete('sub');else params.set('sub',s);location.hash='catalogo?'+params.toString()};$('#subfilters').append(b)}$('#count').textContent=`${list.length} productos`;$('#results').innerHTML=list.length?list.map(p=>card(p)).join(''):'<p>No encontramos productos. Prueba otra búsqueda.</p>';$('#results').classList.remove('enter');void $('#results').offsetWidth;$('#results').classList.add('enter')}
function navigate(){openNav();const hash=location.hash;
const isCatalog=hash.startsWith('#catalogo');const isProduct=hash.startsWith('#producto');document.title='suni | De todo, en un solo lugar';$('#product-view').hidden=!isProduct;$('#home').hidden=isCatalog||isProduct;$('#catalog').hidden=!isCatalog;$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');if(isCatalog){params=new URLSearchParams(hash.split('?')[1]||'');$('#query').value=params.get('q')||'';render();window.scrollTo(0,0)}else if(isProduct){renderProduct(Number(new URLSearchParams(hash.split('?')[1]||'').get('id')));window.scrollTo(0,0)}else if(hash==='#visitanos'){requestAnimationFrame(()=>$('#visitanos').scrollIntoView())}else{window.scrollTo(0,0)}}
$('#search').onsubmit=e=>{e.preventDefault();location.hash='catalogo?q='+encodeURIComponent($('#query').value.trim())};$('#sort').onchange=render;$('#menu').onclick=()=>{$('#menu').setAttribute('aria-expanded',String($('#nav').classList.toggle('open')))};window.addEventListener('hashchange',navigate);
const actions=p=>`<div class="actions"><button class="add-cart" type="button" data-cart-add="${p.id}">+ Agregar al carrito</button><a class="btn" href="${wa(p)}" target="_blank" rel="noopener">Consultar por WhatsApp ↗</a></div>`;
function renderProduct(id){const p=PRODUCTS.find(p=>p.id===id),view=$('#product-view');if(!p){view.innerHTML='<p>No encontramos ese producto.</p><a class="btn" href="#catalogo">Ver catálogo</a>';return}const c=CATEGORIES.find(c=>c.id===p.category),rel=PRODUCTS.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4),info=Object.entries({'Categoría':c.name,'Tipo':p.subcategory,'Material':'Por confirmar','Medidas':'Por confirmar','Colores disponibles':'Por confirmar',...p.details});document.title=`${p.name} | suni`;view.innerHTML=`<a href="#inicio">Inicio</a> / <a href="${route(c.id)}">${esc(c.name)}</a> / ${esc(p.name)}<div class="full-grid"><div class="full-photo" style="background:${c.color}"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div><div><small>${esc(p.subcategory)}</small><h1>${esc(p.name)}</h1><p class="price ${p.oldPrice?'sale':''}">${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}${money(p.price)}</p><p>${esc(p.description)}</p>${actions(p)}<h3>Detalles</h3><dl>${info.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>${rel.length?`<h2>También te puede gustar</h2><div class="products">${rel.map(x=>card(x)).join('')}</div>`:''}`}
const dialog=$('#detail');navigate();document.addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(!b)return;const p=PRODUCTS.find(p=>p.id===Number(b.dataset.product));$('#detail-content').innerHTML=`<div class="detail-grid"><img src="${esc(p.image)}" alt="${esc(p.name)}"><div><small>${esc(p.subcategory)}</small><h2 id="detail-title">${esc(p.name)}</h2><p class="price">${money(p.price)}</p><p>${esc(p.description)}</p>${actions(p)}<a class="more" href="#producto?id=${p.id}" target="_blank" rel="noopener">Ver todos los detalles (otra pestaña) ↗</a></div></div>`;dialog.setAttribute('aria-labelledby','detail-title');dialog.showModal()});$('.close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');observer.observe(el)})}
