import {useSearchParams} from 'react-router-dom';
import {Search} from 'lucide-react';
import {useStore} from '../../context/Store';
import {PageTitle} from '../../components/common/UI';
import {CategoryRow,FoodGrid} from '../../components/customer/Products';
import {match} from '../../utils/format';

export function MenuPage() {
  const {data}=useStore();
  const [params,setParams]=useSearchParams();
  const category=params.get('category')||'All Foods',q=params.get('q')||'',sort=params.get('sort')||'featured',stock=params.get('stock')||'all';
  function set(key,value) {
    const next=new URLSearchParams(params);
    if(value)next.set(key,value);else next.delete(key);
    setParams(next,{replace:true});
  }
  const matches=data.products.filter(p=>match(q,p.name,p.category,p.description)&&(category==='All Foods'||p.category===category)&&(stock==='all'||p.available===(stock==='available')));
  if(sort==='asc')matches.sort((a,b)=>a.price-b.price);
  if(sort==='desc')matches.sort((a,b)=>b.price-a.price);
  if(sort==='top')matches.sort((a,b)=>b.rating-a.rating);
  return <div className="wrap page"><PageTitle title="Explore the menu" copy="Freshly prepared favorites for any craving."/><section className="menu-filters"><CategoryRow active={category} onSelect={value=>set('category',value==='All Foods'?'':value)}/><div className="filter-row">
    <div className="search-input"><Search size={19} aria-hidden="true"/><input type="search" aria-label="Search menu" placeholder="Search dishes or ingredients" value={q} onChange={e=>set('q',e.target.value)}/></div>
    <select aria-label="Sort foods" value={sort} onChange={e=>set('sort',e.target.value)}><option value="featured">Featured</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option><option value="top">Highest rated</option></select>
    <select aria-label="Food availability" value={stock} onChange={e=>set('stock',e.target.value)}><option value="all">All availability</option><option value="available">Available</option><option value="sold">Sold out</option></select>
    </div></section><p className="result-count">{matches.length} {matches.length===1?'dish':'dishes'}</p><FoodGrid items={matches}/></div>;
}
