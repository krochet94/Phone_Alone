import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBatteryFull, faCamera, faCog, faMicrochip, faMobileAlt } from "@fortawesome/free-solid-svg-icons";
import { SPEC_GROUPS, specText } from "../../lib/specs";

const ICONS = { Performance: faMicrochip, Display: faMobileAlt, Camera: faCamera, Battery: faBatteryFull };

// Specs in the same groups as the compare table; specs a phone lacks are left out.
const ProductSpecs = ({ specs = {} }) => (
  <div className="spec-groups">
    {SPEC_GROUPS.map((group) => {
      const rows = group.specs.filter((spec) => specText(spec, specs) !== "—");
      if (!rows.length) return null;
      return (
        <section key={group.title} className="spec-group">
          <h3 className="spec-group-title">
            <FontAwesomeIcon icon={ICONS[group.title] || faCog} aria-hidden="true" className="me-2" />
            {group.title}
          </h3>
          <dl>
            {rows.map((spec) => (
              <div key={spec.key}>
                <dt>{spec.label}</dt>
                <dd>{specText(spec, specs)}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    })}
  </div>
);

export default ProductSpecs;
