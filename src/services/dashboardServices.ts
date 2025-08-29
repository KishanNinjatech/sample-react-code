import { AxiosResponse } from "axios";
import axiosClient from "../apiClient";
import { format } from "date-fns";
import { DATE_FORMAT } from "../utils/appConstants";

export const getDashboardDataService = async (
  params: {
    startDate: Date;
    endDate: Date;
    platform: string;
    ad_account_id: null | string;
  },
  signal?: AbortSignal
): Promise<AxiosResponse> => {
  try {
    const queryString = `?days=10&startDate=${format(
      new Date(params.startDate),
      DATE_FORMAT
    )}&endDate=${format(new Date(params.endDate), DATE_FORMAT)}&platform=${
      params.platform
    }&ad_account_id=${params?.ad_account_id ?? ""}`;

    const response = await axiosClient.get(`API End Point...${queryString}`, {
      signal,
    });
    return response.data;
  } catch (error) {
    console.error("Error in getDashboardDataService:", error);
    throw error;
  }
};
