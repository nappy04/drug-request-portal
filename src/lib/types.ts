export type Profile = {
  id: string;
  full_name: string;
  employee_code: string | null;
  is_active: boolean;
};

export type Department = {
  id: string;
  code: string;
  name_th: string;
  dept_type: string;
};

export type Warehouse = {
  id: string;
  code: string;
  name_th: string;
};

export type Drug = {
  id: string;
  drug_code: string;
  name_th: string;
  base_unit: string;
  dosage_form: string | null;
  strength: string | null;
  is_controlled?: boolean;
  is_prepack: boolean;
  prepack_qty: number | null;
  prepack_source_id: string | null;
};

export type CartMode = 'unit' | 'prepack';

export type CartItem = { qty: number; mode: CartMode };

export type CartLine = { drug: Drug; qty: number; mode: CartMode };

export type Req = {
  id: string;
  req_no: string;
  department_id: string;
  department_name: string;
  warehouse_id: string;
  warehouse_name: string;
  status: string;
  priority: string;
  needed_by: string | null;
  note: string | null;
  review_note: string | null;
  created_at: string;
  total_requested: number;
  total_approved: number;
  total_issued: number;
  line_count: number;
};

export type ReqLine = {
  id: string;
  drug_code: string;
  drug_name: string;
  base_unit: string;
  dosage_form: string | null;
  strength: string | null;
  qty_requested: number;
  qty_approved: number | null;
  qty_issued: number;
  on_hand: number | null;
};

export type SignupForm = {
  full_name: string;
  employee_code: string;
  email: string;
  password: string;
  confirm_password: string;
  department_id: string;
};

export type Priority = 'normal' | 'urgent';
