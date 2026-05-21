import { request } from "./apiClient";
import type {
  AuthResponse,
  OtpVerifyPayload,
  RegisterPayload,
  SmsLoginPayload,
} from "@/types/auth";

export const authService = {
  requestSmsOtp(payload: SmsLoginPayload): Promise<{ sent: boolean }> {
    return request({ url: "/auth/sms/request", method: "POST", body: payload });
  },
  verifySmsOtp(payload: OtpVerifyPayload): Promise<AuthResponse> {
    return request({ url: "/auth/sms/verify", method: "POST", body: payload });
  },
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return request({ url: "/auth/register", method: "POST", body: payload });
  },
  exchangeEdevletCode(code: string): Promise<AuthResponse> {
    return request({ url: "/auth/edevlet/exchange", method: "POST", body: { code } });
  },
  logout(): Promise<{ ok: true }> {
    return request({ url: "/auth/logout", method: "POST" });
  },
};
