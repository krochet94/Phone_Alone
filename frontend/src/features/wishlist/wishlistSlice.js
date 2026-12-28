import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { errorMessage } from "../../lib/api";

// Saved phones for the signed-in shopper. The API keeps the list on the
// profile (GET/PUT/DELETE /me/wishlist); every call answers with the full list.
const initialState = { ids: [], products: [], loaded: false, error: null };

export const loadWishlist = createAsyncThunk("wishlist/load", async (_, { rejectWithValue }) => {
  try {
    const { data } = await axios.get("/api/v1/me/wishlist");
    return data;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

// `saved` is read before the optimistic flip, so the call matches what the
// shopper saw when they clicked.
const saveWishlist = createAsyncThunk(
  "wishlist/toggle",
  async ({ product, saved }, { rejectWithValue }) => {
    try {
      const url = `/api/v1/me/wishlist/${encodeURIComponent(product._id)}`;
      const { data } = saved ? await axios.delete(url) : await axios.put(url);
      return data;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

// Adds the phone when it is not saved, removes it when it is. The heart flips
// at once; a failed call puts the old list back.
export const toggleWishlist = (product) => (dispatch, getState) =>
  dispatch(saveWishlist({ product, saved: getState().wishlist.ids.includes(product._id) }));

const flip = (state, product, remove) => {
  state.ids = state.ids.filter((id) => id !== product._id);
  state.products = state.products.filter((p) => p._id !== product._id);
  if (!remove) {
    state.ids.push(product._id);
    state.products.push(product);
  }
};

const slice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist: () => initialState,
  },
  extraReducers: (builder) => {
    const take = (state, { payload }) => {
      state.ids = payload.ids || [];
      state.products = payload.products || [];
      state.loaded = true;
      state.error = null;
    };
    builder
      .addCase(loadWishlist.fulfilled, take)
      .addCase(loadWishlist.rejected, (state, { payload }) => {
        state.loaded = true;
        state.error = payload;
      })
      .addCase(saveWishlist.pending, (state, { meta }) => flip(state, meta.arg.product, meta.arg.saved))
      .addCase(saveWishlist.fulfilled, take)
      // Undo the optimistic flip.
      .addCase(saveWishlist.rejected, (state, { meta }) => flip(state, meta.arg.product, !meta.arg.saved));
  },
});

export const { clearWishlist } = slice.actions;
export default slice.reducer;

export const selectSavedIds = (state) => state.wishlist.ids;
