export interface ReportRange {
  start: string; // ISO tarih
  end: string;
}

export interface CategoryCount {
  label: string;
  count: number;
}

export interface ReportSummary {
  range: ReportRange;
  total: number;
  byCategory: CategoryCount[];
  byUrgency: CategoryCount[];
  verifiedRatio: number; // 0-1 arası
  resolvedRatio: number;
}

export interface SystemSettings {
  trustScoreMinVisible: number; // Bu skor altındaki ihbarlar haritada gizlenir
  trustScoreVerifyBoost: number; // Doğrulama puan artışı
  trustScoreFakePenalty: number; // Sahte ihbar puan düşüşü
  gpsToleranceKm: number;
  smsProvider: "turkcell" | "vodafone" | "turk_telekom" | "generic";
  edevletEnabled: boolean;
}
