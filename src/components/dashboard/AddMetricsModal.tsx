import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Modal,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { AddMetricsModalProps } from "../../types/dashboardTypes";
import CustomTextField from "../formControls/CustomTextField";
import { useForm } from "react-hook-form";
import { RendererType } from "../../types/enums/enums";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { DragIcon } from "../Icons";
import { useDispatch } from "react-redux";
import { AdCopiesSagaAction } from "../../store/adcopies/sagas";
import { AdCopiesReducerAction } from "../../store/adcopies/slice";
import { useSelector } from "react-redux";
import {
  adCopiesMetricsDetailsSelector,
  isAdCopiesDetailsLoadingSelector,
  isAdCopiesMatricsButtonLoadingSelector,
} from "../../store/adcopies/selector";
import { AdCopyMetricsDetail } from "../../store/adcopies/types";
import CustomButton from "../common/CustomButton";
import { GridSearchIcon } from "@mui/x-data-grid";

const AddMetricsModal = ({
  isAddMetricsModalOpen,
  handleModalClose,
  isAdInsightAdDetailsId,
}: AddMetricsModalProps) => {
  const addMetricsForm = useForm();
  const [items, setItems] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const dispatch = useDispatch();
  const adCopiesMetricsDetails: AdCopyMetricsDetail = useSelector(
    adCopiesMetricsDetailsSelector
  );

  const isLoading: boolean = useSelector(isAdCopiesDetailsLoadingSelector);
  const isButtonLoading: boolean = useSelector(
    isAdCopiesMatricsButtonLoadingSelector
  );

  const searchValue = addMetricsForm.watch("search");

  useEffect(() => {
    setSearchTerm(searchValue?.toLowerCase?.() || "");
  }, [searchValue]);

  useEffect(() => {
    if (isAdInsightAdDetailsId && isAddMetricsModalOpen) {
      dispatch(
        AdCopiesSagaAction.getAdCopiesMetricDetails({
          ad_details_id: isAdInsightAdDetailsId,
        })
      );
    }

    return () => {
      dispatch(AdCopiesReducerAction.setAdCopiesMetricsDetails(null));
      setItems([]);
    };
  }, [dispatch, isAdInsightAdDetailsId, isAddMetricsModalOpen]);

  useEffect(() => {
    if (adCopiesMetricsDetails?.insights?.length) {
      adCopiesMetricsDetails?.insights?.forEach((insigth) => {
        if (insigth?.status) {
          setItems((prev) => [...prev, insigth?.id]);
        }
      });
    }
  }, [adCopiesMetricsDetails]);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const reorderedItems = Array.from(items);
    const [removed] = reorderedItems.splice(result.source.index, 1);
    reorderedItems.splice(result.destination.index, 0, removed);

    setItems(reorderedItems);
  };

  const handleCheckboxChange = (metric: string, checked: boolean) => {
    if (checked) {
      setItems((prevItems) => [...prevItems, metric]);
    } else {
      setItems((prevItems) => prevItems.filter((item) => item !== metric));
    }
  };

  const handleApplyMetricsData = async () => {
    await new Promise<void>((resolve) => {
      dispatch(
        AdCopiesSagaAction.postAdCopiesMetrics({
          ad_details_id: isAdInsightAdDetailsId,
          metrics: items,
          resolve,
        })
      );
    });
    handleModalClose();
  };

  return (
    <Modal
      open={isAddMetricsModalOpen}
      onClose={handleModalClose}
      className="flex-center"
    >
      <Box className="w-[360px] lg:w-[1050px] h-full overflow-scroll lg:h-auto lg:overflow-auto flex-column bg-white outline-none rounded-xl">
        <Box className="p-5 flex-between-center">
          <Box className="flex-column gap-4">
            <Typography className="!text-xl !font-medium">
              Add Metrics
            </Typography>
          </Box>
          <Box
            className="w-[40px] h-[40px] rounded-lg bg-primary-blue-50 flex-center"
            onClick={handleModalClose}
          >
            <CloseIcon
              fontSize="small"
              className="text-primary-black-950 cursor-pointer"
            />
          </Box>
        </Box>
        <Box className="grid grid-cols-1 lg:grid-cols-2 border-t border-t-primary-blue-100">
          <Box className="flex-column p-5 gap-4 border-r border-r-primary-blue-100">
            <Typography className="!text-xl !font-medium">KPIs</Typography>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="droppable">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="p-[10px] bg-primary-blue-50 rounded-lg h-[502px] overflow-y-scroll custom-scrollbar"
                  >
                    {items.map((item, index) => (
                      <Draggable
                        key={item}
                        draggableId={item.toString()}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              ...provided.draggableProps.style,
                            }}
                            className="select-none flex gap-2 items-center w-min text-nowrap pl-2 pr-4 py-2 my-2.5 bg-white rounded-md border border-primary-blue-100"
                          >
                            <DragIcon />
                            <Box
                              onClick={() =>
                                setItems((prev) =>
                                  prev.filter((i) => i !== item)
                                )
                              }
                              className="w-[24px] cursor-pointer h-[24px] flex-center bg-primary-blue-50 border border-primary-blue-100 rounded-full"
                            >
                              <CloseIcon fontSize="small" />
                            </Box>
                            <p>
                              {
                                adCopiesMetricsDetails?.insights.find(
                                  (insight) => insight.id === item
                                )?.value
                              }
                            </p>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </Box>
          <Box className="flex p-5 flex-col gap-4">
            <Typography className="!text-xl !font-medium">
              Search KPIs
            </Typography>
            <CustomTextField
              label=""
              name="search"
              icon={<GridSearchIcon />}
              placeholder="Search"
              type={RendererType.search}
              control={addMetricsForm.control}
            />
            {isLoading ? (
              <Box className="min-h-[35vh] flex justify-center items-center">
                <CircularProgress size={24} />
              </Box>
            ) : (
              <Box className="bg-primary-blue-50 p-[15px] rounded-lg h-[438px] overflow-y-scroll custom-scrollbar">
                {adCopiesMetricsDetails?.insights
                  ?.filter((insight) =>
                    insight?.value?.toLowerCase?.().includes(searchTerm)
                  )
                  ?.map((insight, index) => (
                    <Box key={index} style={{ marginBottom: "20px" }}>
                      <Box className="flex-column gap-2">
                        <Box className="w-min text-nowrap flex items-center pr-1.5 rounded-[10px] border border-primary-blue-100 bg-[#FFFFFF]">
                          <Checkbox
                            id={insight?.id}
                            checked={items.includes(insight?.id)}
                            onChange={(e) =>
                              handleCheckboxChange(
                                insight?.id,
                                e.target.checked
                              )
                            }
                          />
                          <label htmlFor={insight?.id}>{insight?.value}</label>
                        </Box>
                      </Box>
                    </Box>
                  ))}
              </Box>
            )}
          </Box>
        </Box>
        <Box className="p-5 border-t border-t-primary-blue-100">
          <CustomButton
            onClick={handleApplyMetricsData}
            loading={isButtonLoading}
            disabled={!items.length}
            className="!px-[15px] flex items-center !gap-1.5 !bg-primary-blue-950 !border !border-primary-blue-200 !rounded-[10px] !capitalize !text-white"
          >
            Apply
          </CustomButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddMetricsModal;
