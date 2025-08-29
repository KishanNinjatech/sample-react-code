import { colorType } from "./common";

export type InsightDataProps = {
  title: string;
  amount: string;
};

export type AdInsightModalProps = {
  isAdInsightModalOpen: boolean;
  handleModalClose: () => void;
  isAdInsightAdDetailsId: string | null;
  title: string;
  image: string;
  platform: string[];
  selectedMetrics?: string[];
};

export type InsightCardsProps = {
  title: string;
  dataKey: string;
  quantity: number;
  icon: React.ReactElement;
  growth: string;
  status: colorType;
  type: "" | "less" | "more";
};

export type AddMetricsModalProps = {
  isAddMetricsModalOpen: boolean;
  handleModalClose: () => void;
  isAdInsightAdDetailsId: string | null;
};
