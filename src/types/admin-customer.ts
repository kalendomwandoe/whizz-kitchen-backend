export interface CustomerFilters {
  search?: string; // matches against name, email, or phone
}

export interface AdminCreateCustomerInput {
  name: string;
  email: string;
  phone?: string;
}

export interface AdminUpdateCustomerInput {
  name?: string;
  email?: string;
  phone?: string;
}