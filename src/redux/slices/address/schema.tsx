export interface AddressType {
  id: Number| undefined |null,
  firstName: String,
  lastName: String,
  streetAddress: String,
  streetAddressDetails: String,
  town: String,
  country: String,
  state: String,
  zipcode: String,
  companyName: String,
  addressType: Number,
  isDefault: any,
}

export interface AddressInitialState {
  loading: boolean,
  error: String| null,
  address: AddressType[] | null,
  shipping: AddressType| { addressType: Number },
  billing: AddressType| { addressType: Number },
}