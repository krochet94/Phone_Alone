import React from "react";

// React 19 hoists <title> into <head>, so no helmet library is needed.
const MetaData = ({ title }) => <title>{`${title} - PhoneAlone`}</title>;

export default MetaData;
