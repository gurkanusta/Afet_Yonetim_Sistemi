import axios, { type AxiosRequestConfig, type AxiosError } from "axios";
import toast from "react-hot-toast";
import { storage } from "@/utils/storage";
import { STORAGE_KEYS } from "@/utils/constants";
import type { ApiError, ApiResponse } from "@/types/api";
import { handleMockRequest, isMockMode } from "./mockAdapter";

// Tek bir HTTP istemci — tüm service'ler buradan geçer. Mock modu burada
// soyutlanır, böylece backend bağlanırken hiçbir service kodu değişmez.

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

const axiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// İstek interceptor'u: localStorage'daki token'ı her isteğe ekler.
// Zustand persist {state, version} sarmalayıcısı kullandığı için state.token üzerinden okunur.
axiosInstance.interceptors.request.use((config) => {
  const persisted = storage.get<{ state?: { token?: string | null } }>(
    STORAGE_KEYS.AUTH,
    {},
  );
  const token = persisted.state?.token;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Yanıt interceptor'u: 401/403/500 için brief'te istenen kullanıcı dostu mesajlar.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; detail?: string }>) => {
    const status = error.response?.status ?? 0;
    const message = error.response?.data?.detail ?? error.response?.data?.message;
    if (status === 401) {
      toast.error("Oturumunuz sona erdi. Lütfen tekrar giriş yapın.");
      storage.remove(STORAGE_KEYS.AUTH);
      if (typeof window !== "undefined") window.location.href = "/login";
    } else if (status === 403) {
      toast.error("Bu işlem için yetkiniz bulunmuyor.");
    } else if (status >= 500) {
      toast.error("Sunucu hatası. Lütfen birazdan tekrar deneyin.");
    } else if (!error.response) {
      toast.error("Bağlantı hatası. İnternetinizi kontrol edin.");
    } else if (message) {
      toast.error(message);
    }
    const apiErr: ApiError = { status, message: message ?? "Bilinmeyen hata" };
    return Promise.reject(apiErr);
  },
);

export interface RequestArgs<TBody = unknown> {
  url: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: TBody;
  params?: Record<string, string | number | boolean | undefined>;
  silent?: boolean;
}

/**
 * Service'lerin çağırdığı tek giriş noktası. Mock modunda bu fonksiyon
 * mockAdapter'a düşer ve aynı tip cevabı döner.
 */
export async function request<TResult, TBody = unknown>(
  args: RequestArgs<TBody>,
): Promise<TResult> {
  if (isMockMode()) {
    return handleMockRequest<TResult, TBody>(args);
  }
  const config: AxiosRequestConfig = {
    url: args.url,
    method: args.method ?? "GET",
    data: args.body,
    params: args.params,
  };
  const res = await axiosInstance.request<TResult>(config);
  // Backend returns data directly, no wrapper
  return res.data;
}

export { axiosInstance };
