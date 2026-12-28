import React from "react";

const Footer = () => (
  <footer className="site-footer">
    <div className="container d-flex flex-column flex-md-row justify-content-between gap-2">
      <p className="mb-0">
        &copy; {new Date().getFullYear()} PhoneAlone. A portfolio demo store; no real orders ship.
        <br />
        Brand and model names belong to their owners. The phone pictures are illustrations, not
        product photos, specs and prices are approximate, and this store is not affiliated with any brand.
      </p>
      <p className="mb-0">
        <a href="https://github.com/krochet94/Phone_Alone" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </p>
    </div>
  </footer>
);

export default Footer;
