import {
  Box,
  Button,
  CircularProgress,
  Modal,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { AddWithBoxIcon } from "../Icons";
import { SocialIconGroup } from "../common/SocialsHeader";
import { AdInsightModalProps } from "../../types/dashboardTypes";
import AddMetricsModal from "./AddMetricsModal";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AdCopiesSagaAction } from "../../store/adcopies/sagas";
import { useSelector } from "react-redux";
import {
  adCopiesDetailsSelector,
  isAdCopiesDetailsLoadingSelector,
} from "../../store/adcopies/selector";
import { AdCopyDetail } from "../../store/adcopies/types";
import { AdCopiesReducerAction } from "../../store/adcopies/slice";
import {
  formatMetricData,
  METRIC_SYMBOLS,
  METRICS_NAME,
} from "../../utils/appConstants";
import MediaSlider from "../common/MediaSlider";

const AdInsightModal = ({
  isAdInsightModalOpen,
  handleModalClose,
  isAdInsightAdDetailsId,
  title,
  image,
  platform,
  selectedMetrics = [],
}: AdInsightModalProps) => {
  const dispatch = useDispatch();
  const [isAddMetricsModalOpen, setIsAddMetricsModalOpen] =
    useState<boolean>(false);
  const handleMetricsModalClose = () => setIsAddMetricsModalOpen(false);
  const adCopiesDetails: AdCopyDetail = useSelector(adCopiesDetailsSelector);
  const isLoading: boolean = useSelector(isAdCopiesDetailsLoadingSelector);

  const entries = Object.entries(adCopiesDetails?.ad_detail_insights || {});

  useEffect(() => {
    if (
      isAdInsightAdDetailsId &&
      !isAddMetricsModalOpen &&
      isAdInsightModalOpen
    ) {
      dispatch(
        AdCopiesSagaAction.getAdCopiesInsightDetails({
          ad_details_id: isAdInsightAdDetailsId,
        })
      );
    }

    // Clean up the data only when the modal is closed, not on every re-render.
    return () => {
      if (!isAdInsightModalOpen) {
        dispatch(AdCopiesReducerAction.setAdCopiesDetails(null));
      }
    };
  }, [
    dispatch,
    isAddMetricsModalOpen,
    isAdInsightModalOpen,
    isAdInsightAdDetailsId,
  ]);

  return (
    <Modal
      open={isAdInsightModalOpen}
      onClose={handleModalClose}
      className="flex-center"
    >
      <Box className="w-[360px] lg:w-[480px] p-5 flex-column bg-white gap-5 outline-none rounded-xl">
        <Box className="flex justify-between">
          <Box className="flex-column gap-4">
            <Box className="flex gap-4 items-center">
              {SocialIconGroup(platform)}
            </Box>
            <Typography className="!text-xl !font-medium break-all">
              {title}
            </Typography>
          </Box>
          <Box onClick={handleModalClose}>
            <CloseIcon
              fontSize="small"
              className="text-primary-black-950 cursor-pointer"
            />
          </Box>
        </Box>
        <Box className="relative w-[440px] h-[180px] rounded-[10px] bg-gray-100">
          <MediaSlider
            mediaData={adCopiesDetails?.media_data || []}
            height={180}
          />
        </Box>

        {isLoading ? (
          <Box className="min-h-[35vh] flex justify-center items-center">
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box className="flex-column overflow-auto max-h-[35vh] custom-scrollbar pr-2">
            {entries?.length ? (
              <>
                {entries
                  ?.filter(([key]) => {
                    // If selectedMetrics is null or an empty array, include all entries
                    if (!selectedMetrics || selectedMetrics.length === 0)
                      return true;

                    // Otherwise, include only if key is in selectedMetrics
                    return selectedMetrics.includes(key);
                  })
                  .map(([key, value]) => (
                    <Box
                      className="flex-between-center py-2.5 border-b border-b-primary-black-200 border-dashed"
                      key={key}
                    >
                      <Typography className="!text-base !leading-7 !text-primary-black-600">
                        {METRICS_NAME[key] || key}
                      </Typography>
                      <Typography className="!text-base !font-medium !text-primary-black-950">
                        {formatMetricData(key, value)}
                      </Typography>
                    </Box>
                  ))}
                {adCopiesDetails?.source_ad_details?.map((ad_details: any) => (
                  <Box
                    className="flex-between-center py-2.5 border-b border-b-primary-black-200 border-dashed"
                    key={ad_details?.ad_id}
                  >
                    <Typography
                      className="!text-base !leading-7 !text-primary-black-600"
                      sx={{
                        maxWidth: "250px", // fixed max width for title
                        wordBreak: "break-word", // wrap words to next line
                        whiteSpace: "normal", // allow wrapping
                      }}
                    >
                      {ad_details?.ad_title}
                    </Typography>
                    <Typography className="!text-base !font-medium !text-primary-black-950">
                      {ad_details?.ad_id}
                    </Typography>
                  </Box>
                ))}
              </>
            ) : (
              <Box className="flex flex-col justify-center p-5 items-center gap-2 rounded-md border border-primary-black-200 border-dashed">
                <Typography className="!text-base !leading-7 !text-primary-black-600">
                  No metrics available.
                </Typography>
                {/* <Typography className="!text-base !leading-7 !text-primary-black-600">
                  Please click "Add Metrics" to view insights here.
                </Typography> */}
              </Box>
            )}
          </Box>
        )}
        {/* <Box>
          <Button
            onClick={() => setIsAddMetricsModalOpen(true)}
            className="!px-[15px] !py-2.5 flex items-center !gap-1.5 !bg-primary-blue-100 !border !border-primary-blue-200 !rounded-[10px] !capitalize"
          >
            <AddWithBoxIcon />
            <Typography className="!text-base !text-primary-blue-950">
              Add Metrics
            </Typography>
          </Button>
        </Box> */}
        <AddMetricsModal
          isAddMetricsModalOpen={isAddMetricsModalOpen}
          handleModalClose={handleMetricsModalClose}
          isAdInsightAdDetailsId={isAdInsightAdDetailsId}
        />
      </Box>
    </Modal>
  );
};

export default AdInsightModal;
