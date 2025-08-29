import { useEffect, useState } from "react";
import AdCopiesHeader, {
  FilterCategory,
} from "../components/adCopies/AdCopiesHeader";
import { Box, CircularProgress, Fab, Typography } from "@mui/material";
import AdCopiesCard from "../components/common/AdCopiesCard";
import { AdCopiesReducerAction } from "../store/adcopies/slice";
import { AdCopiesSagaAction } from "../store/adcopies/sagas";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  adCopiesSelector,
  adCopiesSkipSelector,
  dropdownListSkipSelector,
  isAdCopiesLoadingSelector,
} from "../store/adcopies/selector";
import { AdCopiesFilterType, SORT } from "../types/adCopiesFilterTypes";
import { useForm } from "react-hook-form";
import { AdCopiesMetricListDropdownService } from "../services/AdCopiesService";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const AdCopies = () => {
  let limit = 24;
  const { dropdown }: { dropdown: FilterCategory[] } = useSelector(
    dropdownListSkipSelector
  );
  const [hasMore, setHasMore] = useState(true);
  const adCopiesList = useSelector(adCopiesSelector);
  const adCopiesSkip = useSelector(adCopiesSkipSelector);
  const isAdCopiesLoading = useSelector(isAdCopiesLoadingSelector);
  const [metricsDropDown, setMetricsDropDown] = useState([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const adCopiesFiltersForm = useForm<AdCopiesFilterType>({
    defaultValues: {
      search: "",
      date_range: "",
      sort_by_date: SORT.ASC,
      ad_account_id: null,
      campaign_id: [],
      selectedMetrics: [],
    },
  });

  const dispatch = useDispatch();

  const fetchAdCopiesMetricListDropdown = async () => {
    const response = await AdCopiesMetricListDropdownService();
    setMetricsDropDown(response?.data?.metrics ?? []);
    adCopiesFiltersForm.setValue(
      "selectedMetrics",
      response?.data?.metrics?.map((m: any) => m?.name)
    );
  };

  useEffect(() => {
    dispatch(AdCopiesSagaAction.getDropdownList());
    dispatch(
      AdCopiesSagaAction.getAdCopies({
        skip: 0,
        limit,
        sort_by_date: SORT.ASC,
      })
    );

    fetchAdCopiesMetricListDropdown();
  }, []);

  useEffect(() => {
    setHasMore(adCopiesList["ad-copies"].length < adCopiesList?.total);
  }, [adCopiesList]);

  // Handle scroll on the main container
  useEffect(() => {
    const handleScroll = () => {
      // Check if we're near the bottom of the page
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;

      setShowBackToTop(scrollTop > 300);

      if (
        scrollTop + clientHeight >= scrollHeight - 100 &&
        hasMore &&
        !isLoadingMore &&
        !isAdCopiesLoading
      ) {
        onLoadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, isLoadingMore, isAdCopiesLoading]);

  const onLoadMore = async () => {
    if (hasMore && !isLoadingMore) {
      setIsLoadingMore(true);
      const filters = adCopiesFiltersForm.getValues();
      const { date_range, ...otherFilters } = filters;
      const { start_date, end_date } =
        (date_range as { start_date?: Date; end_date?: Date }) || {};

      dispatch(AdCopiesReducerAction.setAdCopiesSkip(adCopiesSkip + limit));
      dispatch(
        AdCopiesSagaAction.getAdCopies({
          skip: adCopiesSkip + limit,
          limit,
          start_date,
          end_date,
          ...otherFilters,
        })
      );
      setIsLoadingMore(false);
    }
  };

  // Scroll back to top handler
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyFilters = () => {
    const filters = adCopiesFiltersForm.getValues();
    const { date_range, ...otherFilters } = filters;
    const { start_date, end_date } =
      (date_range as { start_date?: Date; end_date?: Date }) || {};

    dispatch(AdCopiesReducerAction.setAdCopiesSkip(0));
    dispatch(
      AdCopiesReducerAction.setAdCopies({
        total: 0,
        "ad-copies": [],
      })
    );
    dispatch(
      AdCopiesSagaAction.getAdCopies({
        skip: 0,
        limit,
        start_date,
        end_date,
        ...otherFilters,
        campaign_id: otherFilters?.campaign_id?.map(
          (campaing: any) => campaing?.id
        ),
      })
    );
  };

  const clearFilters = () => {
    const defaultValues: Partial<AdCopiesFilterType> = {
      date_range: "",
      search: "",
      sort_by_date: SORT.ASC,
      ad_account_id: null,
      campaign_id: [],
      selectedMetrics: [],
    };
    fetchAdCopiesMetricListDropdown();
    dropdown.forEach((filter) => {
      const key = filter.name
        .toLowerCase()
        .replace(/\s/g, "_") as keyof AdCopiesFilterType;
      if (Array.isArray(filter.custom_filter_values)) {
        (defaultValues as any)[key] = [""];
      } else {
        (defaultValues as any)[key] = undefined;
      }
    });

    adCopiesFiltersForm.reset(defaultValues);

    dispatch(
      AdCopiesReducerAction.setAdCopies({
        total: 0,
        "ad-copies": [],
      })
    );

    dispatch(
      AdCopiesSagaAction.getAdCopies({
        skip: 0,
        limit,
        ...defaultValues,
      })
    );
  };

  return (
    // Remove any height constraints and scrolling from the main container
    <Box className="main-page-scroll min-h-screen">
      <Box className="flex flex-col gap-3 ">
        {/* Header - fixed positioning or sticky if needed */}
        <Box className="sticky top-0 z-10 bg-white !rounded-[12px]">
          <AdCopiesHeader
            dropdown={dropdown}
            metricsDropDown={metricsDropDown}
            adCopiesFiltersForm={adCopiesFiltersForm}
            applyFilters={applyFilters}
            clearFilters={clearFilters}
          />
        </Box>

        {/* Content area - no height restrictions, let it grow naturally */}
        <Box>
          {isAdCopiesLoading && adCopiesList["ad-copies"]?.length === 0 ? (
            <Box className="flex flex-col justify-center items-center py-8">
              <CircularProgress size={24} />
              <Typography className="mt-2">Loading Ad Copies...</Typography>
            </Box>
          ) : adCopiesList["ad-copies"]?.length === 0 ? (
            <Box className="flex flex-col justify-center items-center py-8">
              <Typography>No Ad Copies found!</Typography>
            </Box>
          ) : (
            <>
              {/* Render items in a grid without virtualization for parent scroll */}
              <Box className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {adCopiesList["ad-copies"].map((row: any, index: number) => (
                  <AdCopiesCard
                    key={`${row?.id}-${index}`}
                    adCopy={row}
                    selectedMetrics={adCopiesFiltersForm.getValues(
                      "selectedMetrics"
                    )}
                  />
                ))}
              </Box>

              {/* Loading indicator for infinite scroll */}
              {(isLoadingMore || isAdCopiesLoading) && hasMore && (
                <Box className="flex justify-center items-center py-4 gap-2">
                  <CircularProgress size={24} />
                  <Typography className="ml-2">Loading more...</Typography>
                </Box>
              )}

              {/* End of results indicator */}
              {!hasMore && adCopiesList["ad-copies"].length > 0 && (
                <Box className="flex justify-center items-center py-4">
                  <Typography className="text-gray-500">
                    You've reached the end of the results
                  </Typography>
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
      {showBackToTop && (
        <Box
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1000,
            display: "flex",
            // flexDirection: "column",
            alignItems: "flex-center",
            gap: 1,
          }}
        >
          {/* Showing X of Y */}
          <Box className="bg-white shadow-md rounded-md px-3 py-3">
            <Typography variant="body2" className="text-gray-600">
              Showing {adCopiesList["ad-copies"]?.length} of{" "}
              {adCopiesList?.total} Ad Copies
            </Typography>
          </Box>

          {/* Back to Top button */}
          <Fab color="primary" size="medium" onClick={scrollToTop}>
            <KeyboardArrowUpIcon />
          </Fab>
        </Box>
      )}
    </Box>
  );
};

export default AdCopies;
