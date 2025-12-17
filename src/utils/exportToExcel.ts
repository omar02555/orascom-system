import * as XLSX from 'xlsx';

interface Hazard {
  activity: string;
  potential_hazard: string;
  unmitigated_likelihood: number;
  unmitigated_severity: number;
  unmitigated_risk_rate: number;
  recommended_control: string;
  controlled_likelihood: number;
  controlled_severity: number;
  controlled_risk_rate: number;
}

export const exportToExcel = (hazards: any[], activityTitle: string = 'Risk Assessment') => {
  // Prepare data for Excel matching F-HSE-001 format
  const excelData = hazards.map((hazard, index) => ({
    '#': index + 1,
    'Activity': hazard.activity || activityTitle,
    'Potential Hazards': hazard.potential_hazard,
    'Unmitigated L': hazard.unmitigated_likelihood,
    'Unmitigated S': hazard.unmitigated_severity,
    'Unmitigated R': hazard.unmitigated_risk_rate,
    'Recommended Control': hazard.recommended_control,
    'Controlled L': hazard.controlled_likelihood,
    'Controlled S': hazard.controlled_severity,
    'Controlled R': hazard.controlled_risk_rate,
  }));

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  ws['!cols'] = [
    { wch: 5 },   // #
    { wch: 30 },  // Activity
    { wch: 40 },  // Potential Hazards
    { wch: 8 },   // Unmitigated L
    { wch: 8 },   // Unmitigated S
    { wch: 8 },   // Unmitigated R
    { wch: 60 },  // Recommended Control
    { wch: 8 },   // Controlled L
    { wch: 8 },   // Controlled S
    { wch: 8 },   // Controlled R
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Risk Assessment Register');

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `F-HSE-001_${activityTitle.replace(/[^a-z0-9]/gi, '_')}_${timestamp}.xlsx`;

  // Write file
  XLSX.writeFile(wb, filename);
};