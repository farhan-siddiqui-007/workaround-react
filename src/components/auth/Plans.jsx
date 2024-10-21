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

const stripePromise = loadStripe("pk_test_FbRFQJmunD8jvALuoekvh68Y");

const Plans = ({ auth, token, register }) => {
  const navigate = useNavigate();
  const location = useLocation();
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
  const [selectedPlan, setselectedPlan] = useState("");
  const [loader, setloader] = useState(true);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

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

  useEffect(() => {
    calculateTotalPrice();
  }, [selectedAddons]);

  useEffect(() => {
    getPlans();
  }, []);

  const getPlans = async () => {
    let url = api_url + "/sync/plan";
    try {
      const response = await axios.post(
        url,
        {},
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

        const response = await fetch(api_url + "/create-payment-intent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            payment_method: paymentMethod.id,
            email: getState.user ? getState.user.email : auth.user.email,
            user_id: getState.user ? getState.user.id : auth.user.id,
            plan_id: selectedPlan.plan_product_id,
            organization_id: getState.organization ? getState.organization.id : auth.organization.id,
            addons: addonIds,
          }),
        });
        const result = await response.json();
        setloader(false);
        setTotalPrice(selectedPlan.amount);
        if (result.success) {
          toastify("You have successfully purchased the plan.", "bg-success");
          Cookies.set("organization", JSON.stringify(result.organization));
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        }

        setLoading(false);
        // if (result.error) {
        //   setError(result.error);
        // } else {
        // }
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <CardElement className="form-control" />
        <div className="d-flex justify-content-between align-items-center mt-3">
          <p className="text-white text-center fw-bold m-0">Total Price: ${totalPrice}</p>
          <button className="btn bg-c-gradient1 rounded-pill text-white d-block" type="submit" disabled={!stripe || loading}>
            {loading ? "Processing..." : "Pay Now"}
          </button>
        </div>
        {error && <div>{error}</div>}
      </form>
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
            <div className="container">
              {/* <form> */}
              <div className="row">
                <div className={`row ${selectedPlan ? "col-md-4" : "p-0"}`}>
                  <div className="col-md-12">
                    {plans.length > 0 && !selectedPlan && <h1 className="text-center text-c-primary fw-bold">Choose Plan</h1>}
                    <div className="d-flex justify-content-center gap-2 mb-3 d-none">
                      <button
                        className={`btn rounded-0 btn-outline-dark btn-sm ${billingType == "monthly" ? "bg-dark text-white" : ""}`}
                        onClick={() => {
                          setbillingType("monthly");
                        }}
                      >
                        Monthly Billing
                      </button>
                      <button
                        className={`btn rounded-0 btn-outline-dark btn-sm ${billingType == "yearly" ? "bg-dark text-white" : ""}`}
                        onClick={() => {
                          setbillingType("yearly");
                        }}
                      >
                        Annual Billing
                      </button>
                    </div>
                  </div>

                  {plans
                    .filter((item) => item.plan_type == "plan" && item.status == "active")
                    .sort((a, b) => a.amount - b.amount)
                    .map((plan) => {
                      let features = JSON.parse(plan.details).marketing_features;

                      return (
                        <div className={`showScroll animate__animated animate__fadeInUp ${selectedPlan ? (selectedPlan.plan_product_id == plan.plan_product_id ? "col-12" : "d-none") : "col-md-4"}`} key={plan.id}>
                          <div className={`card p-4 shadow ${selectedPlan.plan_product_id == plan.plan_product_id ? "bg-c-gradient1" : "bg-c-gradient"} text-white mt-4 border-radius-30`}>
                            <h6 className="fw-bold ">{plan.name}</h6>
                            <h2 className=" fw-bold">
                              <span className="fs-1 text-c-primary">$</span>
                              <span className="price fs-1">{billingType == "monthly" ? plan.amount : plan.amount * 12}/-</span>
                            </h2>
                            <p className="small text-capitalize">
                              <span className="text-uppercase">{plan.currency}</span>/{billingType}
                            </p>
                            <ul className="list-group list-group-flush planFeatures pe-1">
                              {features &&
                                features.map((feature, index) => {
                                  return (
                                    <li key={index} className="list-group-item bg-transparent text-white fs-12 px-0 py-1">
                                      ✔ {feature.name}
                                    </li>
                                  );
                                })}
                            </ul>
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
                          </div>
                        </div>
                      );
                    })}
                  {showCheckout && (
                    <button
                      type="button"
                      className="btn btn-c-accent2 w-fit mx-auto mt-1"
                      onClick={() => {
                        setSelectedAddons([]);
                        setselectedPlan("");
                        setshowCheckout(false);
                      }}
                    >
                      Change Plan
                    </button>
                  )}
                </div>
                <div className="col-md-8">
                  {showCheckout && (
                    <div className="row align-items-start showScroll">
                      <div className="col-md-12 py-3">
                        <h4 className="fw-bold fs-5">Add Ons</h4>
                        {/* <ul className="list-unstyled m-0 addonFeatures pe-1">
                              {plans
                                .filter((item) => item.plan_type == "Add-On" || (item.plan_type == "Add On" && item.status == "active"))
                                .map((addon, index) => {
                                  return (
                                    <li
                                      onChange={() => {
                                        handleCheckboxChange(addon);
                                      }}
                                      key={index}
                                      className="justify-content-between d-flex align-items-center bg-c-gradient text-white p-2 py-2 border-radius-10 mt-1"
                                    >
                                      <span>
                                        <input type="checkbox" className="form-check-input" />
                                        <span className="fs-12 ms-1">{addon.name}</span>
                                      </span>
                                      <span className="fs-14 fw-bold">${addon.amount}</span>
                                    </li>
                                  );
                                })}
                            </ul> */}
                        <ul className="list-unstyled row addonFeatures pe-1">
                          {plans
                            // .filter((item) => item.plan_type == "Add-On" || (item.plan_type == "Add On" && item.status == "active"))
                            .map((addon, index) => {
                              return (
                                <li
                                  onChange={() => {
                                    handleCheckboxChange(addon);
                                  }}
                                  key={index}
                                  className="col-md-4 mt-2 p-1 animate__animated animate__flipInY"
                                >
                                  <input type="checkbox" id={`addon-${index}`} className="addon-checkbox" hidden />
                                  <label htmlFor={`addon-${index}`} className="p-1 py-4 border-radius-10 text-white h-100 w-100">
                                    <span className="fs-12 text-center d-block">{addon.name}</span>
                                    <span className="fs-2 text-center d-block fw-bold">${addon.amount}</span>
                                  </label>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                      <div className="col-md-11 bg-c-gradient p-3 border-radius-15 mx-auto">
                        <h4 className="text-center text-white fw-bold fs-5">Enter Card Details</h4>

                        <Elements stripe={stripePromise}>
                          <CheckoutForm />
                        </Elements>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {/* </form> */}
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Plans;
