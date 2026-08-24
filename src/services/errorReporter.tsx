import ApiService from "./ApiService";

const reportError = async ({
  errorMessage,
  errorStack,
  errorSource = "frontend",
  endpoint,
  method,
  statusCode,
  componentName,
  requestBody,
  accessToken,
}: any) => {
  try {
    if (!accessToken) return;
    const config = { accessToken, "x-skip-log": "true" };
    await ApiService.post(
      "/error-log",
      {
        errorMessage:
          typeof errorMessage === "string"
            ? errorMessage
            : String(errorMessage),
        errorStack: errorStack || null,
        errorSource,
        endpoint: endpoint,
        method: method || null,
        statusCode: statusCode || null,
        componentName: componentName || null,
        requestBody: requestBody || null,
      },
      config
    );
  } catch (_) {
    // silently fail
  }
};

export default reportError;
