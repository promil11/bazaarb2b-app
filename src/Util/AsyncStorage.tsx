import AsyncStorage from "@react-native-async-storage/async-storage";

export const setItem = async (key: string, value: string) =>
  await AsyncStorage.setItem(key, value);
export const getItem = async (key: string) => await AsyncStorage.getItem(key);
export const removeItem = async (key: string) =>
  await AsyncStorage.removeItem(key);
export const clearStorage = async () => await AsyncStorage.clear();

export const getAccessToken = () => getItem("userToken");
export const setAccessToken = (token: string) => setItem("userToken", token);
export const removeAccessToken = () => removeItem("userToken");

export const getUserRole = () => getItem("userRole");

export const getUserRoleId = () => getItem("userRoleId");
export const removeUserRoleId = () => removeItem("userRoleId");

export const getUserId = () => getItem("user_id");
export const setUserId = (id: string) => setItem("user_id", id);
export const removeUserId = () => removeItem("user_id");

export const getExpiresIn = () => getItem("expires_in");
export const setExpiresIn = (expires_in: string) =>
  setItem("expires_in", expires_in);
export const removeExpiresIn = () => removeItem("expires_in");

export const getTokenType = () => getItem("token_type");
export const setTokenType = (token_type: string) =>
  setItem("token_type", token_type);
export const removeTokenType = () => removeItem("token_type");

export const getCart = async () => {
  const cart = await getItem("cart");
  return cart ? JSON.parse(cart) : [];
};
export const setCart = (cart: []) => setItem("cart", JSON.stringify(cart));
export const removeCart = () => removeItem("cart");
