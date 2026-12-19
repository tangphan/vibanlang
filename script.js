const products = [
  {id:1,name:'Gia vị chấm Vị Bản (Chẩm chéo khô)',tag:'ĐẶC SẢN TÂY BẮC',price:25000,maxPrice:35000,description:'Gia vị chấm truyền thống Tây Bắc với hương thơm đậm đà của núi rừng.',image:'assets/product-cham-cheo-kho.png'},
  {id:2,name:'Gia vị ướp Vị Núi (Chẩm chéo ướt)',tag:'HƯƠNG VỊ NÚI RỪNG',price:30000,maxPrice:40000,description:'Chẩm chéo ướt cay thơm, sẵn sàng để thưởng thức cùng các món ăn yêu thích.',image:'assets/product-cham-cheo-uot.png'},
  {id:3,name:'Combo hai sản phẩm',tag:'TINH HOA BẢN ĐỊA',price:55000,maxPrice:65000,description:'Hộp quà kết hợp chẩm chéo khô và chẩm chéo ướt, đậm hương vị Tây Bắc.',image:'assets/product-combo-qua-tang.png'}
];
let cart = JSON.parse(localStorage.getItem('vbl_cart') || '[]').map(item => {
  const product = products.find(product => product.id === item.id);
  return product ? {...product, qty:item.qty} : item;
});
const $ = (selector) => document.querySelector(selector);
const numberFormat = new Intl.NumberFormat('vi-VN');
const money = (number) => numberFormat.format(number) + '₫';
const priceRange = (min, max) => `${numberFormat.format(min)} - ${numberFormat.format(max)}₫`;
const saveCart = () => localStorage.setItem('vbl_cart', JSON.stringify(cart));

function renderProducts(){
  $('#productGrid').innerHTML = products.map(p => `
    <article class="product-card">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info"><span class="product-tag">${p.tag}</span><h3>${p.name}</h3><p>${p.description}</p>
        <div class="product-bottom"><span class="price">${priceRange(p.price,p.maxPrice)}</span><button class="add-btn" data-add="${p.id}">+ Thêm vào giỏ</button></div>
      </div>
    </article>`).join('');
}
function updateCart(){
  const count = cart.reduce((sum,item)=>sum+item.qty,0);
  const subtotal = cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  $('#cartCount').textContent = count; $('#drawerCount').textContent = `(${count})`; $('#cartSubtotal').textContent = money(subtotal);
  if(!cart.length){$('#cartItems').innerHTML='<div class="empty-cart">Giỏ hàng đang trống.<br>Hãy chọn một chút hương vị Tây Bắc nhé!</div>';}
  else $('#cartItems').innerHTML = cart.map(item=>`
    <div class="cart-item"><img src="${item.image}" alt="${item.name}"><div><h4>${item.name}</h4><small>${money(item.price)}</small><div class="qty-control"><button data-qty="${item.id}" data-change="-1">−</button><span>${item.qty}</span><button data-qty="${item.id}" data-change="1">+</button></div></div><button class="remove-item" data-remove="${item.id}">Xóa</button></div>`).join('');
  saveCart(); updateCheckoutSummary();
}
function subtotal(){return cart.reduce((sum,item)=>sum+item.price*item.qty,0)}
function updateCheckoutSummary(){
  const ship = Number($('#shippingSelect')?.value || 25000);
  $('#checkoutSubtotal').textContent=money(subtotal()); $('#checkoutShipping').textContent=money(ship); $('#checkoutTotal').textContent=money(subtotal()+ship);
}
function showCart(){ $('#overlay').classList.add('show'); $('#cartDrawer').classList.add('open'); }
function hidePanels(){ $('#overlay').classList.remove('show'); $('#cartDrawer').classList.remove('open'); $('#checkoutModal').classList.remove('show'); $('#successModal').classList.remove('show'); }
function openCheckout(){
  if(!cart.length){alert('Giỏ hàng đang trống. Bạn hãy chọn sản phẩm trước nhé!');return;}
  $('#cartDrawer').classList.remove('open'); $('#checkoutModal').classList.add('show'); updateCheckoutSummary();
}

$('#productGrid').addEventListener('click',e=>{
  const button=e.target.closest('[data-add]'); if(!button)return;
  const product=products.find(p=>p.id===Number(button.dataset.add)); const existing=cart.find(i=>i.id===product.id);
  if(existing) existing.qty++; else cart.push({...product,qty:1});
  updateCart(); button.textContent='Đã thêm ✓'; setTimeout(()=>button.textContent='+ Thêm vào giỏ',900);
});
$('#cartItems').addEventListener('click',e=>{
  const qty=e.target.closest('[data-qty]'); const remove=e.target.closest('[data-remove]');
  if(qty){const item=cart.find(i=>i.id===Number(qty.dataset.qty));item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(i=>i.id!==item.id);updateCart();}
  if(remove){cart=cart.filter(i=>i.id!==Number(remove.dataset.remove));updateCart();}
});
$('#openCart').addEventListener('click',showCart); $('#closeCart').addEventListener('click',hidePanels); $('#overlay').addEventListener('click',hidePanels);
$('#checkoutButton').addEventListener('click',openCheckout); $('#closeCheckout').addEventListener('click',()=>$('#checkoutModal').classList.remove('show'));
$('#shippingSelect').addEventListener('change',updateCheckoutSummary);
$('#checkoutForm').addEventListener('submit',e=>{
  e.preventDefault(); if(!cart.length)return;
  const data=Object.fromEntries(new FormData(e.target).entries());
  const order={code:'VBL'+Date.now().toString().slice(-7),createdAt:new Date().toLocaleString('vi-VN'),customer:data,items:cart.map(i=>({...i})),subtotal:subtotal(),shipping:Number(data.shipping),total:subtotal()+Number(data.shipping)};
  const orders=JSON.parse(localStorage.getItem('vbl_orders')||'[]');orders.unshift(order);localStorage.setItem('vbl_orders',JSON.stringify(orders));
  $('#checkoutModal').classList.remove('show');$('#successMessage').textContent=`Mã đơn ${order.code} · Tổng thanh toán ${money(order.total)}. Thông tin đơn hàng đã được lưu trên trình duyệt này.`;
  $('#successModal').classList.add('show');cart=[];updateCart();e.target.reset();updateCheckoutSummary();
});
$('#finishOrder').addEventListener('click',hidePanels);
$('#menuToggle').addEventListener('click',()=>$('#mainNav').classList.toggle('show'));
$('#mainNav').addEventListener('click',e=>{if(e.target.tagName==='A')$('#mainNav').classList.remove('show')});
renderProducts();updateCart();
