import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearWishlist, loadWishlist } from "./wishlistSlice";
import { isAdmin } from "../../lib/roles";

// Loads the saved list when someone signs in and empties it on log out.
export function useWishlistSync() {
  const dispatch = useDispatch();
  const uid = useSelector((state) => state.auth.user?._id);
  const admin = useSelector((state) => isAdmin(state.auth.user));
  useEffect(() => {
    dispatch(uid && !admin ? loadWishlist() : clearWishlist());
  }, [dispatch, uid, admin]);
}
