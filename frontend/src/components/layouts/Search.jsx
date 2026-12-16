import React, { useState } from "react";
import { useNavigate } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

const Search = () => {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const searchHandler = (e) => {
    e.preventDefault();
    const term = keyword.trim();
    navigate(term ? `/search/${encodeURIComponent(term)}` : "/");
  };

  return (
    <form role="search" onSubmit={searchHandler} className="search-form">
      <label htmlFor="search_field" className="visually-hidden">
        Search phones
      </label>
      <input
        type="search"
        id="search_field"
        className="form-control"
        placeholder="Search phones, e.g. Galaxy"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />
      <button id="search_btn" type="submit" className="btn" aria-label="Search">
        <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
      </button>
    </form>
  );
};

export default Search;
