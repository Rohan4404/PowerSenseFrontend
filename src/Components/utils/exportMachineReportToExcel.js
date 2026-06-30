// src/utils/exportMachineReportToExcel.js
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export const exportMachineReportToExcel = async (report) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("PowerSense Report");

  // ==================== STYLES ====================
  const titleStyle = {
    font: { size: 22, bold: true, color: { argb: "FFFFFFFF" } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3A8A" } },
    alignment: { horizontal: "center", vertical: "middle" },
  };

  const sectionHeaderStyle = (color) => ({
    font: { size: 14, bold: true, color: { argb: "FFFFFFFF" } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: color } },
    alignment: { horizontal: "center", vertical: "middle" },
  });

  const headerStyle = {
    font: { bold: true, color: { argb: "FFFFFFFF" } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF374151" } },
    alignment: { horizontal: "center", vertical: "middle", wrapText: true },
    border: {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    },
  };

  const dataStyle = {
    alignment: { horizontal: "center", vertical: "middle", wrapText: true },
    border: {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    },
  };

  let row = 1;

  // ==================== TITLE ====================
  worksheet.mergeCells(`A${row}:H${row}`);
  const titleCell = worksheet.getCell(`A${row}`);
  titleCell.value = "POWER SENSE MACHINE REPORT";
  titleCell.style = titleStyle;
  row += 2;

  // Generated At
  worksheet.getCell(`A${row}`).value = "Generated At";
  worksheet.getCell(`B${row}`).value = report.report_generated_at;
  worksheet.getCell(`A${row}`).style = dataStyle;
  worksheet.getCell(`B${row}`).style = dataStyle;
  row += 2;

  // ==================== MACHINE DETAILS ====================
  worksheet.getCell(`A${row}`).value = "MACHINE DETAILS";
  worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FF166534");
  worksheet.mergeCells(`A${row}:H${row}`);
  row++;

  const machineFields = [
    ["Machine ID", report.machine.machine_id],
    ["Machine Name", report.machine.machine_name],
    ["Table Name", report.machine.table_name],
    ["Latitude", report.machine.lat],
    ["Longitude", report.machine.lon],
    ["Status", report.machine.active ? "Active" : "Inactive"],
  ];

  machineFields.forEach(([label, value]) => {
    worksheet.getCell(`A${row}`).value = label;
    worksheet.getCell(`B${row}`).value = value;
    worksheet.getCell(`A${row}`).style = dataStyle;
    worksheet.getCell(`B${row}`).style = dataStyle;
    row++;
  });
  row++;

  // ==================== CLIENT DETAILS ====================
  if (report.client) {
    worksheet.getCell(`A${row}`).value = "CLIENT DETAILS";
    worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FF6B21A8");
    worksheet.mergeCells(`A${row}:H${row}`);
    row++;

    const clientFields = [
      ["Organization", report.client.organization_name],
      ["Admin", report.client.admin_name],
      ["Email", report.client.email],
      ["Phone", report.client.phone_no],
    ];

    clientFields.forEach(([label, value]) => {
      worksheet.getCell(`A${row}`).value = label;
      worksheet.getCell(`B${row}`).value = value;
      worksheet.getCell(`A${row}`).style = dataStyle;
      worksheet.getCell(`B${row}`).style = dataStyle;
      row++;
    });
    row++;
  }

  // ==================== SUMMARY ====================
  worksheet.getCell(`A${row}`).value = "SUMMARY";
  worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FFEA580C");
  worksheet.mergeCells(`A${row}:H${row}`);
  row++;

  Object.entries(report.summary).forEach(([key, value]) => {
    const label = key.replace(/_/g, " ").toUpperCase();
    worksheet.getCell(`A${row}`).value = label;
    worksheet.getCell(`B${row}`).value = value;
    worksheet.getCell(`A${row}`).style = dataStyle;
    worksheet.getCell(`B${row}`).style = dataStyle;
    row++;
  });
  row += 2;

  // ==================== HOURLY POWER REPORT ====================
  if (report.hourly_power_report?.length) {
    worksheet.getCell(`A${row}`).value = "HOURLY POWER REPORT";
    worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FF1E40AF");
    worksheet.mergeCells(`A${row}:H${row}`);
    row++;

    const hourlyHeaders = [
      "Hour",
      "Time Range",
      "Units(kWh)",
      "Avg Power(kW)",
      "Peak Power(kW)",
      "Duration(min)",
    ];
    hourlyHeaders.forEach((header, i) => {
      const cell = worksheet.getCell(row, i + 1);
      cell.value = header;
      cell.style = headerStyle;
    });
    row++;

    report.hourly_power_report.forEach((item) => {
      worksheet.getCell(row, 1).value = item.hour;
      worksheet.getCell(row, 2).value = item.time_range;
      worksheet.getCell(row, 3).value = item.unit_consumed;
      worksheet.getCell(row, 4).value = item.avg_power_kw;
      worksheet.getCell(row, 5).value = item.peak_power_kw;
      worksheet.getCell(row, 6).value = item.duration_minutes;

      for (let i = 1; i <= 6; i++) {
        worksheet.getCell(row, i).style = dataStyle;
      }
      row++;
    });
    row += 2;
  }

  // ==================== ALERTS ====================
  if (report.alerts?.length) {
    worksheet.getCell(`A${row}`).value = "ALERTS";
    worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FF991B1B");
    worksheet.mergeCells(`A${row}:H${row}`);
    row++;

    const alertHeaders = [
      "Alert ID",
      "Type",
      "Value",
      "Min Threshold",
      "Max Threshold",
      "Status",
      "Created At",
    ];
    alertHeaders.forEach((header, i) => {
      const cell = worksheet.getCell(row, i + 1);
      cell.value = header;
      cell.style = headerStyle;
    });
    row++;

    report.alerts.forEach((alert) => {
      worksheet.getCell(row, 1).value = alert.alert_id;
      worksheet.getCell(row, 2).value = alert.alert_type;
      worksheet.getCell(row, 3).value = alert.value;
      worksheet.getCell(row, 4).value = alert.min_threshold;
      worksheet.getCell(row, 5).value = alert.max_threshold;
      worksheet.getCell(row, 6).value = alert.status;
      worksheet.getCell(row, 7).value = alert.created_at;

      for (let i = 1; i <= 7; i++) {
        worksheet.getCell(row, i).style = dataStyle;
      }
      row++;
    });
    row += 2;
  }

  // ==================== MACHINE EVENTS ====================
  if (report.machine_events?.length) {
    worksheet.getCell(`A${row}`).value = "MACHINE EVENTS";
    worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FFF57C00");
    worksheet.mergeCells(`A${row}:H${row}`);
    row++;

    const eventHeaders = ["Event ID", "Current", "Power", "Shot", "Timestamp"];
    eventHeaders.forEach((header, i) => {
      const cell = worksheet.getCell(row, i + 1);
      cell.value = header;
      cell.style = headerStyle;
    });
    row++;

    report.machine_events.forEach((e) => {
      worksheet.getCell(row, 1).value = e.id;
      worksheet.getCell(row, 2).value = e.current;
      worksheet.getCell(row, 3).value = e.power;
      worksheet.getCell(row, 4).value = e.is_shot ? "Yes" : "No";
      worksheet.getCell(row, 5).value = e.timestamp;

      for (let i = 1; i <= 5; i++) {
        worksheet.getCell(row, i).style = dataStyle;
      }
      row++;
    });
    row += 2;
  }

  // ==================== SENSOR DATA ====================
  if (report.sensor_data?.length) {
    worksheet.getCell(`A${row}`).value = "SENSOR DATA";
    worksheet.getCell(`A${row}`).style = sectionHeaderStyle("FF00695C");
    worksheet.mergeCells(`A${row}:H${row}`);
    row++;

    const sensorHeaders = [
      "ID",
      "Current",
      "ADC",
      "Power",
      "Shot",
      "Timestamp",
    ];
    sensorHeaders.forEach((header, i) => {
      const cell = worksheet.getCell(row, i + 1);
      cell.value = header;
      cell.style = headerStyle;
    });
    row++;

    report.sensor_data.forEach((s) => {
      worksheet.getCell(row, 1).value = s.id;
      worksheet.getCell(row, 2).value = s.current;
      worksheet.getCell(row, 3).value = s.adc;
      worksheet.getCell(row, 4).value = s.power;
      worksheet.getCell(row, 5).value = s.is_shot ? "Yes" : "No";
      worksheet.getCell(row, 6).value = s.timestamp;

      for (let i = 1; i <= 6; i++) {
        worksheet.getCell(row, i).style = dataStyle;
      }
      row++;
    });
  }

  // ==================== AUTO COLUMN WIDTHS ====================
  worksheet.columns.forEach((column) => {
    let maxLength = 0;
    column.eachCell({ includeEmpty: true }, (cell) => {
      const length = cell.value ? String(cell.value).length : 10;
      if (length > maxLength) maxLength = length;
    });
    column.width = Math.min(Math.max(maxLength + 3, 12), 45);
  });

  // Freeze top rows (optional - freeze after title + headers)
  worksheet.views = [{ state: "frozen", ySplit: 5 }];

  // Save file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, `${report.machine.machine_name}_Report.xlsx`);
};
