import React, { useEffect, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { PageTitle, ProductStatus, DeliveryAside } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
import ContactForm from '../components/ContactForm.js';
import Icon from '../components/Icon.js';
import { api } from '../lib/api.js';
export default function Catalog() {
    const { products, t, money, add, loading, error } = useStore();
    const categories = ['all', 'phones', 'laptops', 'tablets', 'audio', 'wearables', 'accessories'];
    const requested = new URLSearchParams(location.search).get('category');
    const [category, setCategory] = useState(categories.includes(requested) ? requested : 'all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('popular');
    const [limit, setLimit] = useState(900000);
    const [page,setPage]=useState(0);
    const [filtered,setFiltered]=useState([]);
    const [hasNext,setHasNext]=useState(false);
    const [catalogBusy,setCatalogBusy]=useState(true);
    const [catalogError,setCatalogError]=useState('');
    const size=6;
    useEffect(()=>{
        const controller=new AbortController();
        setCatalogBusy(true);setCatalogError('');
        const params=new URLSearchParams({search,sort:({priceLow:'price',priceHigh:'-price',nameSort:'name'})[sort]||'',limit:String(size+1),offset:String(page*size),maxPrice:String(limit)});
        if(category!=='all')params.set('category',category);
        api('/products?'+params,{signal:controller.signal}).then(rows=>{
            if(controller.signal.aborted)return;
            setHasNext(rows.length>size);
            setFiltered(rows.slice(0,size).map(p=>({...p,category:p.category||'accessories',description:{kk:p.name,ru:p.name,en:p.name,...p.description},specs:{memory:'—',connection:'—',...p.specs}})));
        }).catch(e=>{if(!controller.signal.aborted){setCatalogError(e.message);setFiltered([]);setHasNext(false);}}).finally(()=>{if(!controller.signal.aborted)setCatalogBusy(false);});
        return ()=>controller.abort();
    },[search,sort,category,limit,page,products]);
    function reset() { setPage(0);setCategory('all');setSearch('');setLimit(900000);setSort('popular'); }
    return (<>
        <PageTitle title={t('catalog')} subtitle={t('collectionSub')} />
        <div className="page container">
            <section id="catalog" className="catalog-section">
                <div className="catalog-toolbar">
                    <h2>
                        {t('collection')}
                    </h2>
                    <label className="search-field">
                        <span className="sr-only">
                            {t('search')}
                        </span>
                        <Icon name="search" />
                        <input id="product-search" type="search" placeholder={t('searchHint')} value={search} onChange={event => {setPage(0);setSearch(event.target.value)}} />
                    </label>
                </div>
                <div className="category-tabs" aria-label={t('catalog')}>
                    {categories.map(c => <button key={c} aria-pressed={category === c} className={category === c ? 'active' : ''} onClick={() => {setPage(0);setCategory(c)}}>
                        {t(c)}
                    </button>
                    )}
                </div>
                <div className="filter-row">
                    <label className="price-filter">
                        {t('maxPrice')}: <b>
                            {money(limit)}
                        </b>
                        <input aria-label={t('maxPrice')} type="range" min="25000" max="900000" step="5000" value={limit} onChange={e => {setPage(0);setLimit(Number(e.target.value))}} />
                    </label>
                    <label className="sort-control">
                        <span>
                            {t('sort')}
                        </span>
                        <select id="sort" value={sort} onChange={e => {setPage(0);setSort(e.target.value)}}>
                            {['popular', 'priceLow', 'priceHigh', 'nameSort'].map(s => <option key={s} value={s}>
                                {t(s)}
                            </option>
                            )}
                        </select>
                    </label>
                </div>
                <p className="result-count" aria-live="polite">
                    {t('pageLabel')} {page+1} · {t('found', { n: filtered.length })}
                </p>
                <ProductStatus />
                {catalogBusy && <p role="status">{t('loading')}</p>}
                {catalogError && <p className="notice notice-error">{catalogError}</p>}
                {!catalogBusy && !catalogError && !loading && !error && !filtered.length && <div className="empty-state">
                    <Icon name="search" size={32} />
                    <h3>
                        {t('noResults')}
                    </h3>
                    <p>
                        {t('noResultsText')}
                    </p>
                    <button className="button button-outline" onClick={reset}>
                        {t('resetFilters')}
                    </button>
                </div>
                }
                <div className="product-grid">
                    {!catalogBusy && !catalogError && filtered.map(product => <ProductCard key={product.id} product={product} featured={product.featured && category === 'all' && !search && sort === 'popular'} onAdd={add} />
                    )}
                </div>
                <div className="button-row" style={{marginTop:'24px'}}>
                    <button className="button button-outline" disabled={page===0||catalogBusy} onClick={()=>setPage(n=>n-1)}>← {t('prevPage')}</button>
                    <button className="button button-outline" disabled={!hasNext||catalogBusy} onClick={()=>setPage(n=>n+1)}>{t('nextPage')} →</button>
                </div>
            </section>
            <DeliveryAside />
            <ContactForm />
        </div>
    </>);
}
