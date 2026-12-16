import React from "react";

const Footer = () => (
  <footer className="site-footer">
    <div className="container d-flex flex-column flex-md-row justify-content-between gap-2">
      <p className="mb-0">&copy; {new Date().getFullYear()} PhoneAlone. A portfolio demo store; no real orders ship.</p>
      <p className="mb-0">
        <a href="https://github.com/krochet94/Phone_Alone" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </p>
    </div>
  </footer>
);

export default Footer;
