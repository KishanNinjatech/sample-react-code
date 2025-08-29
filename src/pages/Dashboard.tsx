import { Box, Typography } from "@mui/material";
import OverviewSection from "../components/dashboard/overviewSection";
import ReturnAndCostSection from "../components/dashboard/returnAndCostSection";
import CostPerConversionSection from "../components/dashboard/costPerConversionSection";
import ConversionsByDaySection from "../components/dashboard/conversionsByDaySection";
import ChannelAndAdVisitorsSection from "../components/dashboard/channelAndAdVisitorsSection";
import AdCopiesSection from "../components/dashboard/adCopiesSection";
import InsightsSection from "../components/dashboard/insightsSection";
import { useSelector } from "react-redux";
import {
  dashboardFilterSelector,
  dashboardLoadingSelector,
} from "../store/dashboard/selector";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { DashboardSagaAction } from "../store/dashboard/sagas";
import SkeletonLoader from "../components/common/SkeletonLoader";
import { useForm } from "react-hook-form";
import { DashboardReducerAction } from "../store/dashboard/slice";
import DateRangePicker from "../components/common/DateRangePicker";
import SocialsHeader from "../components/common/SocialsHeader";
import { CampaignsSagaAction } from "../store/campaigns/sagas";
import {
  adsAccountListSelector,
  isAdsAccountLoadingSelector,
} from "../store/campaigns/selector";
import ReusableDropdown from "../components/common/ReusableDropdown";

const Dashboard = () => {
  const dispatch = useDispatch();
  const dashboardFilters = useSelector(dashboardFilterSelector);
  const isLoading = useSelector(dashboardLoadingSelector);
  const filterDashboard = useSelector(dashboardFilterSelector);
  const adsAccountListData = useSelector(adsAccountListSelector);
  const isAdsAccountLoading = useSelector(isAdsAccountLoadingSelector);

  const { control, watch } = useForm({
    defaultValues: {
      date_range: {
        startDate: filterDashboard?.startDate,
        endDate: filterDashboard?.endDate,
      },
    },
  });

  const selectedRange = watch("date_range");

  useEffect(() => {
    dispatch(CampaignsSagaAction.getAdsAccountsSaga());
  }, []);

  useEffect(() => {
    if (selectedRange.startDate && selectedRange.endDate) {
      dispatch(
        DashboardReducerAction.setFilter({
          ...filterDashboard,
          startDate: selectedRange.startDate,
          endDate: selectedRange.endDate,
        })
      );
    }
  }, [selectedRange, dispatch]);

  useEffect(() => {
    if (
      dashboardFilters?.startDate &&
      dashboardFilters?.endDate &&
      dashboardFilters?.platform
    ) {
      dispatch(
        DashboardSagaAction.getDashboardDataSaga({
          startDate: dashboardFilters.startDate,
          endDate: dashboardFilters.endDate,
          platform: dashboardFilters.platform,
          ad_account_id: dashboardFilters?.ad_account_id,
        })
      );
    }
  }, [
    dashboardFilters?.startDate,
    dashboardFilters?.endDate,
    dashboardFilters?.platform,
    dashboardFilters?.ad_account_id,
  ]);

  const formatDropDownAdsOptions = adsAccountListData?.map((ads: any) => ({
    name: ads?.name,
    id: ads?.id,
    platform: ads?.provider_name === "facebook" ? "meta" : ads?.provider_name,
  }));

  const handleSelect = async (id: string | number | null) => {
    dispatch(
      DashboardReducerAction.setFilter({
        ...filterDashboard,
        ad_account_id: id,
      })
    );
  };

  return (
    <Box className="flex-column gap-5 sm:mt-0 mt-[72px]">
      <Box className="!border !border-primary-blue-100 p-5 !rounded-[12px] bg-white flex justify-between items-center gap-5 lg:gap-0">
        <SocialsHeader />
        <Box className="flex gap-3 items-end w-fit">
          <Box className="min-w-fit">
            <ReusableDropdown
              options={formatDropDownAdsOptions}
              selectedId={filterDashboard?.ad_account_id}
              loading={isAdsAccountLoading}
              onSelect={handleSelect}
              label="Search Ads Accounts..."
              SelectLabel="Select Ads Account"
              groupBy={(option) => option.platform}
            />
          </Box>
          <Box className="w-[16rem]">
            <DateRangePicker control={control} name="date_range" />
          </Box>
        </Box>
      </Box>
      {isLoading ? (
        <SkeletonLoader
          variant="grid"
          count={8}
          className="grid sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
        />
      ) : (
        <InsightsSection />
      )}
      {isLoading ? (
        <SkeletonLoader variant="chart" height={327} />
      ) : (
        <OverviewSection />
      )}
      {isLoading ? (
        <Box className="flex flex-col lg:flex-row">
          <SkeletonLoader variant="card" height={470} />
          <SkeletonLoader variant="card" height={470} />
        </Box>
      ) : (
        <ReturnAndCostSection />
      )}
      {isLoading ? (
        <SkeletonLoader variant="chart" height={541} />
      ) : (
        <CostPerConversionSection />
      )}
      {isLoading ? (
        <SkeletonLoader variant="chart" height={541} />
      ) : (
        <ConversionsByDaySection />
      )}
      {isLoading ? (
        <Box className="flex flex-col lg:flex-row">
          <SkeletonLoader variant="card" height={400} />
          <SkeletonLoader variant="card" height={400} />
        </Box>
      ) : (
        <ChannelAndAdVisitorsSection />
      )}
      {isLoading ? (
        <SkeletonLoader variant="chart" height={670} />
      ) : (
        <AdCopiesSection />
      )}
    </Box>
  );
};

export default Dashboard;
