import { Box, Typography } from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import SectionHeader from "../../SectionHeader";
import { useSelector } from "react-redux";
import { dashboardSelector } from "../../../../store/dashboard/selector";
import { DashboardState } from "../../../../store/dashboard/types";
import millify from "millify";

// Define colors for each platform
const platformColors: Record<string, string> = {
  Google: "#F4B400",
  Facebook: "#3B5998",
  Instagram: "#C13584",
  Tiktok: "#69C9D0",
};

// Format the API response into an array for Recharts
const formatROASData = (data: Record<string, number>) => {
  return Object.entries(data).map(([platform, value]) => ({
    platform,
    ROAS: value,
    color: platformColors[platform] || "#8884d8", // fallback color
  }));
};

const AdSpentReturn = () => {
  const { return_on_ad_spend, return_on_ad_spend_tooltip }: DashboardState =
    useSelector(dashboardSelector);

  const adSpentReturnData = formatROASData(
    Object.entries(return_on_ad_spend || {}).reduce((acc, [key, value]) => {
      if (typeof value === "number") acc[key] = value;
      return acc;
    }, {} as Record<string, number>)
  );

  // 🔸 Custom legend to show below the chart, responsive layout
  const renderLegend = () => (
    <Box className="flex flex-wrap justify-center gap-4 px-4">
      {adSpentReturnData.map((entry, index) => (
        <Box key={index} className="flex items-center gap-2">
          <Box
            sx={{
              width: 12,
              height: 12,
              backgroundColor: entry.color,
              borderRadius: "50%",
            }}
          />
          <Typography
            variant="body2"
            sx={{ textTransform: "capitalize", fontSize: "0.875rem" }}
          >
            {entry.platform}
          </Typography>
        </Box>
      ))}
    </Box>
  );

  return (
    <Box className="bg-white rounded-xl border border-primary-blue-100 w-full">
      <SectionHeader
        title="Return on Ad Spend (Conversions on Ad Spend)"
        tooltipContent={return_on_ad_spend_tooltip}
      />
      <Box className="p-10 pl-0 !w-full !h-[500px] md:!h-[650px] xl:!h-[400px] border-t border-t-primary-blue-100">
        <ResponsiveContainer minWidth={200}>
          <BarChart data={adSpentReturnData} barGap={20} barCategoryGap={40}>
            <CartesianGrid stroke="#E9ECF2" vertical={false} />
            <XAxis
              dataKey="platform"
              tick={{ fill: "#666" }}
              stroke="#E9ECF2"
              label={{
                value: "Platform",
                position: "insideBottom",
                offset: -20,
              }}
            />
            <YAxis
              tick={{ fill: "#666" }}
              stroke="#E9ECF2"
              label={{
                value: "ROAS",
                angle: -90,
                position: "insideLeft",
                offset: 10,
              }}
            />
            <Tooltip formatter={(value) => Number(value).toFixed(2)} />
            <Bar
              dataKey="ROAS"
              barSize={50}
              radius={[5, 5, 0, 0]}
              label={{
                position: "top",
                formatter: (value: number) => Number(value)?.toFixed(2),
                fill: "#333",
                fontSize: 12,
              }}
            >
              {adSpentReturnData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        {/* ✅ Custom Legend Outside Chart */}
        {renderLegend()}
      </Box>
    </Box>
  );
};

export default AdSpentReturn;
