import React, { useEffect, useState } from "react";
import "../App.css";
import Product from "./product/Product";
import MetaData from "./layouts/MetaData";
import Loader from "./layouts/Loader";
import { getProducts } from "../actions/productActions";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Link, useParams } from "react-router";
import { Pagination } from "react-bootstrap";

//rc-slider initialization
const MAX_PRICE = 2000;

const Home = () => {
  const dispatch = useDispatch();
  const { keyword = "" } = useParams(); // from /search/:keyword

  const [currentPage, setCurrentPage] = useState(1);
  const [price, setPrice] = useState([1, MAX_PRICE]);
  const [brand, setBrand] = useState("");
  const [rating, setRating] = useState(0);
  const [memory, setMemory] = useState(0);
  const [storage, setStorage] = useState(0);

  const {
    loading,
    products,
    error,
    productCount,
    resPerPage,
    filteredProductCount,
    brands = [],
  } = useSelector((state) => state.products);

  const reset = () => {
    setBrand("");
    setPrice([1, MAX_PRICE]);
    setRating(0);
    setMemory(0);
    setStorage(0);
  };

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  // A new search starts on page 1 with fresh filters.
  useEffect(() => {
    setCurrentPage(1);
    if (!keyword) reset();
  }, [keyword]);

  // Changing a filter also goes back to page 1.
  useEffect(() => {
    setCurrentPage(1);
  }, [price, brand, rating, memory, storage]);

  useEffect(() => {
    dispatch(getProducts(keyword, currentPage, price, brand, rating, memory, storage));
  }, [dispatch, keyword, currentPage, price, brand, rating, memory, storage]);

  const filtersActive =
    brand !== "" || Number(rating) > 0 || Number(memory) > 0 || Number(storage) > 0 ||
    price[0] !== 1 || price[1] !== MAX_PRICE;
  const count = keyword || filtersActive ? filteredProductCount : productCount;

  const totalPages = Math.ceil(count / resPerPage);
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pages = [];
  for (let page = startPage; page <= endPage; page += 1) {
    pages.push(page);
  }

  const selectNumber = (setter) => (e) => setter(Number(e.target.value));

  return (
    <>
      <MetaData title={keyword ? `Results for "${keyword}"` : "Buy Smartphone Online"} />
      <div className="container page">
        <div className="building">
          {!keyword && (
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
          )}
          <aside className={keyword ? "desk desk-wide" : "desk"} aria-labelledby="filters_heading">
            <div className="filters">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 id="filters_heading" className="h6 mb-0">Filters</h2>
                {filtersActive && (
                  <button type="button" className="btn btn-link btn-sm p-0" onClick={reset}>
                    Clear all
                  </button>
                )}
              </div>

              <fieldset className="filter-group">
                <legend className="filter-label">Price</legend>
                <div className="px-2">
                  <Slider
                    range
                    min={1}
                    max={MAX_PRICE}
                    value={price}
                    onChange={(value) => setPrice(value)}
                    ariaLabelForHandle={["Minimum price", "Maximum price"]}
                  />
                </div>
                <p className="small text-muted mt-2 mb-0">
                  ${price[0].toLocaleString()} to ${price[1].toLocaleString()}
                </p>
              </fieldset>

              <div className="filter-group">
                <label htmlFor="brand_filter" className="filter-label">Brand</label>
                <select
                  className="form-select"
                  id="brand_filter"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                >
                  <option value="">All brands</option>
                  {brands.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="rating_filter" className="filter-label">Minimum rating</label>
                <select
                  className="form-select"
                  id="rating_filter"
                  value={rating}
                  onChange={selectNumber(setRating)}
                >
                  <option value={0}>Any rating</option>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <option key={star} value={star}>
                      {star === 5 ? "5 stars" : `${star}+ stars`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="memory_filter" className="filter-label">Minimum memory (RAM)</label>
                <select
                  className="form-select"
                  id="memory_filter"
                  value={memory}
                  onChange={selectNumber(setMemory)}
                >
                  <option value={0}>Any</option>
                  {[1, 2, 4, 8, 16, 32, 64].map((ram) => (
                    <option key={ram} value={ram}>
                      {ram} GB+
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group mb-0">
                <label htmlFor="storage_filter" className="filter-label">Minimum storage</label>
                <select
                  className="form-select"
                  id="storage_filter"
                  value={storage}
                  onChange={selectNumber(setStorage)}
                >
                  <option value={0}>Any</option>
                  {[8, 16, 32, 64, 128, 256, 512, 1024].map((rom) => (
                    <option key={rom} value={rom}>
                      {rom >= 1024 ? `${rom / 1024} TB+` : `${rom} GB+`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          <section className="floors" aria-labelledby="products_heading">
            <div className="floors-head">
              <h2 id="products_heading" className="h4 mb-0" tabIndex={-1}>
                {keyword ? <>Results for &ldquo;{keyword}&rdquo;</> : "All phones"}
              </h2>
              {!loading && <p className="text-muted small mb-0">{count ?? 0} found</p>}
            </div>

            {loading ? (
              <div className="floors-loading">
                <Loader />
              </div>
            ) : products && products.length > 0 ? (
              <ul id="products" className="rooms list-unstyled">
                {products.map((product) => (
                  <Product key={product._id} product={product} />
                ))}
              </ul>
            ) : (
              <div className="empty-state floors-empty">
                <p className="mb-2">No phones match these filters.</p>
                {filtersActive && (
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={reset}>
                    Clear filters
                  </button>
                )}
              </div>
            )}

          {!loading && resPerPage < count && (
            <nav className="floors-pages" aria-label="Product pages">
              <Pagination>
                <Pagination.First
                  onClick={() => {
                    if (currentPage !== 1) {
                      setCurrentPage(1);
                    }
                  }}
                  disabled={currentPage === 1}
                />
                <Pagination.Prev
                  onClick={() => {
                    if (currentPage > 1) {
                      setCurrentPage(currentPage - 1);
                    }
                  }}
                  disabled={currentPage === 1}
                />

                {pages.map((page) => (
                  <Pagination.Item
                    key={page}
                    active={page === currentPage}
                    onClick={() => {
                      setCurrentPage(page);
                    }}
                  >
                    {page}
                  </Pagination.Item>
                ))}

                <Pagination.Next
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setCurrentPage(currentPage + 1);
                    }
                  }}
                  disabled={currentPage === totalPages}
                />
                <Pagination.Last
                  onClick={() => {
                    if (currentPage !== totalPages) {
                      setCurrentPage(totalPages);
                    }
                  }}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </nav>
          )}
          </section>
        </div>
      </div>
    </>
  );
};

export default Home;
