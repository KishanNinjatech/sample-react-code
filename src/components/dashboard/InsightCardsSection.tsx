import { Box } from "@mui/material";
import InsightCards from "./InsightCards";
import { colorType } from "../../types/common";
import { dashboardSelector } from "../../store/dashboard/selector";
import { useSelector } from "react-redux";
import { DashboardState } from "../../store/dashboard/types";
import { DollarIcon } from "../Icons";

const InsightCardsSection = () => {
  const { statistics }: DashboardState = useSelector(dashboardSelector);

  const insightCardsData = Object.entries(statistics || {}).map(
    ([key, value]) => ({
      status: value.type === "more" ? "success" : "warning",
      title: key,
      dataKey: key,
      quantity: value.score || 0,
      icon: DollarIcon,
      growth: value.percentage,
      type: value.type,
    })
  );

  return (
    <Box className="grid sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
      {insightCardsData.map(
        ({ status, title, quantity, icon, dataKey, growth, type }) => (
          <InsightCards
            status={status as colorType}
            title={title}
            dataKey={dataKey}
            quantity={quantity}
            icon={icon()}
            growth={growth}
            type={type}
          />
        )
      )}
    </Box>
  );
};

export default InsightCardsSection;
