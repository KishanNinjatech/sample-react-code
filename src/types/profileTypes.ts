export type ProfileFormFieldTypes = {
  first_name: string;
  last_name: string;
  phoneNumber: string;
  email: string;
};

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_prefix: string | null;
  phone_number: string;
  profile_pic: string | null;
  account_id: number;
  created_at: string;
  updated_at: string;
  third_party_id: string | null;
  profile_pic_url: string | null;
};
