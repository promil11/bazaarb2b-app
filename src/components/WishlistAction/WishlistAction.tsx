import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import { getAllWishlistProducts } from '../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../redux/store';
import ApiService from '../../services/ApiService';

const HeartSvg = ({
  filled,
  size,
  color,
}: {
  filled: boolean;
  size: number;
  color: string;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={filled ? 1.4 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const WishlistAction = ({ product, currentRouteName, removeWishlist = false, size = 22, style }: any) => {
  const session = useSelector((state: RootState) => state?.auth?.session);
  const isInWishlistStore = useSelector((state: RootState) =>
    Array.isArray(state?.product?.wishlistProduct)
      ? state.product.wishlistProduct.some((w: any) => w?.id == product?.id)
      : false,
  );
  const dispatch: AppDispatch = useDispatch();
  // On WishlistScreen all items are already wishlisted — skip the per-item API check
  const onWishlistScreen = currentRouteName === 'WishListScreen';
  const [isWishList, setIsWishlist] = useState<boolean>(
    Boolean(onWishlistScreen || isInWishlistStore),
  );
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const config = useCallback(() => ({
    accessToken: session?.user?.accessToken,
    'x-skip-log': true,
  }), [session]);

  useEffect(() => {
    if (isInWishlistStore) {
      setIsWishlist(true);
    }
  }, [isInWishlistStore]);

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
        setIsWishlist(!!data?.data);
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
        }, 1000);
      }

    } catch (error) {
      setIsWishlist(prev => !prev); // Revert on failure
    }
  };

  return (
    !removeWishlist && (
      <TouchableOpacity
        onPress={handleWishlistToggle}
        style={[styles.touchWrap, style]}
        activeOpacity={0.75}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <HeartSvg
          filled={isWishList}
          size={size}
          color={isWishList ? '#E11D48' : '#64748B'}
        />
      </TouchableOpacity>
    )
  );
};

export default WishlistAction;

const styles = StyleSheet.create({
  touchWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
