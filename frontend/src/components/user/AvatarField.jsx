import React from "react";
import Avatar from "../layouts/Avatar";

// Reads a picked picture as a data URL (what the API's avatar upload takes).
// Cancelling the file dialog picks nothing and changes nothing.
export const readAsDataUrl = (file, onLoad) => {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => onLoad(reader.result);
  reader.readAsDataURL(file);
};

// Avatar preview and file picker, shared by Register and Update Profile.
const AvatarField = ({ preview, onPick }) => (
  <div className="form-group">
    <label htmlFor="customFile">Avatar</label>
    <div className="d-flex align-items-center">
      <div>
        <figure className="avatar me-3 item-rtl">
          <Avatar src={preview} alt="Avatar Preview" />
        </figure>
      </div>
      <div className="custom-file">
        <input
          type="file"
          name="avatar"
          className="custom-file-input"
          id="customFile"
          accept="image/*"
          onChange={(e) => readAsDataUrl(e.target.files[0], onPick)}
        />
        <label className="custom-file-label" htmlFor="customFile">
          Choose Avatar
        </label>
      </div>
    </div>
  </div>
);

export default AvatarField;
