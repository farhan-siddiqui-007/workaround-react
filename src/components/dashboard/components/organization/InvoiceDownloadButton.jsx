import React, { useState } from "react";
import { PDFDownloadLink, Document, Page, Text, View, Image, StyleSheet, pdf } from "@react-pdf/renderer";
import { assets_url } from "../../../../Data";
import { formatDate } from "../../../../assets/js/custom";

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 12 },
  header: { backgroundColor: "#f4f4f4", padding: 15, textAlign: "center", marginBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { width: 50 },
  title: { fontSize: 20, fontWeight: "bold", textAlign: "center", flex: 1 },
  section: { marginBottom: 10, padding: 10, borderBottom: "1px solid #ddd" },
  subtitle: { fontSize: 14, fontWeight: "bold", marginBottom: 5 },
  text: { fontSize: 12, marginBottom: 3 },
  table: { display: "flex", flexDirection: "column", marginTop: 10, border: "1px solid #ddd" },
  row: { flexDirection: "row", justifyContent: "space-between", padding: 5, borderBottom: "1px solid #ddd" },
  footer: { marginTop: 20, textAlign: "center" },
});

const InvoiceDocument = ({ invoiceData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Image style={styles.logo} src={`${assets_url}/media/logo-icon.png`} />
        <Text style={styles.title}>INVOICE</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.section}>
          <Text style={styles.subtitle}>Invoice Details</Text>
          <Text style={styles.text}>Invoice No: {invoiceData.invoice_no}</Text>
          <Text style={styles.text}>Date: {formatDate(invoiceData.created_at)}</Text>
          <Text style={styles.text}>Payment Type: {invoiceData.payment_type}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.subtitle}>Customer Information</Text>
          <Text style={styles.text}>Name: {invoiceData.user.name}</Text>
          <Text style={styles.text}>Email: {invoiceData.user.email}</Text>
          <Text style={styles.text}>Phone: {invoiceData.user.phone}</Text>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.subtitle}>Organization Information</Text>
        <Text style={styles.text}>Organization: {invoiceData.organization.name}</Text>
        <Text style={styles.text}>Address: {invoiceData.organization.address}</Text>
        <Text style={styles.text}>Website: {invoiceData.organization.website}</Text>
      </View>
      <View style={styles.table}>
        <View style={styles.row}>
          <Text>Plan</Text>
          <Text>Amount</Text>
        </View>
        <View style={styles.row}>
          <Text>{invoiceData.order_details[0].subscription_plan.name}</Text>
          <Text>${invoiceData.total_amount}</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <Text>Thank you for your business!</Text>
      </View>
    </Page>
  </Document>
);

const InvoiceDownloadButton = ({ invoiceData,isIndividual=false }) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    const blob = await pdf(<InvoiceDocument invoiceData={invoiceData} />).toBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceData.invoice_no}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setLoading(false);
  };

  return (
   isIndividual ? 
      <button
       style={{fontSize:"0.8rem",}}
       onClick={handleDownload} className="btn  bg-c-gradient1 text-white    btn-sm">
        {loading ? "Generating PDF..." : <span>Download Invoice</span>}
      </button>
      :
      <button onClick={handleDownload} className="btn btn-c-primary btn-sm">
        {loading ? "Generating PDF..." : <span>Download Invoice</span>}
      </button>
  );
};

export default InvoiceDownloadButton;
