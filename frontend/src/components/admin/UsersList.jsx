import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { allUsers, deleteUser, clearErrors } from "../../actions/userActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { useConfirm } from "../layouts/ConfirmDialog";
import { useMarkTried } from "../../lib/tried";
import AdminTable from "./AdminTable";
import UserRow from "./UserRow";
import { DEFAULT_FILTERS, ROLES, SORTS, filterUsers } from "./userTable";

const COLUMNS = [{ label: "User" }, { label: "Role" }, { label: "Joined" }, { label: "Actions", hidden: true }];

// Search, role and sort above the users table.
const UserToolbar = ({ filters, onChange }) => {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="admin-toolbar" role="search" aria-label="Filter users">
      <div className="admin-toolbar-row admin-toolbar-row-3">
        <div className="admin-toolbar-search">
          <label htmlFor="admin-user-search" className="form-label">Search</label>
          <input id="admin-user-search" type="search" className="form-control" placeholder="Name, email or ID"
            value={filters.query} onChange={set("query")} />
        </div>
        <div>
          <label htmlFor="admin-user-role" className="form-label">Role</label>
          <select id="admin-user-role" className="form-select" value={filters.role} onChange={set("role")}>
            {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="admin-user-sort" className="form-label">Sort</label>
          <select id="admin-user-sort" className="form-select" value={filters.sort} onChange={set("sort")}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
};

const UserList = () => {
  useMarkTried("admin-users");
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { loading, error, users = [] } = useSelector((state) => state.allUsers);
  const { error: deleteError, isDeleted } = useSelector((state) => state.user);
  const shown = useMemo(() => filterUsers(users, filters), [users, filters]);

  useEffect(() => {
    dispatch(allUsers());
  }, [dispatch]);

  useEffect(() => {
    if (error || deleteError) {
      toast.error(error || deleteError);
      dispatch(clearErrors());
    }
    if (isDeleted) {
      toast.success("User deleted");
      dispatch({ type: "DELETE_USER_RESET" });
      dispatch(allUsers());
    }
  }, [dispatch, error, deleteError, isDeleted]);

  const onDelete = async (user) => {
    const ok = await confirm({
      title: `Delete ${user.name || "this user"}?`,
      body: "Their account and sign-in are removed.",
      confirmLabel: "Delete",
    });
    if (ok) dispatch(deleteUser(user._id));
  };

  return (
    <>
      <MetaData title="All Users - Admin" />
      {confirmDialog}
      <div className="admin-page">
        <h1 className="my-4">All Users</h1>
        <UserToolbar filters={filters} onChange={setFilters} />
        {loading && users.length === 0 ? (
          <Loader />
        ) : (
          <AdminTable
            caption="All users"
            columns={COLUMNS}
            count={shown.length}
            total={users.length}
            noun={users.length === 1 ? "user" : "users"}
            empty={users.length ? "No users match these filters." : "No users yet."}
            onClear={() => setFilters(DEFAULT_FILTERS)}
          >
            {shown.map((u) => (
              <UserRow key={u._id} user={u} onDelete={onDelete} />
            ))}
          </AdminTable>
        )}
      </div>
    </>
  );
};

export default UserList;
