export function parseApiError(error, fallback = "Có lỗi xảy ra, vui lòng thử lại!") {
  const data = error?.response?.data;
  if (!data) {
    return {
      message: error?.message === "Network Error"
        ? "Không thể kết nối đến máy chủ Backend. Vui lòng kiểm tra service đang chạy!"
        : fallback,
      fieldErrors: {}
    };
  }
  return {
    message: data.message || fallback,
    fieldErrors: data.errors && typeof data.errors === "object" ? data.errors : {}
  };
}
