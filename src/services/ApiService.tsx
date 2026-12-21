import { Platform } from 'react-native';
import { API_BaseURLs, baseURL } from '@envModule';
import { logout } from "../redux/slices/authSlice";
import { resetProduct, setBrandsChecked, setCategoryFilter } from "../redux/slices/productSlice/productSlice";
import { store } from "../redux/store";
import { baseEncryptIt } from '../Util/Utilities';

const getEffectiveApiBaseUrl = () => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const parsed = new URL(API_BaseURLs);
      const pathname = parsed.pathname.replace(/\/$/, '');
      // On web localhost, route through src/mocks/corsProxy.js (port 8085) to avoid CORS blocks
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return `http://localhost:8085${pathname}`;
      }
      // On deployed web (e.g. Render), use a same-origin relative path backed by a Render Rewrite rule
      return pathname || API_BaseURLs;
    } catch {
      return API_BaseURLs;
    }
  }
  return API_BaseURLs;
};

const ApiService = (function () {
  const getConfiguration = (options: any = {}) => {
    // Base URL is read from the .env file via @envModule — switch environments there, not here
    let appendBaseUrl =
      options && options["appendBaseUrl"] ? options["appendBaseUrl"] : true;
    const effectiveBaseUrl = getEffectiveApiBaseUrl();
    const apiUrl = appendBaseUrl
      ? effectiveBaseUrl + options["url"]
      : options["url"];
    const cache = options && options["cache"] ? options["cache"] : "no-store";
    // *GET, POST, PUT, DELETE, etc.
    const method = options && options["method"] ? options["method"] : "GET";
    const contentType =
      options && options["contentType"]
        ? options["contentType"]
        : "application/json";
    const accessToken =
      options && options["accessToken"] ? options["accessToken"] : null;
    const mode = options && options["mode"] ? options["mode"] : "cors";
    const credentials =
      options && options["credentials"]
        ? options["credentials"]
        : "same-origin";
    const redirect =
      options && options["redirect"] ? options["redirect"] : "follow";
    const referrerPolicy =
      options && options["referrerPolicy"]
        ? options["referrerPolicy"]
        : "no-referrer";
    // let body =
    //   options && options["data"]
    //     ? contentType === "application/json"
    //       ? JSON.stringify(options["data"])
    //       : options["data"]
    //     : null;
    let body =
      options && options["data"]
        ? contentType === "application/json"
          ? JSON.stringify({
            encryptedData: baseEncryptIt(JSON.stringify(options["data"])),
          }) // Convert to JSON before encryption
          : {
            encryptedData: baseEncryptIt(JSON.stringify(options["data"])),
          }
        : null;
    const headers: any = {};
    if (contentType !== "") headers["Content-Type"] = contentType;
    if (accessToken) headers["authorization"] = `${accessToken}`;
    headers['X-App-Type'] = 'ReactNative';
    headers['X-Device-Type'] = Platform.OS === "ios" ? "IOS" : "AND";

    // Origin is read from the .env file — switch environments there, not here
    headers["X-Custom-Origin"] = baseURL;

    if (options && options["x-skip-log"]) {
      headers["x-skip-log"] = String(options["x-skip-log"]);
    } else if (method === "GET") {
      headers["x-skip-log"] = "true";
    }

    return {
      apiUrl,
      method,
      cache,
      body,
      headers,
      mode,
      credentials,
      redirect,
      referrerPolicy,
    };
  };


  const apiCall = async (apiUrl: any, config: any) => {
    const skipLog = config?.headers?.["x-skip-log"] === "true";
    const res = await fetch(apiUrl, config);
    if (res.status === 401 || res.status === 403) {
      store.dispatch(logout())
      store.dispatch(setCategoryFilter(null))
      store.dispatch(setBrandsChecked(null))
      //@ts-ignore
      store.dispatch(resetProduct())
    }
    return res;
  };
  return {
    /** POST method implementation: **/
    post: async function (url: any, data: any, options?: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        data,
        method: "POST",
      });

      const { apiUrl, ...config } = configuration;
      const res = await apiCall(apiUrl, config);
      return res;
    },

    /** GET method implementation: **/
    get: async function (url: any, formData?: any, options?: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        data: formData,
        method: "GET",
      });

      //@ts-ignore
      const { apiUrl, data, body, ...config } = configuration;
      return await apiCall(apiUrl, config);
    },

    /** PUT method implementation: **/
    put: async function (url: any, data: any, options: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        data,
        method: "PUT",
      });
      const { apiUrl, ...config } = configuration;
      return await apiCall(apiUrl, config);
    },

    /** PATCH method implementation: **/
    patch: async function (url: any, data: any, options: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        data,
        method: "PATCH",
      });
      const { apiUrl, ...config } = configuration;
      return await apiCall(apiUrl, config);
    },

    /** DELETE method implementation: **/
    delete: async function (url: any, options?: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        method: "DELETE",
      });
      //@ts-ignore
      const { apiUrl, data, ...config } = configuration;
      return await apiCall(apiUrl, config);
    },

    /** DOWNLOAD method implementation: **/
    download: async function (url: any, options: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        method: "DOWNLOAD",
      });
      const { apiUrl, ...config } = configuration;
      return await apiCall(apiUrl, config);
    },

    /** UPLOAD method implementation: **/
    upload: async function (url: any, data: any, options: any) {
      const configuration = getConfiguration({
        ...options,
        url,
        data,
        method: "POST",
      });
      const { apiUrl, headers, ...config } = configuration;
      delete headers["Content-Type"];
      const requestOptions = {
        method: options && options.method ? options.method : "POST",
        headers: {
          ...headers, // Include Authorization if available
        },
        body: data,
        redirect: "follow",
      };
      return await apiCall(apiUrl, requestOptions);
    },
  };
})();

export default ApiService;
