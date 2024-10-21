// import React from "react";
// import { usePaymentInputs } from "react-payment-inputs";
// import { useFormik } from "formik";

// const Checkout = () => {
//   const { meta, getCardNumberProps, getExpiryDateProps, getCVCProps } = usePaymentInputs();

//   const initialValues={
//     name:'',
//     email:'',
//     cartNumber:'',
//     expiry:'',
//     cvc:'',
//     planId:''

//   }
//   const formik = useFormik({
//     initialValues,
//     onSubmit: (values) => {
//       console.log("Form submitted:", values);
//     },
//   });

//   return (
//     <div>
//       <div>
//         <input {...getCardNumberProps({ onChange: handleChangeCardNumber })} value={cardNumber} />
//         <input {...getExpiryDateProps({ onChange: handleChangeExpiryDate })} value={expiryDate} />
//         <input {...getCVCProps({ onChange: handleChangeCVC })} value={cvc} />
//         {meta.isTouched && meta.error && <span>Error: {meta.error}</span>}
//       </div>
//     </div>
//   );
// };

// export default Checkout;
