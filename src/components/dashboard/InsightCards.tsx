import { Box, Typography } from "@mui/material";
import React from "react";
import {
  GrowthChartSmallGreenIcon,
  GrowthChartSmallYellowIcon,
} from "../Icons";
import CustomChip from "../common/CustomChip";
import { InsightCardsProps } from "../../types/dashboardTypes";
import MillifiedValue from "../common/MillifiedValue";
import { METRICS_NAME } from "../../utils/appConstants";

const InsightCards = ({
  title,
  dataKey,
  quantity,
  icon,
  growth,
  status,
  type,
}: InsightCardsProps) => {
  const getIcons = () => {
    switch (status) {
      case "success":
        return <GrowthChartSmallGreenIcon />;
      case "warning":
        return <GrowthChartSmallYellowIcon />;
      default:
        break;
    }
  };
  return (
    <Box className="p-5 flex-column gap-[5px]  border-r border-r-primary-blue-100 border-t border-t-primary-blue-100">
      <Box className="flex-between-center">
        <Box className="flex-column gap-1 min-w-">
          <Typography className="!text-lg text-primary-blue-800 text-balance">
            {METRICS_NAME[title] || title}
          </Typography>
          <Typography className="!font-bold !text-[32px] text-primary-blue-950">
            <MillifiedValue value={quantity} dataKey={dataKey} />
          </Typography>
        </Box>
        {/* <Box className="min-h-[72px] min-w-[72px] flex-center rounded-full bg-primary-blue-50 border border-primary-blue-200">
          {icon}
        </Box> */}
      </Box>
      {!!type ? (
        <Box className="flex gap-1.5 items-center">
          <CustomChip color={status} label={growth} icon={getIcons()} />
          <Typography className="!font-medium !text-xs text-primary-blue-800">
            Vs Previous
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
};

export default InsightCards;
