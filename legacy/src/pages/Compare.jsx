import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { PageTitle, ProductStatus, EmptyState } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Compare() {
    const { t, products, compare, compareProduct, add, money, loading, error } = useStore();
    const selected = products.filter(p => compare.includes(p.id));
    return (<>
        <PageTitle title={t('compare')} subtitle={t('emptyCompareText')} />
        <section className="container section-topless">
            <ProductStatus />
            {!loading && !error && (!selected.length ? <EmptyState title={t('emptyCompare')} text={t('emptyCompareText')} icon="compare" />
                : <div className="table-scroll">
                    <table className="compare-table">
                        <caption className="sr-only">
                            {t('compare')}
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">
                                    {t('model')}
                                </th>
                                {selected.map(p => <th scope="col" key={p.id}>
                                    <button className="icon-button" aria-label={`${t('remove')} ${p.name}`} onClick={() => compareProduct(p.id)}>
                                        <Icon name="close" size={16} />
                                    </button>
                                    <img src={p.image} alt={p.name} width="200" height="155" />
                                    <a href={`product.html?id=${p.id}`}>
                                        {p.name}
                                    </a>
                                </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {['price', 'screen', 'memory', 'connection', 'color'].map(key => <tr key={key}>
                                <th scope="row">
                                    {t(key)}
                                </th>
                                {selected.map(p => <td key={p.id}>
                                    {key === 'price' ? money(p.price) : key === 'color' ? p.color : p.specs[key]}
                                </td>
                                )}
                            </tr>
                            )}<tr>
                                <th scope="row">
                                    {t('cart')}
                                </th>
                                {selected.map(p => <td key={p.id}>
                                    <button className="button button-small" onClick={() => add(p.id)}>
                                        {t('add')}
                                    </button>
                                </td>
                                )}
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    </>);
}
