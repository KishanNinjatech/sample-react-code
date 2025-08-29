import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { dataSourceList } from "../utils/data";
import { useInjectReducer, useInjectSaga } from "redux-injectors";
import {
  ManageDataSourceReducer,
  ManageDataSourceReducerName,
} from "../store/manage-data-source/slice";
import {
  ManageDataSourceSaga,
  ManageDataSourceSagaAction,
  ManageDataSourceSagaName,
} from "../store/manage-data-source/sagas";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  dataSourceSelector,
  isLoadingSelector,
} from "../store/manage-data-source/selector";
import DeleteModal from "../components/common/DeleteModal";
import { CampaignsSagaAction } from "../store/campaigns/sagas";
import { isAdsAccountLoadingSelector } from "../store/campaigns/selector";
import { CustomBlueDeleteIcon } from "../components/Icons";

const ManageDataSource = () => {
  const isAdsAccountLoading = useSelector(isAdsAccountLoadingSelector);
  const [isOpenDisconnectModal, setIsOpenDisconnectModal] =
    useState<string>("");
  const dispatch = useDispatch();

  useInjectReducer({
    reducer: ManageDataSourceReducer,
    key: ManageDataSourceReducerName,
  });
  // Injecting the Sagas
  useInjectSaga({
    saga: ManageDataSourceSaga,
    key: ManageDataSourceSagaName,
  });

  useEffect(() => {
    dispatch(ManageDataSourceSagaAction.getDataSource());
    dispatch(CampaignsSagaAction.getAdsAccountsSaga());
  }, []);

  const dataSource = useSelector(dataSourceSelector);
  const isLoadingDataSource = useSelector(isLoadingSelector);

  const handleOnConnect = (type: string) => {
    dispatch(ManageDataSourceSagaAction.connectDataSource(type));
  };

  const handleOnDisconnect = (type: string) => {
    dispatch(ManageDataSourceSagaAction.disconnectDataSource(type));
    setIsOpenDisconnectModal("");
  };

  const PLATFORM_MAP: Record<string, string> = {
    Google: "google",
    Meta: "facebook",
    TikTok: "tiktok",
  };

  const RenderAccountName = ({ plateform }: { plateform: string }) => {
    const adAccounts = React.useMemo(() => {
      return plateform === "Google"
        ? dataSource?.googleDetails?.[0]?.ad_accounts
        : plateform === "Meta"
        ? dataSource?.facebookDetails?.[0]?.ad_accounts
        : plateform === "TikTok"
        ? dataSource?.tiktokDetails?.[0]?.ad_accounts
        : [];
    }, [plateform, dataSource]);

    const isConnected = !!dataSource?.[PLATFORM_MAP[plateform]];
    const hasAccounts = adAccounts?.length > 0;

    const [selectedAccount, setSelectedAccount] = useState<any>(null);

    const handleDeleteAccount = (id: string | number) => {
      dispatch(
        ManageDataSourceSagaAction.updateAdsAccountStatusSaga({
          adAccountId: id,
          status: 0, // delete = deactivate
        })
      );
      dispatch(ManageDataSourceSagaAction.getDataSource());
      setSelectedAccount(null);
    };

    if (!isConnected || !hasAccounts) return null;

    return (
      <Box className="flex flex-col gap-4 mb-4">
        <h3 className="text-xl font-semibold text-gray-900 tracking-wide">
          Linked {plateform} Accounts
        </h3>

        <ul className="flex flex-col gap-3">
          {adAccounts.map((account) => (
            <li
              key={account.id}
              className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-xl shadow-sm hover:bg-primary-blue-100 transition-all border border-primary-blue-100"
            >
              <div className="flex flex-col">
                <span className="text-base font-medium text-gray-800">
                  {account.ad_account_name || "Unnamed Account"}
                </span>
                <span className="text-xs text-gray-500">
                  ID: {account.ad_account_id}
                </span>
              </div>

              <IconButton
                aria-label="delete"
                onClick={() => setSelectedAccount(account)}
                disabled={isAdsAccountLoading}
              >
                <Box className="!text-red-600 !hover:text-red-800">
                  {CustomBlueDeleteIcon}
                </Box>
              </IconButton>
            </li>
          ))}
        </ul>

        {/* Delete Confirmation Modal */}
        <DeleteModal
          title="Are you sure you want to delete this account?"
          description="Deleted account will be removed from the list and will not be shown again."
          width={"550px"}
          deleteButtonContent="Delete"
          open={!!selectedAccount}
          isLoading={isAdsAccountLoading}
          onClose={() => setSelectedAccount(null)}
          onConfirm={() => handleDeleteAccount(selectedAccount?.id)}
        />
      </Box>
    );
  };

  return (
    <Box className=" p-5 lg:px-[50px] lg:py-[30px] flex-column gap-[30px] bg-white rounded-[20px]">
      <Typography className="!text-base !text-primary-black-600">
        Connect the platform profiles with access to the ad account linked with
        Trial Partners. This ensures full data access and faster report loads.
      </Typography>
      <Box className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-[60px] items-start">
        {dataSourceList.map((item) => (
          <Box
            key={item.name}
            className="flex-column rounded-[20px] gap-[20px] items-center border border-primary-blue-100 p-2"
          >
            <Box className="border-2 rounded-full border-primary-blue-100 flex-center w-[90px] h-[90px]">
              {item.icon()}
            </Box>
            <Typography className="!text-center !text-xl !font-medium !text-primary-black-950">
              {item.name}
            </Typography>
            <Box>
              <Button
                loadingIndicator={
                  <CircularProgress style={{ color: "white" }} size={16} />
                }
                loading={
                  isLoadingDataSource.key === "all" ||
                  (isLoadingDataSource.key === item.key &&
                    isLoadingDataSource.value)
                }
                onClick={() => {
                  if (dataSource[item.key]) {
                    setIsOpenDisconnectModal(item.key);
                  } else {
                    handleOnConnect(item.key);
                  }
                }}
                className={`!px-5 !py-2 !capitalize !rounded-lg !text-base !font-medium !min-w-32 !min-h-10 ${
                  dataSource[item.key]
                    ? "!bg-primary-red-50 !border-2 !border-primary-red-50 !text-primary-red-800"
                    : "!bg-primary-blue-950 !text-white"
                }`}
              >
                {isLoadingDataSource.key === "all" ||
                (isLoadingDataSource.key === item.key &&
                  isLoadingDataSource.value)
                  ? null
                  : dataSource[item.key]
                  ? "Disconnect"
                  : "Connect"}
              </Button>
            </Box>
            <RenderAccountName plateform={item.name} />
          </Box>
        ))}
      </Box>
      <DeleteModal
        title="Are you sure you want to disconnect?"
        description="Once disconnected, you’ll lose access until you reconnect."
        width={"550px"}
        deleteButtonContent="Disconnect"
        open={!!isOpenDisconnectModal}
        isLoading={
          isLoadingDataSource.key === isOpenDisconnectModal &&
          isLoadingDataSource.value
        }
        onClose={() => setIsOpenDisconnectModal("")}
        onConfirm={() => handleOnDisconnect(isOpenDisconnectModal)}
      />
    </Box>
  );
};

export default ManageDataSource;
