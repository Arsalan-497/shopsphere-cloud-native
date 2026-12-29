import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, ShoppingBag, ArrowRight, Star, Plus, Minus, X, Menu, Truck, ShieldCheck, Headphones, CheckCircle2, Sparkles } from 'lucide-react';
import './styles.css';

const money = value => `$${Number(value).toFixed(2)}`;
const fallbackProducts = [
  {id:1,name:'Studio Wireless Headphones',description:'Immersive sound and all-day comfort.',category:'Audio',price:129,compare_at_price:159,image_url:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900',badge:'BESTSELLER',rating:4.9,stock:24,featured:true},
  {id:2,name:'Everyday Carry Backpack',description:'A weather-ready companion for work and weekends.',category:'Accessories',price:89,compare_at_price:109,image_url:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900',badge:'NEW',rating:4.8,stock:18,featured:true},
  {id:3,name:'Minimal Ceramic Watch',description:'A refined timepiece with a lightweight finish.',category:'Accessories',price:145,image_url:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900',rating:4.7,stock:12,featured:true},
  {id:4,name:'Performance Running Shoes',description:'Responsive cushioning for everyday movement.',category:'Footwear',price:112,compare_at_price:139,image_url:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',badge:'POPULAR',rating:4.9,stock:31,featured:true},
  {id:5,name:'Desk Essentials Lamp',description:'Warm adjustable light for your focused space.',category:'Home',price:76,image_url:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900',rating:4.6,stock:15},
  {id:6,name:'Everyday Camera',description:'A compact creative companion for every moment.',category:'Tech',price:399,compare_at_price:449,image_url:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900',badge:'LIMITED',rating:4.8,stock:7,featured:true},
  {id:7,name:'Classic Leather Wallet',description:'A slim profile with timeless everyday utility.',category:'Accessories',price:49,image_url:'https://images.unsplash.com/photo-1627123424574-724758594e93?w=900',rating:4.7,stock:42},
  {id:8,name:'Essential Water Bottle',description:'Double-wall insulation for life on the move.',category:'Home',price:32,compare_at_price:39,image_url:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900',rating:4.8,stock:60}
];

function App() {
  const [products,setProducts] = useState(fallbackProducts);
  const [category,setCategory] = useState('All');
  const [search,setSearch] = useState('');
  const [cart,setCart] = useState(() => JSON.parse(localStorage.getItem('shopsphere-cart') || '[]'));
  const [cartOpen,setCartOpen] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  const [notice,setNotice] = useState('');
  const [checkout,setCheckout] = useState(false);
  const [customer,setCustomer] = useState({name:'',email:''});
  const [apiStatus,setApiStatus] = useState('connecting');

  useEffect(() => {
    fetch('/api/products').then(r => { if(!r.ok) throw new Error(); return r.json(); })
      .then(data => { setProducts(data.products); setApiStatus('connected'); })
      .catch(() => setApiStatus('demo'));
  }, []);
  useEffect(() => localStorage.setItem('shopsphere-cart',JSON.stringify(cart)),[cart]);

  const categories = ['All',...new Set(products.map(p=>p.category))];
  const visible = useMemo(() => products.filter(p => (category==='All'||p.category===category) && `${p.name} ${p.description}`.toLowerCase().includes(search.toLowerCase())),[products,category,search]);
  const count = cart.reduce((n,item)=>n+item.quantity,0);
  const total = cart.reduce((n,item)=>n+Number(item.price)*item.quantity,0);
  const add = product => { setCart(old => { const found=old.find(x=>x.id===product.id); return found ? old.map(x=>x.id===product.id?{...x,quantity:x.quantity+1}:x) : [...old,{...product,quantity:1}]; }); setNotice(`${product.name} added to your bag`); setTimeout(()=>setNotice(''),2400); };
  const changeQty = (id,delta) => setCart(old=>old.map(x=>x.id===id?{...x,quantity:x.quantity+delta}:x).filter(x=>x.quantity>0));
  const placeOrder = async e => {
    e.preventDefault();
    try {
      const response = await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customerName:customer.name,email:customer.email,items:cart.map(x=>({productId:x.id,quantity:x.quantity}))})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'Order failed');
      setNotice(`Order #${data.order.id} confirmed — thank you!`); setCart([]); setCheckout(false); setCartOpen(false);
    } catch(err) { setNotice(apiStatus==='demo'?'Demo mode: start Docker Compose to save orders.':'Checkout: '+err.message); }
    setTimeout(()=>setNotice(''),4500);
  };

  return <div className="app-shell">
    <div className="announcement">A little something extra — complimentary shipping on orders over $100 <span>✦</span></div>
    <header className="header">
      <button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Menu"><Menu size={21}/></button>
      <a className="brand" href="#"><span className="brand-mark">S</span><span>shop<span className="brand-light">sphere</span><small>CURATED FOR EVERYDAY</small></span></a>
      <nav className={mobileOpen?'nav nav-open':'nav'}>
        <a href="#shop" onClick={()=>setMobileOpen(false)}>Shop</a><a href="#story" onClick={()=>setMobileOpen(false)}>Our story</a><a href="#benefits" onClick={()=>setMobileOpen(false)}>Why ShopSphere</a>
      </nav>
      <div className="header-actions"><span className={`api-indicator ${apiStatus}`} title={`API: ${apiStatus}`}><i/> {apiStatus==='connected'?'Live store':apiStatus==='demo'?'Preview mode':'Connecting'}</span><button className="bag-btn" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/><span>Bag</span><b>{count}</b></button></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> THE EVERYDAY EDITION</div><h1>Find your<br/><em>everyday better.</em></h1><p>Thoughtfully selected pieces for the way you live, work and explore. Less noise. Better things.</p><div className="hero-actions"><a className="primary-btn" href="#shop">Explore collection <ArrowRight size={17}/></a><span className="hero-note">Considered goods. Lasting joy.</span></div><div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Loved by 2,400+ customers</strong><small>Real finds for real life</small></div></div></div>
        <div className="hero-visual"><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400" alt="Curated modern lifestyle store"/><div className="hero-float"><span>THE NEW SEASON</span><strong>Make room<br/>for better.</strong><a href="#shop">Discover more ↗</a></div><div className="hero-stamp">GOOD<br/>THINGS<br/><b>INSIDE</b></div></div>
      </section>

      <section className="ticker"><span>✳ CONSIDERED DESIGN</span><i>✦</i><span>MADE FOR YOUR EVERYDAY</span><i>✦</i><span>THE GOOD FINDS CLUB</span><i>✦</i><span>LESS, BUT BETTER</span></section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Good things, <em>found.</em></h2><p>Useful, beautiful and made to earn their place.</p></div><div className="result-count">{visible.length} carefully picked pieces</div></div>
        <div className="shop-toolbar"><div className="category-tabs">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find your next favourite..."/></label></div>
        <div className="product-grid">{visible.map((p,i)=><article className="product-card" key={p.id}><div className="product-image"><img src={p.image_url} alt={p.name} loading="lazy"/>{p.badge&&<span className="product-badge">{p.badge}</span>}<button className="quick-add" onClick={()=>add(p)} aria-label={`Add ${p.name} to bag`}><Plus size={19}/></button></div><div className="product-meta"><span>{p.category}</span><span className="rating"><Star size={12} fill="currentColor"/> {p.rating}</span></div><h3>{p.name}</h3><p className="product-desc">{p.description}</p><div className="price-row"><strong>{money(p.price)}</strong>{p.compare_at_price&&<del>{money(p.compare_at_price)}</del>}</div></article>)}</div>
        {visible.length===0&&<div className="empty-state">No finds here just yet. Try another search.</div>}
      </section>

      <section className="editorial" id="story"><div className="editorial-image"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200" alt="Thoughtfully curated everyday essentials"/></div><div className="editorial-copy"><div className="eyebrow">A DIFFERENT KIND OF STORE</div><h2>Good design.<br/><em>Good decisions.</em></h2><p>We believe the things you bring into your life should make it a little better. So we look for thoughtful design, everyday usefulness and quality that feels right.</p><a href="#shop" className="text-link">Get to know the collection <ArrowRight size={16}/></a><div className="editorial-number">01 <span>— OUR POINT OF VIEW</span></div></div></section>

      <section className="benefits" id="benefits"><div className="benefit"><Truck/><div><strong>Delivery, on us</strong><span>Complimentary over $100</span></div></div><div className="benefit"><ShieldCheck/><div><strong>Shopping, assured</strong><span>Secure and simple checkout</span></div></div><div className="benefit"><Headphones/><div><strong>Humans who help</strong><span>Here when you need us</span></div></div><div className="benefit"><CheckCircle2/><div><strong>Chosen with care</strong><span>Only the good stuff</span></div></div></section>
    </main>

    <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark">S</span><span>shop<span className="brand-light">sphere</span><small>CURATED FOR EVERYDAY</small></span></a><p>Make everyday a little more considered.</p><span>© 2026 ShopSphere Studio. Built for better everyday.</span></footer>

    {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
    {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your bag <span>({count})</span></h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>
      {!checkout ? <>{cart.length===0?<div className="cart-empty"><ShoppingBag size={36}/><h3>Your bag is taking a break.</h3><p>Find something worth bringing home.</p><button className="primary-btn" onClick={()=>setCartOpen(false)}>Explore the collection</button></div>:<><div className="cart-items">{cart.map(item=><div className="cart-item" key={item.id}><img src={item.image_url} alt=""/><div className="cart-item-info"><strong>{item.name}</strong><span>{money(item.price)}</span><div className="qty"><button onClick={()=>changeQty(item.id,-1)}><Minus size={13}/></button>{item.quantity}<button onClick={()=>changeQty(item.id,1)}><Plus size={13}/></button></div></div><button className="remove-btn" onClick={()=>changeQty(item.id,-item.quantity)}><X size={16}/></button></div>)}</div><div className="cart-bottom"><div className="subtotal"><span>Subtotal</span><strong>{money(total)}</strong></div><small>Shipping and taxes calculated at checkout.</small><button className="primary-btn checkout-btn" onClick={()=>setCheckout(true)}>Continue to checkout <ArrowRight size={17}/></button></div></>}</>:
      <form className="checkout-form" onSubmit={placeOrder}><button type="button" className="back-link" onClick={()=>setCheckout(false)}>← Back to bag</button><h3>Almost yours.</h3><p>Enter your details to place this demo order.</p><label>Full name<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="Your name"/></label><label>Email address<input required type="email" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})} placeholder="you@example.com"/></label><div className="subtotal"><span>Order total</span><strong>{money(total)}</strong></div><button className="primary-btn checkout-btn">Place demo order <ArrowRight size={17}/></button><small className="demo-note">Demo checkout only. No payment is collected.</small></form>}</aside></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
