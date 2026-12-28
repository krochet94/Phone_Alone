import React, { useEffect, useState } from "react";
import "../App.css";
import Product from "./product/Product";
import MetaData from "./layouts/MetaData";
import { getProducts } from "../actions/productActions";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Link, useParams } from "react-router";
import CatalogFilters from "./catalog/CatalogFilters";
import CatalogToolbar from "./catalog/CatalogToolbar";
import CatalogPages from "./catalog/CatalogPages";
import ProductSkeletons from "./catalog/ProductSkeletons";
import { DEFAULT_FILTERS, isFiltered, presetActive } from "./catalog/filterState";

const Lobby = () => (
  <section className="lobby" aria-labelledby="lobby_heading">
    <h1 id="lobby_heading">Every phone gets its own room.</h1>
    <div>
      <p>
        One phone at a time, so you can see each one properly. Compare specs, read reviews
        and check out with Stripe.
      </p>
      <a className="btn btn-primary btn-lg" href="#products_heading">
        Browse phones
      </a>
      <Link className="btn btn-outline-primary btn-lg ms-2" to="/find">
        Find my phone
      </Link>
    </div>
  </section>
);

const Grid = ({ loading, products, filtersActive, onReset }) => {
  if (loading) return <ProductSkeletons />;
  if (products?.length) {
    return (
      <ul id="products" className="rooms list-unstyled">
        {products.map((product) => (
          <Product key={product._id} product={product} />
        ))}
      </ul>
    );
  }
  return (
    <div className="empty-state floors-empty">
      <p className="mb-2">No phones match these filters.</p>
      {filtersActive && (
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={onReset}>
          Clear filters
        </button>
      )}
    </div>
  );
};

const Home = () => {
  const dispatch = useDispatch();
  const { keyword = "" } = useParams(); // from /search/:keyword
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState("");
  const { loading, products, error, productCount, resPerPage, filteredProductCount, brands = [] } =
    useSelector((state) => state.products);

  const reset = () => setFilters(DEFAULT_FILTERS);
  const change = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const preset = (p) => setFilters(presetActive(filters, p) ? DEFAULT_FILTERS : { ...DEFAULT_FILTERS, ...p.filters });

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  // A new search starts on page 1 with fresh filters.
  useEffect(() => {
    setCurrentPage(1);
    if (!keyword) setFilters(DEFAULT_FILTERS);
  }, [keyword]);

  // Changing a filter or the order also goes back to page 1.
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sort]);

  useEffect(() => {
    dispatch(getProducts(keyword, currentPage, { ...filters, sort }));
  }, [dispatch, keyword, currentPage, filters, sort]);

  const filtersActive = isFiltered(filters);
  const count = keyword || filtersActive ? filteredProductCount : productCount;
  const totalPages = Math.ceil(count / resPerPage);

  return (
    <>
      <MetaData title={keyword ? `Results for "${keyword}"` : "Buy Smartphone Online"} />
      <div className="container page">
        <div className="building">
          {!keyword && <Lobby />}
          <aside className={keyword ? "desk desk-wide" : "desk"} aria-labelledby="filters_heading">
            <CatalogFilters filters={filters} brands={brands} active={filtersActive} onChange={change} onReset={reset} />
          </aside>

          <section className="floors" aria-labelledby="products_heading">
            <div className="floors-head">
              <h2 id="products_heading" className="h4 mb-0" tabIndex={-1}>
                {keyword ? <>Results for &ldquo;{keyword}&rdquo;</> : "All phones"}
              </h2>
              {!loading && <p className="text-muted small mb-0">{count ?? 0} found</p>}
            </div>
            <CatalogToolbar filters={filters} sort={sort} onPreset={preset} onSort={setSort} />
            <Grid loading={loading} products={products} filtersActive={filtersActive} onReset={reset} />
            {!loading && resPerPage < count && (
              <CatalogPages current={currentPage} total={totalPages} onChange={setCurrentPage} />
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default Home;
