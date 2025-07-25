// src/schemas/validationSchemas.js

import * as Yup from "yup";

let phoneVal = Yup.string()
  .matches(/^[+]?[\d\s()-]*$/, "Phone Number can only contain digits, spaces, parentheses, hyphens, and an optional '+'")
  .min(10, "Phone Number must be at least 10 digits")
  .max(17, "Phone Number can be at most 17 digits")
  .required("Phone Number is required");
// Schema for the Organization form
export const registerForm = Yup.object({
  organizationName: Yup.string().required("Organization Name is required"),
  address: Yup.string().required("Address is required"),
  city: Yup.string().required("city is required"),
  country: Yup.string().required("country is required"),
  state: Yup.string().required("state is required"),
  zip: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Invalid postal code")
    .required("zip is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phoneNumber: phoneVal,
  website: Yup.string().url("Invalid website URL").required('Website is required'), // Optional field
  personName: Yup.string().required("Organization Name is required"),
  person_email: Yup.string().email("Invalid email address").required("Email is required"),
  person_phoneNumber: phoneVal,
  password: Yup.string().required("Please enter your password"),
  c_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

export const updateOrg = Yup.object({
  organizationName: Yup.string().required("Organization Name is required"),
  address: Yup.string().required("Address is required"),
  city: Yup.string().required("city is required"),
  country: Yup.string().required("country is required"),
  state: Yup.string().required("state is required"),
  zip: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Invalid postal code")
    .required("zip is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phoneNumber: phoneVal,
  website: Yup.string().url("Invalid website URL").notRequired(), // Optional field
});

export const registerIndividualForm = Yup.object({
  firstName: Yup.string().required("First Name is required"),
  lastName: Yup.string().required("Last Name is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phoneNumber: phoneVal,
  password: Yup.string().required("Please enter your password"),
  c_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

export const loginForm = Yup.object({
  email: Yup.string().email("Invalid email address").required("Email is required"),
  password: Yup.string().required("Please enter your password"),
});

export const ForgotPasswordForm = Yup.object({
  email: Yup.string().email("Invalid email address").required("Email is required"),
});
export const ForgotPassword2Form = Yup.object({
  password: Yup.string().required("Please enter your password"),
  c_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

export const userProfile = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phone: phoneVal,
});

export const changePassword = Yup.object({
  // currentPassword: Yup.string().required("Please enter current password"),
  newPassword: Yup.string().required("Please enter new password"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
    .required("Please confirm your password"),
});

export const createGroup = Yup.object({
  name: Yup.string().required("Group name is required"),
});

// members
export const addMember = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phone: phoneVal,
  password: Yup.string().required("Please enter your password"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});
export const editMember = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  phone: phoneVal,
});
export const bugReport = Yup.object({
  subject: Yup.string().required("Subject is required"),
  bug: Yup.string().required("Bug details are required"),
});
export const customPackage = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  message: Yup.string().required("Plan details are required"),
});