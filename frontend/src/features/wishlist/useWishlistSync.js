import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearWishlist, loadWishlist } from "./wishlistSlice";

// Loads the saved list when someone signs in and empties it on log out.
export function useWishlistSync() {
  const dispatch = useDispatch();
  const uid = useSelector((state) => state.auth.user?._id);
  useEffect(() => {
    dispatch(uid ? loadWishlist() : clearWishlist());
  }, [dispatch, uid]);
}
