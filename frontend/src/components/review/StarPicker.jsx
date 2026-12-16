import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";

// A radio group of five stars: works with mouse, keyboard and screen readers.
const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset className="stars" onMouseLeave={() => setHover(0)}>
      <legend className="visually-hidden">Your rating</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <label
          key={star}
          className={`star ${star <= shown ? "star-on" : ""}`}
          onMouseEnter={() => setHover(star)}
        >
          <input
            type="radio"
            name="rating"
            value={star}
            className="visually-hidden"
            checked={value === star}
            onChange={() => onChange(star)}
          />
          <FontAwesomeIcon icon={faStar} aria-hidden="true" />
          <span className="visually-hidden">{star === 1 ? "1 star" : `${star} stars`}</span>
        </label>
      ))}
    </fieldset>
  );
};

export default StarPicker;
