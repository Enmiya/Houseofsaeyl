(() => {
  'use strict';
  const grid = document.getElementById('productGrid');
  const detailSlug = document.body.dataset.productSlug;
  const related = document.getElementById('relatedGrid');
  const status = document.getElementById('catalogueStatus');
  if (!grid && !detailSlug) return;
  const slugFor = title => String(title || '').toLowerCase().replace(/\s+tote\s+bag\s*$/,'').trim().replace(/[^a-z0-9]+/g,'-');
  const whatsapp = title => `https://wa.me/919043883893?text=${encodeURIComponent(`Hi, I'm interested in ${title}`)}`;
  const priceAndCopy = copy => {
    const text = String(copy || '');
    const match = text.match(/(?:Price\s*:\s*)?(?:₹\s*|Rs\.?\s*|INR\s*)(\d[\d,]*(?:\.\d{1,2})?)/i);
    return { price: match ? new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(match[1].replace(/,/g,''))).replace('.00','') : '', copy: match ? text.replace(match[0],'').replace(/\s+\.$/,'').trim() : text };
  };
  function imageURL(product) {
    let asset=product.product_image;
    if (typeof asset==='string') {try{asset=JSON.parse(asset);}catch{return /^https?:\/\//i.test(asset)?asset:null;}}
    if (!asset) return null;
    const m=asset.data?.item || asset.data?.data?.item || asset.item || asset.data || asset;
    const key=m.storageKey || asset.storageKey || m.meta?.storageKey;
    if(key)return `/api/product-image?key=${encodeURIComponent(key)}`;
    const src=m.src || m.url;
    if(typeof src==='string'){
      const prefix='/_emdash/api/media/file/';
      if(src.startsWith(prefix))return `/api/product-image?key=${encodeURIComponent(src.slice(prefix.length))}`;
      if(/^https?:\/\//i.test(src))return src;
    }
    return m.id&&(!m.provider||m.provider==='local')?`/api/product-image?id=${encodeURIComponent(m.id)}`:null;
  }
  function updateImage(img,product){
    const src=imageURL(product);
    if(img&&src){img.src=src;img.alt=product.product_name;}
  }
  function updateCards(root,bySlug){
    if(!root)return;
    root.querySelectorAll('[data-product-slug]').forEach(card=>{
      const product=bySlug.get(card.dataset.productSlug);
      if(!product){card.remove();return;}
      const parsed=priceAndCopy(product.product_description);
      const title=card.querySelector('.collection-name a');if(title)title.textContent=product.product_name;
      const description=card.querySelector('.collection-description');if(description)description.textContent=parsed.copy;
      const price=card.querySelector('.collection-price');if(price){price.textContent=parsed.price;price.hidden=!parsed.price;}
      const order=card.querySelector('.collection-order');if(order)order.href=whatsapp(product.product_name);
      updateImage(card.querySelector('.collection-image img'),product);
    });
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  fetch('/api/products',{cache:'no-cache',signal:controller.signal}).then(response=>{
    if(!response.ok)throw new Error('Catalogue unavailable');return response.json();
  }).then(data=>{
    if(!data.success||!Array.isArray(data.products))throw new Error('Invalid catalogue');
    const bySlug=new Map(data.products.map(p=>[slugFor(p.product_name),p]));
    updateCards(grid,bySlug);updateCards(related,bySlug);
    if(grid&&!grid.children.length&&status)status.textContent='The collection is currently empty. Please contact us on WhatsApp about upcoming objects.';
    if(detailSlug){
      const product=bySlug.get(detailSlug);const order=document.getElementById('detailOrder');
      if(!product){if(order)order.hidden=true;if(status)status.textContent='This tote is not currently in the published collection. Please contact us for availability.';return;}
      const parsed=priceAndCopy(product.product_description);
      document.getElementById('detailName').textContent=product.product_name;
      document.getElementById('detailDescription').textContent=parsed.copy;
      const price=document.getElementById('detailPrice');price.textContent=parsed.price;price.hidden=!parsed.price;
      order.href=whatsapp(product.product_name);updateImage(document.getElementById('detailImage'),product);
    }
  }).catch(()=>{if(status)status.textContent='We couldn’t check the latest catalogue. Please confirm availability with us on WhatsApp.';}).finally(()=>clearTimeout(timer));
})();
