import React, { useEffect, useState } from "react";
import { api_url } from "../../Data";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import Cookies from "js-cookie";
import Loader from "../Loader";
import { useLocation, useNavigate } from "react-router-dom";
import { logout, toastify } from "../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Modal from "react-responsive-modal";
import { useFormik } from "formik";
import Submit_Button from "../partials/Submit_Button";
import FieldError from "../partials/FieldError";
import { customPackage } from "../../schemas/Validation";

const stripePromise = loadStripe("pk_test_FbRFQJmunD8jvALuoekvh68Y");

const PlansInvdivisual = ({ auth, token, register }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setopen] = useState(false);
  const [requestSubmitted, setrequestSubmitted] = useState(false);
  const [btnLoader, setbtnLoader] = useState(false);

  const getState = location.state || "";
  const regtoken = getState?.token || "";
  useEffect(() => {
    if (!token) {
      if (!regtoken) {
        navigate("/login");
      } else {
        token = regtoken;
      }
    }
  }, []);

  const [billingType, setbillingType] = useState("monthly");
  const [plans, setplans] = useState([]);
  const [showCheckout, setshowCheckout] = useState(false);
  const [subscribedSuccess, setsubscribedSuccess] = useState(false);
  const [selectedPlan, setselectedPlan] = useState("");
  const [loader, setloader] = useState(true);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  
  // Counter component state
  const [userCount, setUserCount] = useState(1);
  const [userPrice, setUserPrice] = useState(10); // Price per user

  const handleCheckboxChange = (addon) => {
    setSelectedAddons((prevSelected) => {
      if (prevSelected.includes(addon)) {
        return prevSelected.filter((item) => item !== addon);
      } else {
        return [...prevSelected, addon];
      }
    });
  };

  const calculateTotalPrice = () => {
    // const total = selectedAddons.reduce((acc, addon) => acc + addon.amount + selectedPlan.amount, selectedPlan.amount);
    const addonsTotal = selectedAddons.reduce((acc, addon) => acc + addon.amount, 0);

    // Add the selected plan amount to the total
    const total = addonsTotal + (selectedPlan ? selectedPlan.amount : 0);
    setTotalPrice(total);
  };

  // Counter functions
  const incrementCount = () => {
    setUserCount(prev => prev + 1);
  };

  const decrementCount = () => {
    if (userCount > 1) {
      setUserCount(prev => prev - 1);
    }
  };

  const calculateUserTotal = () => {
    return userCount *selectedPlan?.amount;
  };

  useEffect(() => {
    calculateTotalPrice();
  }, [selectedAddons]);

  useEffect(() => {
    getPlans();
  }, []);
useEffect(()=>{
  plans?.length&&setselectedPlan(plans[0])
},[
  plans
])
  const getPlans = async () => {
    let url = api_url + "/sync/plan";
    try {
      const response = await axios.post(
        url,
        {
          plan_for:"individual"
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setplans(response.data.plans);
      setloader(false);
    } catch (error) {
      if (error.response.data.message.includes("Unauthenticated")) {
        console.log(error, "error message");

        // logout(token);
      }
    }
  };

  const CheckoutForm = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
      event.preventDefault();
      if (!stripe || !elements) {
        return;
      }

      setLoading(true);

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: elements.getElement(CardElement),
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        setloader(false);
      } else {
        setError(null);
        setloader(true);
        const addonIds = selectedAddons && selectedAddons.map((item) => item.plan_product_id);

        const response = await fetch(api_url + "/individual/subscribe-plan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,

          },
          body: JSON.stringify({
            payment_method: paymentMethod.id,
            email: getState.user ? getState.user.email : auth.user.email,
            name: getState.user ? getState.user.name : auth.user.name,
            user_id: getState.user ? getState.user.id : auth.user.id,
            plan_id: selectedPlan.plan_product_id,
            // organization_id: getState.organization ? getState.organization.id : auth.organization.id,
            // addons: addonIds,
            member_count:userCount
          }),
        });
        const result = await response.json();
        setloader(false);
        setTotalPrice(selectedPlan.amount);
        // console.log( result, "individual---------resut");
        if (result.success) {
          toastify("You have successfully purchased the plan.", "bg-success");
          setsubscribedSuccess(true);
          Cookies.set("organization", JSON.stringify(result?.data?.organization||{}));
          response?.data?.subscription&&Cookies.set("subscription", JSON.stringify(response?.data?.subscription||{}));

          // setTimeout(() => {
          //   navigate("/add-group");
          // }, 2000);
        }

        setLoading(false);
        if (result.error) {
          setError(result.error);
          
        } else {

        }
      }
    };

    return (
      <form onSubmit={handleSubmit} className="checkout-form">
        <div className="card-details-section mb-4">
          <div className="card-input-container">
            <label className="card-label">Card Information</label>
            <div className="card-element-wrapper">
              <CardElement 
              
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: 'black',
                      '::placeholder': {
                        color: '#484848',
                      },
                      iconColor: '#6772e5',
                    },
                    invalid: {
                      color: '#9e2146',
                    },
                  },
                }}
                className="card-element"
              />
            </div>
          </div>
        </div>
        
        <div className="order-summary mb-4">
          {/* <div className="summary-item">
            <span className="summary-label">Plan:</span>
            <span className="summary-value">{selectedPlan?.name}</span>
          </div> */}
          {/* <div className="summary-item">
            <span className="summary-label">Users:</span>
            <span className="summary-value">{userCount}</span>
          </div> */}
          <div className="summary-item total">
            <span className="summary-label">Total Amount:</span>
            <span className="summary-value">${calculateUserTotal()}</span>
          </div>
        </div>

        <div className="payment-button-container ">
          <button 
            className="pay-now-button bg-c-gradient1" 
            type="submit" 
            disabled={!stripe || loading}
          >
            {loading ? (
              <span className="loading-content">
                <i className="fas fa-spinner fa-spin me-2"></i>
                Processing...
              </span>
            ) : (
              <span className="button-content">
                <i className="fas fa-lock me-2"></i>
                Pay Now
              </span>
            )}
          </button>
        </div>
        
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
          </div>
        )}
      </form>
    );
  };
// console.log("orgainzation registera----------------------")
  const initials = { name: auth?.user?.name, email: auth?.user?.email, message: "" };
  const cFormik = useFormik({
    initialValues: initials,
    validationSchema: customPackage,
    onSubmit: async (values) => {
      setbtnLoader(true);
      let data = {
        name: values.name,
        email: values.email,
        message: values.message,
      };

      let url = api_url + "/contact/sales";
      try {
        const response = await axios.post(url, data, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });
        if (response.data.success) {
          setrequestSubmitted(true);
          cFormik.resetForm();
          setbtnLoader(false);
          // setopen(false);
        }
      } catch (error) {}
    },
  });

  // Success Screen Component
  const SuccessScreen = () => {
    return (
      <div className="success-screen">
        <div className="success-content">
          <div className="success-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <h2 className="success-title">Subscription Successful!</h2>
          <p className="success-description">
          We’ve successfully processed your payment and your subscription is now active. Before you can start using all the features, please verify your email address to finalize your account setup.
          </p>
          <button 
            className="success-button "
            onClick={() => navigate("/dashboard")}
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="">
      <div className="side-layout">
        <div className="row h-100">
          {!register && (
            <div className={`col-md-3 p-0 side-image h-100 bg-c-body p-5 d-flex align-items-center justify-content-center`}>
              <div className="wrap text-center">
                <div className={`logo-wrap mx-auto big p-5`}>
                  <img src="/assets/media/logo.png" className="img-fluid" alt="" />
                </div>
                {/* {regtoken && ( */}
                <button className="btn bg-c-gradient text-white" onClick={logout}>
                  Logout
                </button>
                {/* )} */}
              </div>
            </div>
          )}
          <div className={`d-flex align-items-center py-3 position-relative h-100 overflow-y-scroll ${register ? "col-md-12" : "col-md-9"}`}>
            {loader && <Loader />}
            {subscribedSuccess ? (
              <SuccessScreen />
            ) : (
            <div className="container ">
              <div className="row">
                <div className="col-md-12 pb-3">
                  <h1 className="text-center mb-3 fs-2 text-black fw-bold">
                 {showCheckout?   "Payment Information" : "Select Package"}
                    </h1>
                </div>
              </div>
              {/* <form> */}
              <div  className="row  justify-content-center align-items-center  ">
                <div className={`row ${selectedPlan ? "col-md-6" : "col-md-6"} px-4`}>
               

                  {plans
                 
                    .map((plan) => {
                      let features = JSON.parse(plan.details).marketing_features;

                      return (
                        <div className={`showScroll p-1  animate__animated animate__fadeInUp ${selectedPlan ? (selectedPlan.plan_product_id == plan.plan_product_id ? "col-12" : "d-none") : "col-12"}`} key={plan.id}>
                          <div 
                                    // style={{height:"450px"}}               // className={`card h-100 p-3 shadow ${selectedPlan.plan_product_id == plan.plan_product_id ? "bg-c-gradient1" : "bg-c-gradient "} text-white  border-radius-30`}
                                                   className={`card p-3 py-4 px-4 shadow ${selectedPlan.plan_product_id == plan.plan_product_id ? "bg-black" : "bg-black "} text-white  border-radius-30`}
                          >
                            <h6 className="fw-bold ">
                              {plan.name}
                              {plan.amount == 0 && " (CUSTOM)"}
                            </h6>
                            {plan.amount > 0 ? (
                              <h2 className=" fw-bold">
                                <span className="fs-1 text-white">$</span>
                                <span className="price fs-1">{billingType == "monthly" ? plan.amount : plan.amount * 12}/-</span>
                              </h2>
                            ) : (
                              <h3 className="fw-bold my-2">
                                <span className="text-c-secondary">Price</span> on Request
                              </h3>
                            )}
                            <p className="small text-capitalize">
                              <span className="text-uppercase">{plan.currency}</span>/{billingType}
                            </p>
                            <ul className="list-group list-group-flush  pe-1">
                              {features &&
                                features.map((feature, index) => {
                                  return (
                                    <li key={index} className="list-group-item bg-transparent text-white fs-12 px-0 py-2">
                                      ✔ {feature.name}
                                    </li>
                                  );
                                })}
                            </ul>
                            {/* {plan.amount == 0 ? (
                              <button
                                className={`btn btn-light mt-3 ${selectedPlan.plan_product_id == plan.plan_product_id ? "disabled" : ""}`}
                                onClick={() => {
                                  setopen(true);
                                }}
                                type="button"
                              >
                                {requestSubmitted ? "Requested" : "Contact Us"}
                              </button>
                            ) : (
                              <>
                                {auth?.organization && auth.organization?.plan_id ? (
                                  auth.organization?.plan_id == plan.plan_product_id ? (
                                    <>
                                      <p className="btn border-white text-white m-0 mt-3">Current Plan</p>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        className={`btn btn-light mt-3 ${selectedPlan.plan_product_id == plan.plan_product_id ? "disabled" : ""}`}
                                        onClick={() => {
                                          setselectedPlan(plan);
                                          setshowCheckout(true);
                                          setTotalPrice(plan.amount);
                                        }}
                                        type="button"
                                      >
                                        {selectedPlan.plan_product_id == plan.plan_product_id ? "Selected" : "Upgrade Plan"}
                                      </button>
                                    </>
                                  )
                                ) : (
                                  <>
                                    <button
                                      className={`btn btn-light mt-3 ${selectedPlan.plan_product_id == plan.plan_product_id ? "disabled" : ""}`}
                                      onClick={() => {
                                        setselectedPlan(plan);
                                        setshowCheckout(true);
                                        setTotalPrice(plan.amount);
                                      }}
                                      type="button"
                                    >
                                      {selectedPlan.plan_product_id == plan.plan_product_id ? "Selected" : "Buy Now"}
                                    </button>
                                  </>
                                )}
                              </>
                            )} */}
                          </div>
                        </div>
                      );
                    })}
                  {showCheckout && (
                    <button
                      type="button"
                      className="btn bg-c-gradient px-3 text-white  w-fit mx-auto mt-2"
                      onClick={() => {
                     
                        setshowCheckout(false);
                      }}
                    >
                      Change Plan
                    </button>
                  )}
                </div>
                <div className="col-md-6 ">
           {  ! showCheckout&&       <div className="row align-items-start showScroll  ">
              {/* Counter Component */}
              <div className="col-12 mb-4">
                <div className="bg-[#F4F4F4]  border-black rounded-3 p-4 py-5 counter-container  border-[#DFDFDF]">
                  <div className="d-flex border-dark align-items-center border rounded-pill px-3 py-2 justify-content-between">
                    <div className="d-flex align-items-center">
                      {/* <div className="bg-c-gradient rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '50px', height: '50px'}}>
                        <i className="fas fa-user text-white"></i>
                      </div> */}
                      <div>
                        <h6 className="mb-0 fw-bold">User</h6>
                        {/* <small className="text-muted">Number of users</small> */}
                      </div>
                    </div>
                    <div className="d-flex align-items-center">
                      <button 
                        className="btn btn-outline-dark rounded-circle me-3" 
                        style={{width: '40px', height: '40px'}}
                        onClick={decrementCount}
                        disabled={userCount <= 1}
                      >
                        <i className="fas fa-minus"></i>
                      </button>
                      <span className="fw-bold fs-5 " style={{minWidth: '50px', textAlign: 'center'}}>
                        {userCount}
                      </span>
                      <button 
                        className="btn btn-outline-dark rounded-circle ms-3" 
                        style={{width: '40px', height: '40px'}}
                        onClick={incrementCount}
                        disabled={userCount >= 5}
                      >
                        <i className="fas fa-plus"></i>
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-top">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className=" text-dark">Price per user:</span>
                      <span className="fw-bold text-dark">${selectedPlan?.amount||0}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <span className="fw-bold text-dark">Total Charges:</span>
                      <span className="fw-bold fs-5 text-dark">${calculateUserTotal()}</span>
                    </div>
                  </div>
                </div>
              </div>
                    </div>}
                  {showCheckout && (
                    <div className="row align-items-start showScroll">
        
                      <div className="col-md-11 checkout-container mx-auto">
                        {/* <div className="checkout-header">
                          <h4 className="checkout-title">Secure Payment</h4>
                          <p className="checkout-subtitle">Enter your card details to complete the purchase</p>
                        </div> */}

                        <Elements stripe={stripePromise}>
                          <CheckoutForm />
                        </Elements>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {/* </form> */}
         {  !showCheckout&&   <div className="col-md-12 d-flex justify-content-center">
              <button
              style={{maxWidth:"470px",minHeight:"50px"}}
                                        className={`btn btn-light py-2 w-75  mt-4 bg-c-gradient1 text-white rounded`}
                                        onClick={() => {
                                          // setselectedPlan(plan);
                                          setshowCheckout(true);
                                          // setTotalPrice(plan.amount);
                                        }}
                                        type="button"
                                      >
                                      Buy Now
                                      </button>   
              </div>}
            </div>
            )}
          </div>
        </div>
      </div>
      <Modal
        open={open}
        onClose={() => {
          setopen(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-6 border-radius-10" }}
      >
        <div className="card p-3 border-0">
          {requestSubmitted ? (
            <div className="text-center">
              <p>Your request has been submitted, We will get back to you soon.</p>
              <button className="btn bg-c-gradient text-white w-fit" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <form onSubmit={cFormik.handleSubmit}>
              <div className="wrap mb-3">
                <label htmlFor="name">Name:</label>
                <input type="text" className="form-control" name="name" value={cFormik.values.name} onChange={cFormik.handleChange} />
                <FieldError field={"name"} formik={cFormik} />
              </div>
              <div className="wrap mb-3">
                <label htmlFor="email">Email:</label>
                <input type="email" className="form-control" name="email" value={cFormik.values.email} onChange={cFormik.handleChange} />
                <FieldError field={"email"} formik={cFormik} />
              </div>
              <div className="wrap mb-3">
                <label htmlFor="message">Plan Details:</label>
                <textarea name="message" className="form-control" rows={6} value={cFormik.values.message} onChange={cFormik.handleChange}></textarea>
                <FieldError field={"message"} formik={cFormik} />
              </div>
              <div className="text-center">
                <Submit_Button text={"Submit"} classes={"btn btn-c-primary"} btnLoader={btnLoader} />
              </div>
            </form>
          )}
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default PlansInvdivisual;
