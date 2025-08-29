import { Box, Typography, Tooltip } from "@mui/material";
import React from "react";
import { InfoIcon } from "../Icons";

interface SectionHeaderProps {
  title: string;
  withoutInfo?: boolean;
  tooltipContent?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  withoutInfo = false,
  tooltipContent = "",
}) => {
  return (
    <Box className="flex-between-center gap-5 p-5">
      <Typography className="!text-md !font-medium">{title}</Typography>
      {!withoutInfo && (
        <Tooltip title={tooltipContent} placement="left-start" arrow>
          <Box className="w-[35px] h-[35px] border border-primary-blue-100 bg-primary-blue-50 flex-center rounded-md cursor-pointer">
            {InfoIcon}
          </Box>
        </Tooltip>
      )}
    </Box>
  );
};

export default SectionHeader;
