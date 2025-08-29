import { Box, TableCell, TableRow } from "@mui/material";
import { CampaignsSagaAction } from "../store/campaigns/sagas";
import { useSelector, useDispatch } from "react-redux";
import {
  insightFilterSelector,
  insightsSelector,
  isCampaignsLoadingSelector,
} from "../store/campaigns/selector";
import { useState, useEffect, useCallback } from "react";
import { TableVirtuoso } from "react-virtuoso";
import VirtuosoTableComponents from "../components/table/AllTableComponents";
import CustomChip from "../components/common/CustomChip";
import { colorType } from "../types/common";
import InsightsHeader from "../components/Insights/InsightsHeader";
import { formatMetricData, METRICS_NAME } from "../utils/appConstants";
import { CampaignsReducerAction } from "../store/campaigns/slice";

const TableComponents = VirtuosoTableComponents({});

const STATIC_HEADERS = [
  { key: "name", width: 400, label: "Name" },
  { key: "total_clicks", width: 100, metricKey: "clicks" },
  { key: "total_impressions", width: 130, metricKey: "impressions" },
  { key: "total_conversions", width: 140, metricKey: "conversions" },
  { key: "total_spend", width: 100, metricKey: "spend" },
  { key: "total_cost_micros", width: 140, metricKey: "cost_micros" },
  { key: "total_interactions", width: 140, metricKey: "interactions" },
  { key: "total_all_conversions", width: 160, metricKey: "all_conversions" },
  { key: "total_views", width: 100, metricKey: "views" },
  { key: "total_roas", width: 100, metricKey: "roas" },
  { key: "total_ctr", width: 80, metricKey: "ctr" },
  { key: "total_average_cpc", width: 100, metricKey: "average_cpc" },
  { key: "total_average_cpe", width: 100, metricKey: "average_cpe" },
  { key: "total_average_cpm", width: 100, metricKey: "average_cpm" },
  { key: "total_average_cpv", width: 100, metricKey: "average_cpv" },
];

const Insights = () => {
  const dispatch = useDispatch();
  const insightFilter = useSelector(insightFilterSelector);
  const insightsList = useSelector(insightsSelector);
  const isCampaignsLoading = useSelector(isCampaignsLoadingSelector);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  } | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const loadInsights = (
    page: number,
    sortColumn?: string,
    sortDirection?: "asc" | "desc",
    shouldClear = false
  ) => {
    if (shouldClear) {
      dispatch(
        CampaignsReducerAction.setInsights({
          last_page: 0,
          per_page: 0,
          current_page: 0,
          total: 0,
          data: [],
        })
      );
    }
    dispatch(
      CampaignsSagaAction.getInsights({
        source: insightFilter.dataSource,
        start_date: insightFilter.startDate,
        end_date: insightFilter.endDate,
        search: insightFilter.search,
        page,
        group_by: insightFilter.group_by,
        limit: 50,
        status: insightFilter.status,
        ad_account_id: insightFilter.ad_account_id,
        sort_column: sortColumn,
        sort_direction: sortDirection,
      })
    );
  };

  useEffect(() => {
    setCurrentPage(1);
    loadInsights(1, sortConfig?.key, sortConfig?.direction, true);
  }, [
    insightFilter.dataSource,
    insightFilter.startDate,
    insightFilter.endDate,
    insightFilter.search,
    insightFilter.group_by,
    insightFilter.status,
    insightFilter.ad_account_id,
    sortConfig?.key,
    sortConfig?.direction,
  ]);

  useEffect(() => {
    if (insightsList?.current_page && insightsList?.last_page) {
      setHasMore(insightsList.current_page < insightsList.last_page);
    }
  }, [insightsList]);

  const onLoadMore = () => {
    if (hasMore && !isCampaignsLoading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadInsights(nextPage, sortConfig?.key, sortConfig?.direction);
    }
  };

  const getCustomChipStatus = (status: string) => {
    let statusString = status?.toString()?.toLowerCase() || "";
    if (statusString === "active") return "success";
    if (statusString === "paused") return "info";
    return undefined;
  };

  const tableHeaders = insightsList?.data?.length
    ? (() => {
        const keys = Object.keys(insightsList.data[0]);
        const idx = keys.indexOf("name");
        if (idx > -1) {
          keys.splice(idx, 1);
          keys.unshift("name");
        }
        return keys;
      })()
    : [];

  const handleSort = (key: string) => {
    if (key === "name") return;

    setSortConfig((prev) => {
      let direction: "asc" | "desc" = "asc";
      if (prev?.key === key && prev.direction === "asc") direction = "desc";
      else if (prev?.key === key && prev.direction === "desc")
        direction = "asc";

      setCurrentPage(1);
      loadInsights(1, key, direction, true);

      return { key, direction };
    });
  };

  const CustomTableRows = ({ row }: { row: any; rowId: number }) => (
    <>
      {STATIC_HEADERS.map(({ key, metricKey, width }) => {
        let content;
        if (key === "name") {
          content = row[key];
        } else if (key === "status") {
          content = (
            <CustomChip
              color={getCustomChipStatus(row[key]) as colorType}
              label={row[key]}
            />
          );
        } else {
          content = formatMetricData(key, row[key]);
        }

        return (
          <TableCell
            key={key}
            className="!border border-primary-black-50"
            style={{
              width,
              maxWidth: width,
              whiteSpace: "normal",
              wordBreak: "break-word",
              overflowWrap: "break-word",
            }}
          >
            {content}
          </TableCell>
        );
      })}
    </>
  );

  const tblContext = {
    isFetching: isCampaignsLoading,
    isUninitialized: false,
    currentRowCount: insightsList?.data?.length,
    totalRecords: insightsList?.total ?? 0,
    tableCellCount: tableHeaders.length,
  };

  const fixedHeaderContent = useCallback(
    () => (
      <TableRow className="bg-white">
        {STATIC_HEADERS.map(({ key, label, metricKey, width }) => (
          <TableCell
            key={key}
            onClick={() => handleSort(key)}
            className={`!border !border-primary-black-50 !text-primary-black-600 !font-normal ${
              key !== "name" ? "cursor-pointer hover:bg-gray-100" : ""
            }`}
            style={{
              width: width,
              maxWidth: width,
              whiteSpace: "normal",
              wordBreak: "break-word",
              overflowWrap: "break-word",
            }}
          >
            {label ? label : METRICS_NAME[metricKey ?? ""]}
            {sortConfig?.key === key && (
              <span>{sortConfig.direction === "asc" ? " ▲" : " ▼"}</span>
            )}
          </TableCell>
        ))}
      </TableRow>
    ),
    [sortConfig]
  );
  return (
    <Box className="flex justify-center">
      <Box className="w-full flex-column outline-none rounded-[20px]">
        <Box className="bg-white">
          <InsightsHeader />
        </Box>

        <Box className="rounded-xl pb-5 no-scrollbar">
          {!isCampaignsLoading && insightsList.data.length === 0 ? (
            <Box
              textAlign="center"
              py={2}
              className="!border-t !border-primary-black-50 min-h-24 flex justify-center items-center"
            >
              <span>No Records Found</span>
            </Box>
          ) : (
            <>
              <Box height={"70vh"} width="100%" marginBottom={2}>
                <TableVirtuoso
                  context={tblContext}
                  data={insightsList.data}
                  components={TableComponents}
                  fixedHeaderContent={fixedHeaderContent}
                  fixedFooterContent={() => <></>}
                  itemContent={(rowIndex) => (
                    <CustomTableRows
                      rowId={rowIndex}
                      row={insightsList.data[rowIndex]}
                    />
                  )}
                  endReached={onLoadMore}
                  className="no-scrollbar"
                />
              </Box>
              <Box
                height={"30px"}
                width="100%"
                className="bg-white flex items-center justify-end text-sm text-gray-600 p-4"
              >
                Showing {insightsList?.data?.length} of {insightsList?.total}{" "}
                insights
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Insights;
