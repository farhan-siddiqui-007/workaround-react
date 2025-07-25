import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import Cookies from "js-cookie";
import { toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Modal from "react-responsive-modal";
import { useFormik } from "formik";
import { customPackage } from "../../../../schemas/Validation";
import Submit_Button from "../../../partials/Submit_Button";
import FieldError from "../../../partials/FieldError";

const Subscription = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const stripePromise = loadStripe("pk_test_FbRFQJmunD8jvALuoekvh68Y");
  const [billingType, setbillingType] = useState("monthly");
  const [plans, setplans] = useState([]);
  const [showCheckout, setshowCheckout] = useState(false);
  const [selectedPlan, setselectedPlan] = useState("");
  const [loader, setloader] = useState(true);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [open, setopen] = useState(false);
  const [requestSubmitted, setrequestSubmitted] = useState(false);
  const [btnLoader, setbtnLoader] = useState(false);

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);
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
            Authorization: `Bearer ${auth.token}`,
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
            email: auth.user.email,
            user_id: auth.user.id,
            plan_id: selectedPlan.plan_product_id,
            organization_id: auth.organization.id,
          }),
        });
        const result = await response.json();
        setloader(false);
        setTotalPrice(selectedPlan.amount);
        if (result.success) {
          toastify("You have successfully purchased the plan.", "bg-success");
          Cookies.set("organization", JSON.stringify(result.organization));
          window.location.reload();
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
  return (
    <div>
      <div className="row">
        {plans
          .filter((item) => item.plan_type == "plan" && item.status == "active")
          .sort((a, b) => {
            if (a.amount == 0) return 1; // Agar `a.amount` 0 hai, toh `a` ko last me bhej do
            if (b.amount == 0) return -1; // Agar `b.amount` 0 hai, toh `b` ko last me bhej do
            return a.amount - b.amount; // Baaki plans ko normal ascending order me rakho
          })
          .map((plan) => {
            let features = JSON.parse(plan.details).marketing_features;

            return (
              <div className={`showScroll animate__animated animate__fadeInUp ${selectedPlan ? (selectedPlan.plan_product_id == plan.plan_product_id ? "col-11 mx-auto" : "d-none") : "col-md-4"}`} key={plan.id}>
                <div className={`card p-4 shadow ${selectedPlan.plan_product_id == plan.plan_product_id ? "bg-c-gradient1" : "bg-c-gradient"} text-white mt-4 border-radius-30`}>
                  <h6 className="fw-bold ">
                    {plan.name}
                    {plan.amount == 0 && " (CUSTOM)"}
                  </h6>
                  {plan.amount > 0 ? (
                    <h2 className=" fw-bold">
                      <span className="fs-1 text-c-primary">$</span>
                      <span className="price fs-1">{billingType == "monthly" ? plan.amount : plan.amount * 12}/-</span>
                    </h2>
                  ) : (
                    <h3 className="fw-bold">
                      <span className="text-c-secondary">Price</span> on Request
                    </h3>
                  )}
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
                  {plan.amount == 0 ? (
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
                  )}
                </div>
              </div>
            );
          })}
      </div>
      {selectedPlan && (
        <div className="col-md-11 mx-auto bg-c-gradient p-3 border-radius-15 mt-3">
          <h4 className="text-center text-white fw-bold fs-5">Enter Card Details</h4>

          <Elements stripe={stripePromise}>
            <CheckoutForm />
          </Elements>
        </div>
      )}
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
              <p className="m-0">Your request has been submitted, We will get back to you soon.</p>
              {/* <button className="btn bg-c-gradient text-white w-fit" onClick={logout}>
                Logout
              </button> */}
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

export default Subscription;
