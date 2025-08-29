interface Statistic {
  score: number;
  lastScore: number;
  icon: string;
  percentage: string;
  type: string;
}

interface Statistics {
  impressions: Statistic;
  clicks: Statistic;
  all_conversions: Statistic;
  ctr: Statistic;
  spend: Statistic;
  cost_per_conversion: Statistic;
  average_cpc: Statistic;
  conversions_on_ad_spend: Statistic;
}

interface Overview {
  impressions: number;
  clicks: number;
  conversions: number;
  conversions_value: number;
}

interface ReturnOnAdSpend {
  Google: number;
  Facebook: number;
  Instagram: number;
  Tiktok: number;
}

interface CostPerClick {
  Total: number;
  Google: number;
  Facebook: number;
  Instagram: number;
  Tiktok: number;
}

interface CostPerConversion {
  [date: string]: number;
}

interface CostPerConversionData {
  Google: CostPerConversion;
  Facebook: CostPerConversion;
  Instagram: CostPerConversion;
  Tiktok: CostPerConversion;
}

interface ConversionsByDay {
  conversions_by_day_graph: {
    Google: Record<string, number>;
    Facebook: Record<string, number>;
    Instagram: Record<string, number>;
    Tiktok: Record<string, number>;
  };
  conversions_by_day_percentage: {
    Google: string;
    Facebook: string;
    Instagram: string;
    Tiktok: string;
  };
}

export interface AdvertisementChannel {
  platform: string;
  conversions: number;
  percentage: string;
}

export interface TopAdvertisementChannelByConversions {
  advertising_channels: AdvertisementChannel[];
  total: number;
}

export interface AdVisitorDevice {
  name: string;
  percentage: number;
  color: string;
  icon: React.ElementType;
}

interface InsightsData {
  impressions: number;
  clicks: number;
  conversions: number;
  conversions_value: number;
  ctr: number;
  cost_per_conversion: number;
  cost_per_unique_click: number;
  average_cpc: number;
  spend: number;
  dda_results: number;
  cpm: number;
  date_start: number;
  date_end: number;
  conversion_rate_ranking: number;
}

interface AccountApp {
  id: number;
  account_id: number;
  provider_name: string;
  provider_user_id: string;
}

export interface AdCopy {
  id: number;
  account_id: number;
  account_app_id: number;
  ad_account_id: number;
  ad_id: string;
  ad_title: string;
  status: string;
  ad_media_url: string;
  default_insights: InsightsData;
  account_app: AccountApp;
}

interface AdCopiesResponse {
  "ad-copies": AdCopy[];
  total: 0;
}
export interface DashboardState {
  statistics: Statistics;
  overview: Overview;
  return_on_ad_spend: ReturnOnAdSpend;
  cost_per_click: CostPerClick;
  cost_per_conversion: CostPerConversionData;
  conversions_by_day: ConversionsByDay;
  top_advertisement_channel_by_conversions: TopAdvertisementChannelByConversions;
  ad_visitors_across_devices: AdVisitorDevice[];
  ad_copies: AdCopiesResponse;
  overview_tooltip: string;
  top_advertisement_channel_by_conversions_tooltip: string;
  ad_visitors_across_devices_tooltip: string;
  conversions_by_day_tooltip: string;
  cost_per_click_tooltip: string;
  return_on_ad_spend_tooltip: string;
  cost_per_conversion_tooltip: string;
}

export interface DashboardDataState {
  dashboardData: DashboardState;
  isLoading: boolean;
  filter: {
    platform: string;
    startDate: Date;
    endDate: Date;
    ad_account_id: null | string;
  };
}
