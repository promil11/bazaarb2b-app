import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { getAllWishlistProducts } from '../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../redux/store';
import ApiService from '../../services/ApiService';
import { COLOURS } from '../../Util/Color';

const WishlistAction = ({ product, currentRouteName, removeWishlist = false }: any) => {
  const session = useSelector((state: RootState) => state?.auth?.session);
  const dispatch: AppDispatch = useDispatch();
  // On WishlistScreen all items are already wishlisted — skip the per-item API check
  const onWishlistScreen = currentRouteName === 'WishListScreen';
  const [isWishList, setIsWishlist] = useState(onWishlistScreen);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const config = useCallback(() => ({
    accessToken: session?.user?.accessToken,
    'x-skip-log': true,
  }), [session]);

  const fetchWishlistStatus = async () => {
    if (
      session?.user?.status === 'authenticated' &&
      session?.user?.accessToken &&
      product?.id
    ) {
      try {
        const response = await ApiService.get(
          `/get-user/${product?.id}`,
          {},
          config()
        );
        const data = await response.json();
        isWishList != !!data?.data && setIsWishlist(!!data?.data);
      } catch (err) {

      }
    }
  };

  useEffect(() => {
    // Skip per-item API check on WishlistScreen — all shown products are wishlisted
    if (!onWishlistScreen) {
      fetchWishlistStatus();
    }
  }, [product?.id, session]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  const handleWishlistToggle = async () => {
    setIsWishlist(prev => !prev); // Optimistic update

    try {
      if (!product?.id || !session?.user?.accessToken) return;

      if (isWishList) {
        await ApiService.delete(`/remove-product-from-wishlist/${product.id}`, config());
      } else {
        await ApiService.post(`/add-to-wishlist`, { productId: product.id }, config());
      }

      // Debounce getAllWishlistProducts
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      if (currentRouteName === "WishListScreen") {
        debounceTimer.current = setTimeout(() => {
          dispatch(getAllWishlistProducts({ config: config(), userId: session?.user?.userId }));
        }, 1000); // Wait 500ms after last click before calling
      }

    } catch (error) {
      setIsWishlist(prev => !prev); // Revert on failure
      
    }
  };

  return (
    !removeWishlist && <TouchableOpacity onPress={handleWishlistToggle}>
      <MaterialCommunityIcons
        name={isWishList ? 'heart' : 'heart-outline'}
        size={27}
        color={isWishList ? COLOURS.blue : '#555'}
      />
    </TouchableOpacity>
  );
};

export default (WishlistAction); // ✅ Prevent unnecessary re-renders

const styles = StyleSheet.create({});
