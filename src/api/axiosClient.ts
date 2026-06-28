import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor tự động tiêm JWT Token vào Header của các request
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor xử lý response chung (bắt lỗi 404, 500...)
axiosClient.interceptors.response.use(
  (response) => {
    return response.data.data;  
  },
  (error) => {
    console.error('API Error:', error);
    // Nếu token bị hết hạn hoặc không hợp lệ từ backend, tự động logout hoặc xử lý tương ứng
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Có thể tùy chọn xóa localStorage ở đây nếu muốn đá ra ngoài
      // localStorage.removeItem('token');
      // localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;