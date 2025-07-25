import React, { useEffect, useState } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { api_url } from "../../../Data";
import axios from "axios";

const DownloadTemplate = ({ auth }) => {
  const [groupsData, setgroupsData] = useState();
  const [hazardsData, sethazardsData] = useState();
  const getGroup = async () => {
    const url = api_url + `/groups`;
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
      const res = response.data;
      let getNames = res.data.map((i) => i.name);
      let nameString = `['"${getNames.join(",")}"']`;
      setgroupsData(getNames);
    } catch (error) {}
  };
  const getHazards = async () => {
    const url = api_url + `/hazards-list`;
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      let getNames = res.data.map((i) => i.name);
      sethazardsData(getNames);
    } catch (error) {}
  };
  useEffect(() => {
    getGroup();
    getHazards();
  }, []);

  const handleDownload = async () => {
    const groups = groupsData;
    const hazards = hazardsData;
    const colors = ["red", "blue", "green", "yellow"];

    // Create workbook and sheets
    const workbook = new ExcelJS.Workbook();

    // Sheet 1: Template
    const templateSheet = workbook.addWorksheet("Template");
    templateSheet.columns = [
      { header: "marker_name", key: "marker_name", width: 20 },
      { header: "marker_type", key: "marker_type", width: 20 },
      { header: "internal_id", key: "internal_id", width: 20 },
      { header: "color", key: "color", width: 15 },
      { header: "longitude", key: "longitude", width: 20 },
      { header: "latitude", key: "latitude", width: 20 },
      { header: "proximity", key: "proximity", width: 15 },
      { header: "description", key: "description", width: 30 },
      { header: "1st_group", key: "first_group", width: 20 },
      { header: "2nd_group", key: "second_group", width: 20 },
      { header: "3rd_group", key: "third_group", width: 20 },
    ];
    templateSheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, size: 11 };
    });

    // Add dummy data to the first row
    templateSheet.addRow({
      marker_name: "Example Name",
      marker_type: hazardsData[0],
      internal_id: "123",
      color: "red",
      longitude: "12.3456",
      latitude: "78.9012",
      proximity: "50",
      description: "Example Description",
      first_group: groupsData[0],
      second_group: groupsData[1],
      third_group: groupsData[2],
    });

    // Add empty rows with data validation
    for (let i = 0; i < 29; i++) {
      templateSheet.addRow({});
    }

    // Add Data Validation to Template Sheet
    const addValidation = (cell, formula) => {
      cell.dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: formula,
        showErrorMessage: true,
        errorTitle: "Invalid Choice",
        error: "Please select a valid option from the dropdown.",
      };
    };

    for (let row = 2; row <= 30; row++) {
      addValidation(templateSheet.getCell(`B${row}`), [`"${hazards.join(",")}"`]); // marker_type
      addValidation(templateSheet.getCell(`I${row}`), [`"${groups.join(",")}"`]); // 1st_group
      addValidation(templateSheet.getCell(`J${row}`), [`"${groups.join(",")}"`]); // 2nd_group
      addValidation(templateSheet.getCell(`K${row}`), [`"${groups.join(",")}"`]); // 3rd_group
      addValidation(templateSheet.getCell(`D${row}`), [`"${colors.join(",")}"`]); // color
    }

    // Add borders to the sheet
    const addBorders = (sheet) => {
      sheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        });
      });
    };

    addBorders(templateSheet);

    // Save file
    // const buffer = await workbook.xlsx.writeBuffer();
    // const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    // saveAs(blob, "template_with_data.xlsx");

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

    // Blob URL creation to prevent direct browser security alert
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_with_data.xlsx";
    document.body.appendChild(a);
    a.click();

    // Cleanup
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="text-center">
      <button onClick={handleDownload} className="btn btn-c-accent2">
        Download Excel Template
      </button>
    </div>
  );
};

export default DownloadTemplate;
