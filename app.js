const API_BASE = 'https://dummyjson.com';
let allProducts = [];
let categories = [];

const productsGrid = document.getElementById('productsGrid');
const statusRow = document.getElementById('statusRow');
const categorySelect = document.getElementById('categorySelect');
const priceRange = document.getElementById('priceRange');
const priceMaxLabel = document.getElementById('priceMax');
const recommendationsEl = document.getElementById('recommendations');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const refreshBtn = document.getElementById('refreshBtn');

const productModal = new bootstrap.Modal(document.getElementById('productModal'));
const modalTitle = document.getElementById('modalTitle');
const modalImage = document.getElementById('modalImage');
const modalDesc = document.getElementById('modalDesc');
const modalPrice = document.getElementById('modalPrice');
const modalStock = document.getElementById('modalStock');
const modalRating = document.getElementById('modalRating');

function setStatus(message,type='info'){statusRow.innerHTML=`<div class="alert alert-${type} py-2">${message}</div>`;}
function clearStatus(){statusRow.innerHTML='';}

function formatPrice(n){return Number(n).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});}
function escapeHtml(str){if(!str) return ''; return String(str).replace(/[&<>\"']/g,tag=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":"&#39;"})[tag]);}

async function loadProducts(){
  try{
    setStatus('Cargando productos...');
    const res=await fetch(`${API_BASE}/products?limit=100`);
    const json=await res.json();
    allProducts=json.products||[];
    clearStatus();
    renderProductsFiltered();
    renderRecommendations();
  }catch(err){console.error(err); setStatus('Error al cargar productos. Revisa la consola.','danger');}
}

function renderProducts(list){
  productsGrid.innerHTML='';
  if(!list.length){productsGrid.innerHTML='<p class="text-muted">No se encontraron productos.</p>'; return;}
  list.forEach(p=>{
    const col=document.createElement('div');
    col.className='col-sm-6 col-md-4 col-lg-3';
    col.innerHTML=`
      <div class="card product-card h-100 shadow-sm" data-id="${p.id}">
        <img src="${p.thumbnail||(p.images&&p.images[0])||''}" class="card-img-top p-3 bg-white" alt="${escapeHtml(p.title)}">
        <div class="card-body d-flex flex-column">
          <h6 class="card-title">${escapeHtml(p.title)}</h6>
          <p class="mb-1 small text-muted">${escapeHtml(p.brand||'')} • ${escapeHtml(p.category||'')}</p>
          <div class="mt-auto">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="price">$${formatPrice(p.price)}</div>
                ${p.discountPercentage?`<div class="strike small">$${formatPrice(Math.round(p.price/(1-p.discountPercentage/100)))}</div>`:''}
              </div>
              <div class="rating-badge"><i class="fa fa-star text-warning"></i> ${p.rating}</div>
            </div>
            <div class="d-grid mt-2">
              <button class="btn btn-outline-primary btn-sm view-btn" data-id="${p.id}">Ver</button>
            </div>
          </div>
        </div>
      </div>`;
    productsGrid.appendChild(col);
  });
  document.querySelectorAll('.view-btn').forEach(btn=>btn.addEventListener('click',e=>{
    const id=e.currentTarget.getAttribute('data-id'); openProductModal(id);
  }));
}

async function openProductModal(id){
  const prod=allProducts.find(p=>String(p.id)===String(id));
  if(!prod) return;
  modalTitle.textContent=prod.title;
  modalImage.src=prod.thumbnail||(prod.images&&prod.images[0])||'';
  modalDesc.textContent=prod.description;
  modalPrice.textContent='$'+formatPrice(prod.price);
  modalStock.textContent=prod.stock>0?'En stock: '+prod.stock:'Agotado';
  modalRating.textContent=prod.rating;
  productModal.show();
}

async function loadCategories(){
  try{
    const res=await fetch(`${API_BASE}/products/categories`);
    const data=await res.json();
    categories=data;
    categorySelect.innerHTML='<option value="all">Todas</option>'+categories.map(c=>`<option value="${c}">${capitalize(c)}</option>`).join('');
  }catch(err){console.error(err);}
}
function capitalize(s){return s.charAt(0).toUpperCase()+s.slice(1);}

function renderRecommendations(){
  recommendationsEl.innerHTML='';
  const top=[...allProducts].sort((a,b)=>b.rating-a.rating).slice(0,6);
  top.forEach(p=>{
    const el=document.createElement('span');
    el.className='badge bg-light text-dark recommendation-pill p-2 shadow-sm';
    el.textContent=p.title;
    el.setAttribute('title','Ver producto');
    el.addEventListener('click',()=>openProductModal(p.id));
    recommendationsEl.appendChild(el);
  });
}

function renderProductsFiltered(){
  const q=searchInput.value.trim().toLowerCase();
  const category=categorySelect.value;
  const maxPrice=Number(priceRange.value);
  priceMaxLabel.textContent=maxPrice;
  let list=allProducts.filter(p=>p.price<=maxPrice);
  if(category!=='all') list=list.filter(p=>p.category===category);
  if(q) list=list.filter(p=>(p.title+' '+p.description).toLowerCase().includes(q));
  renderProducts(list);
}

searchBtn.addEventListener('click',()=>renderProductsFiltered());
searchInput.addEventListener('keydown',e=>{if(e.key==='Enter') renderProductsFiltered();});
categorySelect.addEventListener('change',renderProductsFiltered);
priceRange.addEventListener('input',renderProductsFiltered);
refreshBtn.addEventListener('click',loadProducts);

(async function init(){await Promise.all([loadCategories(),loadProducts()]);})();