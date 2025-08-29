import { Box } from "@mui/material";
import SectionHeader from "../SectionHeader";
import TopAdvertisingChannels from "./topAdvertisingChannels";
import AdVisitorDevices from "./adVisitorDevices";
import { DashboardState } from "../../../store/dashboard/types";
import { useSelector } from "react-redux";
import { dashboardSelector } from "../../../store/dashboard/selector";

const ChannelAndAdVisitorsSection = () => {
  const {
    top_advertisement_channel_by_conversions_tooltip,
    ad_visitors_across_devices_tooltip,
  }: DashboardState = useSelector(dashboardSelector);
  return (
    <Box className="flex-column lg:flex-row gap-5 w-full">
      <Box className="bg-white rounded-xl border border-primary-blue-100 lg:w-[50%]">
        <SectionHeader
          title="Top Advertising channel by Conversions"
          tooltipContent={top_advertisement_channel_by_conversions_tooltip}
        />
        <TopAdvertisingChannels />
      </Box>
      <Box className="bg-white rounded-xl border border-primary-blue-100 lg:w-[50%]">
        <SectionHeader
          title="Ad Visitors across Devices"
          tooltipContent={ad_visitors_across_devices_tooltip}
        />
        <AdVisitorDevices />
      </Box>
    </Box>
  );
};

export default ChannelAndAdVisitorsSection;
