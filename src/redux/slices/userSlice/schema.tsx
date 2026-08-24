export type AddressType =    {
  streetAddress: String,
  town: String,
  id: String,
  firstName: String,
  lastName: String,
  country: String,
  state: String,
  zipcode: String,
  companyName: String,
  addressType: Number,
  isDefault: Boolean,
}

export type userInitialState = { 
  loading: Boolean,
  error: any,
  address: Array<AddressType>,
  addressInfo: null,
  usersList: [],
    dashboardStats: [],
    salesPersonsCommissions: [],
    user: null,
    token: null,
    splashScreen: true,
}

const initialState = {
    loading: false,
    error: null,
    address: [],
    addressInfo: null,
    usersList: [],
    dashboardStats: [],
    salesPersonsCommissions: [],
    user: null,
    token: null,
    splashScreen: true,
  };