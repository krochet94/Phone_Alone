import React from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faTrash } from "@fortawesome/free-solid-svg-icons";
import Avatar from "../layouts/Avatar";
import { formatDate } from "../../lib/format";
import { roleBadge } from "./userTable";

// One account in the admin users table (stacks into a card below 768px).
const UserRow = ({ user, onDelete }) => {
  const badge = roleBadge(user);
  return (
    <tr>
      <th scope="row" data-label="User">
        <span className="user-cell">
          <Avatar src={user.avatar?.url} alt="" />
          <span className="min-w-0">
            <span className="d-block fw-semibold">{user.name || "No name"}</span>
            <span className="d-block small text-muted text-break">{user.email}</span>
          </span>
        </span>
      </th>
      <td data-label="Role"><span className={`role-chip is-${badge.tone}`}>{badge.label}</span></td>
      <td data-label="Joined" className="text-nowrap">{formatDate(user.createdAt) || "—"}</td>
      <td data-label="Actions" className="admin-row-actions">
        <Link to={`/admin/user/${user._id}`} className="btn btn-sm btn-outline-primary" aria-label={`Edit ${user.name}`}>
          <FontAwesomeIcon icon={faPencil} />
        </Link>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          aria-label={`Delete ${user.name}`}
          onClick={() => onDelete(user)}
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </td>
    </tr>
  );
};

export default UserRow;
