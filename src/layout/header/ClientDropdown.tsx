import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import { styled } from "@mui/system";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { ClientDropDown } from "../../components/Icons";
import { useDispatch, useSelector } from "react-redux";
import { ClientSagaAction } from "../../store/client-dropdown/saga";
import SearchIcon from "@mui/icons-material/Search";
import {
  selectClientLoading,
  selectClients,
  selectSelectedClient,
} from "../../store/client-dropdown/selector";
import { FixedSizeList as List } from "react-window";

// Styled Loading Box (matches StyledBox appearance)
const StyledLoadingBox = styled(Box)({
  background: "#F4F5F8",
  borderRadius: "6px",
  padding: "0px",
  border: "1px solid #E9ECF2",
  minWidth: "192px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  minHeight: "45px",
});

interface Client {
  id: number;
  name: string;
  active: boolean;
}

// Dropdown Component
const ClientDropdown: React.FC = () => {
  const dispatch = useDispatch();
  const clients: Client[] = useSelector(selectClients);
  const selectedClient = useSelector(selectSelectedClient);
  const loading = useSelector(selectClientLoading);
  const [isChanging, setIsChanging] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<"below" | "above">(
    "below"
  );
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredOptions =
    clients?.filter(({ name }: { name: string }) =>
      name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    ) || [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const checkDropdownPosition = () => {
      if (dropdownRef.current) {
        const { bottom } = dropdownRef.current.getBoundingClientRect();
        setDropdownPosition(
          window.innerHeight - bottom < 200 ? "above" : "below"
        );
      }
    };
    window.addEventListener("resize", checkDropdownPosition);
    checkDropdownPosition();
    return () => window.removeEventListener("resize", checkDropdownPosition);
  }, []);

  useEffect(() => {
    const fetchClientsAndSetAuth = () => {
      return new Promise((resolve) => {
        dispatch(ClientSagaAction.fetchClientsAndSetAuth({ resolve }));
      });
    };

    if (!clients?.length && !selectedClient) {
      fetchClientsAndSetAuth();
    }
  }, [clients, selectedClient, dispatch]);

  // Handle change in selected client
  const handleChange = async (clientId: string) => {
    setIsChanging(true);
    localStorage.setItem("selectedClientId", clientId);

    // Ensure saga action is completed before continuing
    await new Promise<void>((resolve) => {
      dispatch(ClientSagaAction.setClient({ clientId, resolve }));
    });
    setIsOpen(false);
    setSearchTerm("");
    // Reload the page to reflect changes
    setIsChanging(false);
    window.location.reload();
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  let selectedClientName = clients?.find(
    (client: any) => client.id == selectedClient
  )?.name;

  const Row = ({
    index,
    style,
  }: {
    index: number;
    style: React.CSSProperties;
  }) => {
    const item = filteredOptions[index];
    const isSelected =
      Array.isArray(selectedClient) && selectedClient.includes(item.id);

    return (
      <Box
        style={style}
        key={item.id}
        onClick={() => !isSelected && handleChange(String(item.id))}
        sx={{
          px: 4,
          my: 1,
          cursor: isSelected ? "default" : "pointer",
          display: "flex",
          alignItems: "center",
          background: isSelected ? "rgba(32,64,125,0.2)" : "",
          "&:hover": { backgroundColor: "#F4F5F8" },
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent={"space-between"}
          gap={1}
        >
          {ClientDropDown}
          <Typography className="text-nowrap">{item.name}</Typography>
        </Box>
      </Box>
    );
  };

  return loading || isChanging ? (
    <StyledLoadingBox>
      <CircularProgress size={20} />
      <Typography>Loading...</Typography>
    </StyledLoadingBox>
  ) : (
    <StyledLoadingBox className={`relative`} ref={dropdownRef}>
      <Box
        onClick={toggleDropdown}
        className={`flex items-center justify-between px-3 py-2 gap-2 rounded cursor-pointer`}
      >
        {ClientDropDown}
        <Typography>{selectedClientName}</Typography>
        <ArrowDropDownIcon
          className={`text-primary-blue-950 ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </Box>
      {isOpen && (
        <Box
          className={`absolute z-10 min-w-52 right-0 bg-white border !border-[#B0B0B0] rounded-lg shadow-md ${
            dropdownPosition === "above" ? "bottom-full mb-1" : "top-full mt-1"
          }`}
        >
          <Box
            sx={{
              m: 1,
              display: "flex",
              alignItems: "center",
              border: "1px solid #B0B0B0",
              borderRadius: "8px",
              px: 2,
            }}
          >
            <SearchIcon sx={{ color: "#B0B0B0" }} />
            <input
              type="text"
              placeholder={`Search...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-auto px-2 py-1 focus:outline-none"
            />
          </Box>
          <Box style={{ maxHeight: "450px", overflowY: "auto" }}>
            <List
              height={filteredOptions.length * 50}
              itemCount={filteredOptions.length}
              itemSize={40}
              width="100%"
            >
              {Row}
            </List>
          </Box>
          {filteredOptions.length === 0 && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height={50}
              width="100%"
              sx={{ backgroundColor: "#F4F5F8", borderRadius: "8px" }}
            >
              <Typography className="text-center">No client found</Typography>
            </Box>
          )}
        </Box>
      )}
    </StyledLoadingBox>
  );
};

export default ClientDropdown;
