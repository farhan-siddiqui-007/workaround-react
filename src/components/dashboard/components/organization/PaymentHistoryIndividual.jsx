import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { formatDate } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import { CSVLink } from "react-csv"; // Importing CSVLink for export functionality
import DatePicker from "react-multi-date-picker";
import { DateObject } from "react-multi-date-picker";
import InvoiceDownloadButton from "./InvoiceDownloadButton";

const PaymentHistory = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [values, setValues] = useState([new DateObject().subtract(1, "days"), new DateObject().add(1, "days")]);

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getTransactions = async () => {
    let url = `${api_url}/organization/transaction/history`;
    try {
      const response = await axios.post(
        url,
        { organization_id: auth.organization.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      let res = response.data?.data;
      res = res.reverse();
      setData(res);
      setFilteredData(res);
      setloader(false);
    } catch (error) {}
  };

  useEffect(() => {
    getTransactions();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value === "") {
      setFilteredData(data);
    } else {
      const filtered = data.filter(
        (payment) =>
          payment.invoice_no.toLowerCase().includes(e.target.value.toLowerCase()) ||
          payment.order_details[0]?.subscription_plan?.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
          payment.total_amount.toLowerCase().includes(e.target.value.toLowerCase()) ||
          payment.order_details[0]?.subscription_plan?.interval.toLowerCase().includes(e.target.value.toLowerCase()) ||
          formatDate(payment.created_at).toLowerCase().includes(e.target.value.toLowerCase())
      );
      setFilteredData(filtered);
    }
  };

  const columns = [
    {
      name: "Invoice #",
      selector: (row) => row.invoice_no,
      sortable: true,
    },
    {
      name: "Plan",
      selector: (row) => row?.order_details[0]?.subscription_plan?.name,
    },
    {
      name: "Interval",
      center: "center",
      selector: (row) => <span className="text-capitalize">{row?.order_details[0]?.subscription_plan?.interval}</span>,
    },
    {
      name: "Payment Type",
      center: "center",
      selector: (row) => <span className="text-capitalize">{row.payment_type}</span>,
    },
    {
      name: "Total Amount",
      center: "center",
      selector: (row) => `$${row.total_amount}`,
      
    },
    {
      name: "Date",
      center: "center",
      selector: (row) => formatDate(row.created_at),
    },
    {
      name: "Invoice",
      center: "center",
      selector: (row) => <InvoiceDownloadButton isIndividual={true} invoiceData={row} />,
    },
  ];

  const headers = [
    { label: "Invoice #", key: "invoice_no" },
    { label: "Plan", key: "order_details[0].subscription_plan.name" },
    { label: "Interval", key: "order_details[0].subscription_plan.interval" },
    { label: "Payment Type", key: "payment_type" },
    { label: "Total Amount", key: "total_amount" },
    { label: "Date", key: "created_at" },
  ];

  const filterByDate = () => {
    if (values) {
      const start = values[0].format("DD-MMM-YYYY");
      let end;
      if (values[1]) {
        end = values[1].format("DD-MMM-YYYY");
      } else {
        end = start;
      }

      const filtered = data.filter((row) => {
        const rowDate = formatDate(row.created_at);

        return rowDate >= start && rowDate <= end;
      });

      setFilteredData(filtered);
    } else {
      setFilteredData(data); // Reset if no date range is selected
    }
  };

  return (
    <div>
      {loader && <Loader />}

      {/* Export Button */}
      <div className="d-flex justify-content-between align-items-center">
        <div className="wrap d-flex align-items-center gap-3">
    
          <div className="d-flex align-items-center gap-3 py-3">
            <DatePicker style={{height:"50px"}} value={values} onChange={setValues} range rangeHover />
            <button className="btn btn-outline-dark btn-lg" onClick={filterByDate}>
              <i className="fa-solid fa-filter"></i>
            </button>
            <CSVLink data={filteredData} headers={headers} filename={"payment_history.csv"} className="btn px-5 py-3 rounded bg-c-gradient1 text-white btn-sm">
            Export to CSV
          </CSVLink>
            <button
              className="btn px-4 py-3 rounded bg-c-gradient text-white btn-sm"
              onClick={() => {
                setFilteredData(data);
                setValues([new DateObject().subtract(0, "days"), new DateObject().add(0, "days")]);
              }}
            >
              Clear
            </button>
          </div>
        </div>

        <input
         style={{width:"31%",padding:"0.8rem 20px",border:"1.7px solid rgba(0, 0, 0, 0.3)",borderRadius:"8.5px"}}
         type="text" placeholder="Search.." className="form-control color-dark text-dark " value={search} onChange={handleSearch} />
      </div>
      <hr />

      <DataTable 
      customStyles={{
        table:{
          style:{
            border:"1.5px solid rgba(0, 0, 0, 0.3)",
            borderRadius:"7px",
            padding:"10px 15px",
            marginTop:"20px",
          }
        },
        rows:{
          style:{
            padding:"20px 5px",
          }
        },
        cells:{
          style:{
            fontSize:"0.9rem",
            color:"rgba(0, 0, 0, 1)",
            // fontWeight:"500",
            fontFamily:"'Poppins', sans-serif",
          }
        },
        headCells:{
          style:{
            fontSize:"1rem",
            color:"rgba(0, 0, 0, 1)",
            fontWeight:"500",
            fontFamily:"'Poppins', sans-serif",
          }
        }
      }}
      columns={columns} 
      data={filteredData}
       progressPending={loader}
      pagination
       highlightOnHover
        pointerOnHover
         noDataComponent={!loader && <div className="text-danger">No transaction found.</div>} />
    </div>
  );
};

export default PaymentHistory;
