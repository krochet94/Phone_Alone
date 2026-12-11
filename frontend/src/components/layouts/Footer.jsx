import React from "react";
import "../../App.css";

const Footer = () => {
  return (
    <>
      <footer className="py-1">
        <p className="text-center mt-1">
          PhoneAlone Online E-commerce Website<br/>All Rights Reserved ({new Date().getFullYear()})
        </p>
      </footer>
    </>
  );
};

export default Footer;
