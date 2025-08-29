import { Box, IconButton, TableCell, TableRow } from "@mui/material";
import CampaignHeader from "../components/campaign/CampaignHeader";
import { columns } from "../components/campaign/CampaignTableColumnHeaders";
import { CampaignsSagaAction } from "../store/campaigns/sagas";
import { CampaignsReducerAction } from "../store/campaigns/slice";
import { useSelector } from "react-redux";
import {
  campaignsFilterSelector,
  campaignsSelector,
  campaignsSkipSelector,
  isCampaignsLoadingSelector,
} from "../store/campaigns/selector";
import { useState, useEffect, useCallback } from "react";
import { TableVirtuoso } from "react-virtuoso";
import { useDispatch } from "react-redux";
import VirtuosoTableComponents from "../components/table/AllTableComponents";
import CustomChip from "../components/common/CustomChip";
import { colorType } from "../types/common";
import routeConstants from "../utils/routeConstants";
import { useNavigate } from "react-router-dom";
import { EyeIconForTable } from "../components/Icons";

const TableComponents = VirtuosoTableComponents({});
const Campaigns = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const campaignsFilter = useSelector(campaignsFilterSelector);
  const campaignsSkip = useSelector(campaignsSkipSelector);
  const [hasMore, setHasMore] = useState(true);

  const campaignList = useSelector(campaignsSelector);
  const isCampaignsLoading = useSelector(isCampaignsLoadingSelector);

  useEffect(() => {
    dispatch(CampaignsReducerAction.setCampaignSkip(0));
    dispatch(CampaignsReducerAction.setCampaigns({ data: [], total: 0 }));
    dispatch(
      CampaignsSagaAction.getCampaigns({
        source: campaignsFilter.dataSource,
        start_date: campaignsFilter.startDate,
        end_date: campaignsFilter.endDate,
        search: campaignsFilter.search,
        skip: campaignsSkip,
        limit: 50,
        status: campaignsFilter.status,
        ad_account_id: campaignsFilter.ad_account_id,
      })
    );
  }, [campaignsFilter]);

  useEffect(() => {
    setHasMore(campaignList.data.length < campaignList.total);
  }, [campaignList]);

  const onLoadMore = () => {
    if (hasMore) {
      dispatch(CampaignsReducerAction.setCampaignSkip(campaignsSkip + 50));
      dispatch(
        CampaignsSagaAction.getCampaigns({
          source: campaignsFilter.dataSource,
          start_date: campaignsFilter.startDate,
          end_date: campaignsFilter.endDate,
          skip: campaignsSkip + 50,
          limit: 50,
          search: campaignsFilter.search,
          status: campaignsFilter.status,
          ad_account_id: campaignsFilter.ad_account_id,
        })
      );
    }
  };

  const getCustomChipStatus = (status: string) => {
    let statusString = status?.toString()?.toLowerCase() || "";
    if (statusString === "active") return "success";
    else if (statusString === "paused") return "info";
  };

  const NavigateToCampaingDetails = (id: number) => {
    navigate(routeConstants.campaignDetails + `/${id}`);
  };
  const CustomTableRows = ({ row, rowId }: { row: any; rowId: number }) => {
    return (
      <>
        {columns.map((column, columnIndex) => {
          const cellValue = row[column.field];
          const content = column.renderCell ? (
            column.renderCell(column.field === "id" ? rowId : cellValue)
          ) : column.field === "status" ? (
            <CustomChip
              color={getCustomChipStatus(cellValue) as colorType}
              label={cellValue}
            />
          ) : column.field === "action" ? (
            <IconButton
              className="w-10 h-10 !p-0 !m-0 !rounded-lg !bg-primary-blue-50"
              sx={{ border: "3px solid #E9ECF2" }}
              onClick={() => NavigateToCampaingDetails(row?.id)}
            >
              {EyeIconForTable}
            </IconButton>
          ) : (
            cellValue
          );

          return (
            <TableCell
              key={columnIndex}
              className="!border border-primary-black-50"
            >
              <div className="!p-0">{content}</div>
            </TableCell>
          );
        })}
      </>
    );
  };

  const tblContext = {
    isFetching: isCampaignsLoading,
    isUninitialized: false,
    currentRowCount: campaignList?.data?.length,
    totalRecords: campaignList?.total ?? 0,
    tableCellCount: columns.length,
  };

  // Fixed header content for the table
  const fixedHeaderContent = useCallback(
    () => (
      <TableRow className="bg-white">
        {columns.map((col) => (
          <TableCell
            key={col.field}
            className="!border !border-primary-black-50 !text-primary-black-600 !font-normal"
            style={{ width: col.width }}
          >
            {col.headerName}
          </TableCell>
        ))}
      </TableRow>
    ),
    []
  );

  return (
    <Box className="flex justify-center">
      <Box className="w-full flex-column outline-none rounded-[20px]">
        <Box className="bg-white">
          <CampaignHeader />
        </Box>

        <Box className="rounded-xl pb-5 no-scrollbar">
          {!isCampaignsLoading && campaignList.data.length === 0 ? (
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
                  data={campaignList.data}
                  components={TableComponents}
                  fixedHeaderContent={fixedHeaderContent}
                  fixedFooterContent={() => <></>}
                  itemContent={(row) => {
                    return (
                      <CustomTableRows
                        rowId={row}
                        row={campaignList.data[row]}
                      />
                    );
                  }}
                  endReached={onLoadMore}
                  className="no-scrollbar"
                />
              </Box>
              <Box
                height={"30px"}
                width="100%"
                className="bg-white flex items-center justify-end text-sm text-gray-600 p-4"
              >
                Showing {campaignList?.data?.length} of {campaignList?.total}{" "}
                campaigns
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Campaigns;
