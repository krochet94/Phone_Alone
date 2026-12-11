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
import { useParams } from "react-router";
import { Pagination } from "react-bootstrap";

//rc-slider initialization
const MAX_PRICE = 2000;

const Home = () => {
  const dispatch = useDispatch();
  const { keyword = "" } = useParams(); // from /search/:keyword
  const brands = [
    "-",
    "Samsung",
    "Apple",
    "Huawei",
    "Xiaomi",
    "Oppo",
    "Vivo",
    "Motorola",
    "Lenovo",
    "LG",
    "Asus",
    "Realme",
    "Sony",
    "ZTE",
    "Nokia",
    "Poco",
    "Infinix",
    "Others",
  ];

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
  } = useSelector((state) => state.products);

  const reset = () => {
    setBrand("");
    //setPrice([1, 100000]);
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

  let count = productCount;
  if (keyword) {
    count = filteredProductCount;
  }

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

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="container">
          <MetaData title={"Buy Smartphone Online"} />
          <h1 id="products_heading">Latest Products</h1>
          <section id="products" className="container mt-5">
            <div className="row">
              {keyword !== "" ? (
                <>
                  <div className="col-6 col-md-3 my-5">
                    <div className="px-3">
                      <Slider
                        range
                        marks={{ 1: "$1", [MAX_PRICE]: "$" + MAX_PRICE.toLocaleString() }}
                        min={1}
                        max={MAX_PRICE}
                        value={price}
                        onChange={(value) => setPrice(value)}
                        ariaLabelForHandle={["Minimum price", "Maximum price"]}
                      />
                      <p className="text-center small mt-4 mb-0">
                        ${price[0].toLocaleString()} to ${price[1].toLocaleString()}
                      </p>

                      <hr className="mt-5" />
                      <div className="mx-1 my-3">
                        <h4 className="mb-2">Brand</h4>
                        <select
                          className="form-control"
                          id="category_field"
                          value={brand}
                          onChange={(e) =>
                            e.target.value === "-"
                              ? setBrand("")
                              : setBrand(e.target.value)
                          }
                        >
                          {brands.map((brand) =>
                            brand === "-" ? (
                              <option key={brand} value={brand}>
                                {brand}
                              </option>
                            ) : (
                              <option key={brand} value={brand}>
                                {brand}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <hr />
                      <div className="mt-3 w-100">
                        <h4 className="mb-3">Rating</h4>
                        <div className="d-flex align-items-center h-100 justify-content-center">
                          <p className="h4">&ge;</p>
                          <select
                            className="form-control mx-3"
                            id="category_field"
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                          >
                            {[0, 1, 2, 3, 4, 5].map((star) =>
                              star === 0 ? (
                                <option key={star} value={0}>
                                  {star}
                                </option>
                              ) : (
                                <option key={star} value={star * 2}>
                                  {star}
                                </option>
                              )
                            )}
                          </select>
                          <p className="text-warning h4">&#9733;</p>
                        </div>
                      </div>

                      <hr />
                      <div className="mt-3 w-100">
                        <h4 className="mb-3">Memory</h4>
                        <div className="d-flex align-items-center h-100 justify-content-center">
                          <p className="h4">&ge;</p>
                          <select
                            className="form-control mx-3"
                            value={memory}
                            onChange={(e) =>
                              e.target.value === "-"
                                ? setMemory(0)
                                : setMemory(e.target.value)
                            }
                          >
                            {["-", 1, 2, 4, 8, 16, 32, 64].map((ram) =>
                              ram === "-" ? (
                                <option key={ram} value={ram}>
                                  {ram}
                                </option>
                              ) : (
                                <option key={ram} value={ram}>
                                  {ram}
                                </option>
                              )
                            )}
                          </select>
                          <p className="h5">GB</p>
                        </div>

                        <h4 className="mb-3 mt-3">Storage</h4>
                        <div className="d-flex align-items-center h-100 justify-content-center">
                          <p className="h4">&ge;</p>
                          <select
                            className="form-control mx-3"
                            value={storage}
                            onChange={(e) =>
                              e.target.value === "-"
                                ? setStorage(0)
                                : setStorage(e.target.value)
                            }
                          >
                            {["-", 8, 16, 32, 64, 128, 256, 512, 1024].map(
                              (rom) =>
                                rom === "-" ? (
                                  <option key={rom} value={rom}>
                                    {rom}
                                  </option>
                                ) : (
                                  <option key={rom} value={rom}>
                                    {rom}
                                  </option>
                                )
                            )}
                          </select>
                          <p className="h5">GB</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-md-9">
                    <div className="row">
                      {products &&
                        products.map((product) => (
                          <Product
                            key={product._id}
                            product={product}
                            col={4}
                          />
                        ))}
                    </div>
                  </div>
                </>
              ) : (
                /* home */
                products &&
                products.map((product) => (
                  <Product key={product._id} product={product} col={3} />
                ))
              )}
            </div>
          </section>

          {/* pagination function  */}
          {resPerPage < count && (
            <div className="d-flex justify-content-center mt-5">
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
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Home;
