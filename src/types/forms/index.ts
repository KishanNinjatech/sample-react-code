import { ReactNode } from "react";
import { Control, FieldValues, Path, PathValue } from "react-hook-form";
import { RendererType } from "../enums/enums";
import { StandardTextFieldProps } from "@mui/material";

export interface FieldConfig<T extends FieldValues, U extends FieldValues = T> {
  label: string;
  icon?: ReactNode;
  type?: RendererType;
  iconPosition?: "left" | "right";
  editable?: boolean;
  name: Path<T | U>;
  onChange?: VoidFunction;
  placeholder?: string;
  control?: Control<T | U>;
  rules?: any;
  errors?: ReactNode;
  text?: string;
  required?: boolean;
  value?: string;
  rows?: number;
  customClassName?: string;
  dateFormat?: string;
  maxDate?: Date;
  minDate?: Date;
  borderColor?: string;
  customHeight?: string;
  defaultValue?: PathValue<T | U, Path<T | U>>;
  options?: SelectOptionType[];
  isSingleSelect?: boolean;
  style?:any
  inputProps?: StandardTextFieldProps["inputProps"];
}

export type SelectOptionType = {
  icon?: () => JSX.Element;
  label: string;
  value: string;
};

export type BasicSelectType = {
  options: SelectOptionType[];
  icon?: () => JSX.Element;
  value?: string | string[];
  onChange: any;
  isCheckbox?: boolean;
  isSort?: boolean;
  placeholder?: string;
};

export type FeedBackFormType = {
  title: string;
  description: string;
};