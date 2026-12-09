"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogRoot, DialogTrigger } from "@/components/ui/dialog";
import { ProductCard } from "@/components/site/product-card";
import { ProductSection } from "@/components/site/product-section";
import { EmptyState, ErrorState, ProductSkeleton } from "@/components/site/states";
import { money } from "@/lib/utils";
import { searchService } from "@/services/discovery";
import { interactionService } from "@/services/interactions";
import type { Category, Product, SearchResponse } from "@/types/market";

const pageSize = 6;
const maxPrice = 50000;
const sorts = [
  { key: "featured", label: "Featured" }, { key: "price-asc", label: "Price: low to high" }, { key: "price-desc", label: "Price: high to low" }, { key: "rating", label: "Highest rated" },
];
function SearchDetails({ data, catalog }: { data: SearchResponse; catalog: Product[] }) {
  return <details className="search-details panel">
    <summary>Search details <span className="pill">Simulated data</span></summary>
    <dl className="search-intent">
      <div><dt>Intent</dt><dd>{data.intent.goal}</dd></div>
      <div><dt>Categories</dt><dd>{data.intent.categories.join(", ") || "—"}</dd></div>
      <div><dt>Budget</dt><dd>{data.intent.budgetEGP === null ? "—" : money(data.intent.budgetEGP)}</dd></div>
      <div><dt>Requirements</dt><dd>{data.intent.requirements.join(", ") || "—"}</dd></div>
    </dl>
    <div className="table-scroll"><table>
      <caption className="sr-only">Retrieved products, scores, and final rank</caption>
      <thead><tr><th>Retrieved product</th><th>Retrieved at</th><th>Similarity</th><th>Re-ranking</th><th>Final rank</th></tr></thead>
      <tbody>{data.retrieved.map((hit) => <tr key={hit.productId}><td>{catalog.find((item) => item.id === hit.productId)?.name ?? hit.productId}</td><td>{hit.retrievedPosition}</td><td>{hit.similarity?.toFixed(2) ?? "—"}</td><td>{hit.rerankScore?.toFixed(2) ?? "—"}</td><td>{hit.position}</td></tr>)}</tbody>
    </table></div>
  </details>;
}

export function CatalogRoute({ catalog, categories, search = false }: { catalog: Product[]; categories: Category[]; search?: boolean }) {
  const params = useSearchParams();
  const category = params.get("category");
  const query = search ? params.get("q")?.trim() ?? "" : "";
  const sort = params.get("sort") ?? "featured";
  const offers = params.get("offer") === "1";
  return <Catalog key={JSON.stringify([category, query, sort, offers])} catalog={catalog} categories={categories}
    initialCategory={categories.find((value) => value === category) ?? ""} initialSort={sorts.some((item) => item.key === sort) ? sort : "featured"} query={query} initialOffers={offers} />;
}

function Catalog({ catalog, categories, initialCategory, initialSort, initialOffers, query }: {
  catalog: Product[]; categories: Category[]; initialCategory: string; initialSort: string; initialOffers: boolean; query: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [brands, setBrands] = useState<string[]>([]);
  const [min, setMin] = useState("");
  const [price, setPrice] = useState(maxPrice);
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState(initialSort);
  const [offers, setOffers] = useState(initialOffers);
  const [list, setList] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const results = useRef<HTMLDivElement>(null);
  const tracked = useRef(false);

  useEffect(() => {
    if (!query) return;
    let active = true;
    if (!tracked.current) {
      interactionService.capture({ type: "search_query", query, source: "market-search" });
      tracked.current = true;
    }
    searchService.search(query).then((response) => { if (active) setData(response); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [query, attempt]);

  const source = query ? data?.ranked ?? [] : catalog;
  const allBrands = [...new Set(catalog.map((item) => item.brand))].sort();
  const filtered = source.filter((item) => (!category || item.category === category) && (!brands.length || brands.includes(item.brand)) &&
    item.price >= (Number(min) || 0) && item.price <= price && item.rating >= rating && (!offers || item.originalPrice));
  if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const loading = !!query && !data && !error;
  const activeFilters = !!(category || brands.length || min || price < maxPrice || rating || offers);
  function reset() { setCategory(""); setBrands([]); setMin(""); setPrice(maxPrice); setRating(0); setOffers(false); setPage(1); }
  function filters(suffix: string) {
    return <div className="filter-body">
      <div className="between"><strong>Filters</strong>{activeFilters && <button className="text-link" onClick={reset}>Clear all</button>}</div>
      <fieldset><legend>Category</legend>{["", ...categories].map((value) => <label key={value}><input type="radio" name={"category-" + suffix} checked={category === value} onChange={() => { setCategory(value); setPage(1); }} />{value || "All products"}</label>)}</fieldset>
      <fieldset><legend>Price range</legend><label htmlFor={"min-" + suffix}>Minimum price (EGP)</label><input className="field" id={"min-" + suffix} type="number" min={0} max={maxPrice} value={min} onChange={(event) => { setMin(event.target.value); setPage(1); }} />
        <label htmlFor={"price-" + suffix}>Up to {money(price)}</label><input id={"price-" + suffix} type="range" min={1000} max={maxPrice} step={500} value={price} onChange={(event) => { setPrice(Number(event.target.value)); setPage(1); }} />
      </fieldset>
      <fieldset><legend>Brand</legend>{allBrands.map((brand) => <label key={brand}><input type="checkbox" checked={brands.includes(brand)} onChange={() => { setBrands((previous) => previous.includes(brand) ? previous.filter((item) => item !== brand) : [...previous, brand]); setPage(1); }} />{brand}</label>)}</fieldset>
      <fieldset><legend>Customer rating</legend>{[0, 4, 4.5, 4.8].map((value) => <label key={value}><input type="radio" name={"rating-" + suffix} checked={rating === value} onChange={() => { setRating(value); setPage(1); }} />{value ? value + " stars and up" : "Any rating"}</label>)}</fieldset>
      <fieldset><legend>Offers</legend><label><input type="checkbox" checked={offers} onChange={(event) => { setOffers(event.target.checked); setPage(1); }} />On sale</label></fieldset>
    </div>;
  }

  return <div className="site-width page-space">
    <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={14} /><span>{query ? "Search" : "Shop"}</span></nav>
    <div className="page-intro">
      <h1>{query ? "Search results" : category || (offers ? "Featured offers" : "Shop all")}</h1>
      {query ? <p className="muted break-words">Results for “{query}”</p> : <p className="muted">Explore tech for work, play, and everything in between.</p>}
    </div>
    <div className="catalog-layout">
      <aside className="catalog-filters panel" aria-label="Catalog filters">{filters("desktop")}</aside>
      <div className="catalog-results" ref={results}>
        <div className="catalog-toolbar">
          <DialogRoot><DialogTrigger asChild><Button variant="outline" size="sm" className="mobile-filters"><SlidersHorizontal size={16} /> Filters</Button></DialogTrigger>
            <DialogContent title="Filter products" description="Refine the catalog by price, brand, and rating.">{filters("mobile")}</DialogContent>
          </DialogRoot>
          <span className="muted text-sm" aria-live="polite">{loading ? "Searching…" : error ? "Search unavailable" : filtered.length + (filtered.length === 1 ? " product" : " products")}</span>
          <div className="catalog-actions">
            <label className="flex items-center gap-2"><span className="sort-label">Sort by</span><select className="field" aria-label="Sort products" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
              {sorts.map((choice) => <option key={choice.key} value={choice.key}>{choice.key === "featured" && query ? "Relevance" : choice.label}</option>)}
            </select></label>
            <div className="segmented" aria-label="Product layout" role="group">
              <Button size="icon" variant="ghost" onClick={() => setList(false)} aria-pressed={!list} aria-label="Grid view"><LayoutGrid size={17} /></Button>
              <Button size="icon" variant="ghost" onClick={() => setList(true)} aria-pressed={list} aria-label="List view"><List size={17} /></Button>
            </div>
          </div>
        </div>
        {loading ? <ProductSkeleton count={6} /> : error ? <ErrorState title="Search is temporarily unavailable" retry={() => { setError(false); setAttempt((value) => value + 1); }} /> :
          visible.length ? <div className={list ? "catalog-list" : "product-grid listing-grid"}>
            {visible.map((item) => <ProductCard key={item.id} item={item} source={query ? "search" : "catalog"} list={list} />)}
          </div> : <><EmptyState title="No matching products" text={activeFilters ? "Try adjusting your filters to see more products." : "Try a product name or one of the suggested searches."} />
            {activeFilters && <Button variant="outline" onClick={reset}>Clear filters</Button>}</>}
        {pages > 1 && <nav className="pagination" aria-label="Catalog pagination">
          <Button variant="outline" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => { setPage(page - 1); results.current?.scrollIntoView({ block: "start" }); }}><ChevronLeft /></Button>
          {Array.from({length: pages}, (_, index) => <Button key={index} variant={page === index + 1 ? "default" : "outline"} size="icon" onClick={() => { setPage(index + 1); results.current?.scrollIntoView({ block: "start" }); }} aria-current={page === index + 1 ? "page" : undefined} aria-label={"Page " + (index + 1)}>{index + 1}</Button>)}
          <Button variant="outline" size="icon" aria-label="Next page" disabled={page === pages} onClick={() => { setPage(page + 1); results.current?.scrollIntoView({ block: "start" }); }}><ChevronRight /></Button>
        </nav>}
        {data && <SearchDetails data={data} catalog={catalog} />}
      </div>
    </div>
    {data && <ProductSection title="Recommended for you" source="search-personalized" items={data.recommendations} />}
  </div>;
}
