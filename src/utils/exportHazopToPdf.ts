import jsPDF from 'jspdf';
import type { HazopDeviation } from '@/pages/HazopStudy';
import type { HazopFormData } from '@/components/HazopForm';

// Orascom brand colors
const ORASCOM_NAVY = [30, 58, 95] as const; // hsl(216, 59%, 24%) converted to RGB
const ORASCOM_GRAY = [140, 143, 147] as const;
const WHITE = [255, 255, 255] as const;
const LIGHT_GRAY = [245, 245, 245] as const;
const RISK_HIGH = [220, 38, 38] as const;
const RISK_MEDIUM = [234, 179, 8] as const;
const RISK_LOW = [34, 197, 94] as const;

interface RiskColors {
  bg: readonly [number, number, number];
  text: readonly [number, number, number];
}

const getRiskColors = (level: string | undefined): RiskColors => {
  switch (level?.toLowerCase()) {
    case 'high':
      return { bg: RISK_HIGH, text: WHITE };
    case 'medium':
      return { bg: RISK_MEDIUM, text: [0, 0, 0] as const };
    case 'low':
      return { bg: RISK_LOW, text: WHITE };
    default:
      return { bg: LIGHT_GRAY, text: [0, 0, 0] as const };
  }
};

export const exportHazopToPdf = (
  deviations: HazopDeviation[],
  formData: HazopFormData,
  studyTitle: string = 'HAZOP_Study'
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;

  // Helper function to add header to each page
  const addHeader = (pageNum: number, totalPages: number) => {
    // Header background
    doc.setFillColor(...ORASCOM_NAVY);
    doc.rect(0, 0, pageWidth, 20, 'F');

    // Company name
    doc.setTextColor(...WHITE);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('ORASCOM CONSTRUCTION', margin, 10);

    // Document title
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('HAZOP Study Report - HSE-P-04 Compliant', margin, 16);

    // Page number
    doc.setFontSize(8);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin - 25, 10);

    // Date
    const date = new Date().toLocaleDateString('en-GB');
    doc.text(`Date: ${date}`, pageWidth - margin - 25, 16);
  };

  // Helper function to add footer
  const addFooter = () => {
    doc.setFillColor(...ORASCOM_GRAY);
    doc.rect(0, pageHeight - 8, pageWidth, 8, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(7);
    doc.text('Orascom Construction - Risk Management System | IEC 61882 / Orascom HSE-P-04 Compliant', margin, pageHeight - 3);
    doc.text('CONFIDENTIAL', pageWidth - margin - 25, pageHeight - 3);
  };

  // Calculate total pages (cover + data pages)
  const deviationsPerPage = 3;
  const dataPages = Math.ceil(deviations.length / deviationsPerPage);
  const totalPages = 1 + dataPages; // Cover + data pages

  // --- COVER PAGE ---
  addHeader(1, totalPages);

  // Main title
  doc.setTextColor(...ORASCOM_NAVY);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('HAZOP STUDY REPORT', pageWidth / 2, 50, { align: 'center' });

  // Study title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.title || studyTitle, pageWidth / 2, 65, { align: 'center' });

  // Decorative line
  doc.setDrawColor(...ORASCOM_NAVY);
  doc.setLineWidth(1);
  doc.line(margin + 50, 75, pageWidth - margin - 50, 75);

  // Study information box
  const boxY = 85;
  doc.setFillColor(...LIGHT_GRAY);
  doc.roundedRect(margin + 30, boxY, contentWidth - 60, 70, 3, 3, 'F');

  doc.setTextColor(...ORASCOM_NAVY);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');

  const infoStartY = boxY + 10;
  const lineHeight = 10;

  doc.text('Study Description:', margin + 40, infoStartY);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.study_description?.substring(0, 100) || 'N/A', margin + 85, infoStartY);

  doc.setFont('helvetica', 'bold');
  doc.text('Purpose:', margin + 40, infoStartY + lineHeight);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.purpose?.substring(0, 100) || 'N/A', margin + 85, infoStartY + lineHeight);

  doc.setFont('helvetica', 'bold');
  doc.text('Facility Type:', margin + 40, infoStartY + lineHeight * 2);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.facility_type || 'N/A', margin + 85, infoStartY + lineHeight * 2);

  doc.setFont('helvetica', 'bold');
  doc.text('Lifecycle Phase:', margin + 40, infoStartY + lineHeight * 3);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.lifecycle_phase || 'N/A', margin + 85, infoStartY + lineHeight * 3);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Deviations:', margin + 40, infoStartY + lineHeight * 4);
  doc.setFont('helvetica', 'normal');
  doc.text(deviations.length.toString(), margin + 85, infoStartY + lineHeight * 4);

  doc.setFont('helvetica', 'bold');
  doc.text('Scope (In):', margin + 40, infoStartY + lineHeight * 5);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.scope_in?.substring(0, 80) || 'N/A', margin + 85, infoStartY + lineHeight * 5);

  // Risk summary
  const highCount = deviations.filter(d => d.initial_risk?.level?.toLowerCase() === 'high').length;
  const mediumCount = deviations.filter(d => d.initial_risk?.level?.toLowerCase() === 'medium').length;
  const lowCount = deviations.filter(d => d.initial_risk?.level?.toLowerCase() === 'low').length;

  const summaryY = boxY + 80;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Risk Summary (Initial)', pageWidth / 2, summaryY, { align: 'center' });

  // Risk badges
  const badgeY = summaryY + 8;
  const badgeWidth = 35;
  const badgeHeight = 12;
  const badgeGap = 45;
  const startX = pageWidth / 2 - (badgeGap * 1.5);

  // High risk badge
  doc.setFillColor(...RISK_HIGH);
  doc.roundedRect(startX, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(10);
  doc.text(`HIGH: ${highCount}`, startX + badgeWidth / 2, badgeY + 8, { align: 'center' });

  // Medium risk badge
  doc.setFillColor(...RISK_MEDIUM);
  doc.roundedRect(startX + badgeGap, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(0, 0, 0);
  doc.text(`MEDIUM: ${mediumCount}`, startX + badgeGap + badgeWidth / 2, badgeY + 8, { align: 'center' });

  // Low risk badge
  doc.setFillColor(...RISK_LOW);
  doc.roundedRect(startX + badgeGap * 2, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(...WHITE);
  doc.text(`LOW: ${lowCount}`, startX + badgeGap * 2 + badgeWidth / 2, badgeY + 8, { align: 'center' });

  addFooter();

  // --- DATA PAGES ---
  let currentPage = 2;
  let deviationIndex = 0;

  while (deviationIndex < deviations.length) {
    doc.addPage();
    addHeader(currentPage, totalPages);

    let yPos = 28;

    for (let i = 0; i < deviationsPerPage && deviationIndex < deviations.length; i++) {
      const dev = deviations[deviationIndex];

      // Deviation card
      doc.setFillColor(...LIGHT_GRAY);
      doc.roundedRect(margin, yPos, contentWidth, 52, 2, 2, 'F');

      // Header row
      doc.setFillColor(...ORASCOM_NAVY);
      doc.roundedRect(margin, yPos, contentWidth, 8, 2, 2, 'F');
      doc.rect(margin, yPos + 4, contentWidth, 4, 'F'); // Square bottom corners

      doc.setTextColor(...WHITE);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(`${dev.deviation_id} | ${dev.node_id}: ${dev.node_description?.substring(0, 40) || 'N/A'}`, margin + 3, yPos + 5.5);

      const riskColors = getRiskColors(dev.initial_risk?.level);
      doc.setFillColor(...riskColors.bg);
      doc.roundedRect(pageWidth - margin - 25, yPos + 1, 22, 6, 1, 1, 'F');
      doc.setTextColor(...riskColors.text);
      doc.setFontSize(7);
      doc.text(dev.initial_risk?.level || 'N/A', pageWidth - margin - 14, yPos + 5, { align: 'center' });

      // Content rows
      const contentY = yPos + 12;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(7);

      // Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('Parameter:', margin + 3, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.parameter || 'N/A', margin + 22, contentY);

      doc.setFont('helvetica', 'bold');
      doc.text('Guideword:', margin + 50, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.guideword || 'N/A', margin + 70, contentY);

      doc.setFont('helvetica', 'bold');
      doc.text('Deviation:', margin + 100, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.deviation?.substring(0, 50) || 'N/A', margin + 118, contentY);

      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('Causes:', margin + 3, contentY + 6);
      doc.setFont('helvetica', 'normal');
      const causesText = Array.isArray(dev.causes) ? dev.causes.slice(0, 3).join('; ') : dev.causes;
      doc.text(causesText?.substring(0, 120) || 'N/A', margin + 18, contentY + 6);

      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('Safeguards:', margin + 3, contentY + 12);
      doc.setFont('helvetica', 'normal');
      const safeguardsText = Array.isArray(dev.existing_safeguards) ? dev.existing_safeguards.slice(0, 2).join('; ') : dev.existing_safeguards;
      doc.text(safeguardsText?.substring(0, 120) || 'N/A', margin + 24, contentY + 12);

      // Row 4
      doc.setFont('helvetica', 'bold');
      doc.text('Recommendations:', margin + 3, contentY + 18);
      doc.setFont('helvetica', 'normal');
      const recsText = Array.isArray(dev.recommendations) ? dev.recommendations.slice(0, 2).join('; ') : dev.recommendations;
      doc.text(recsText?.substring(0, 115) || 'N/A', margin + 32, contentY + 18);

      // Row 5 - Risk comparison
      doc.setFont('helvetica', 'bold');
      doc.text('Risk:', margin + 3, contentY + 24);

      doc.setFont('helvetica', 'normal');
      doc.text(`Initial: ${dev.initial_risk?.risk || 'N/A'}`, margin + 15, contentY + 24);
      doc.text(`Current: ${dev.current_risk?.risk || 'N/A'}`, margin + 50, contentY + 24);
      doc.text(`Residual: ${dev.residual_risk?.risk || 'N/A'}`, margin + 88, contentY + 24);

      doc.setFont('helvetica', 'bold');
      doc.text('Action Party:', margin + 130, contentY + 24);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.action_party || 'N/A', margin + 155, contentY + 24);

      doc.setFont('helvetica', 'bold');
      doc.text('Target:', margin + 200, contentY + 24);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.target_date || 'N/A', margin + 215, contentY + 24);

      // Row 6
      doc.setFont('helvetica', 'bold');
      doc.text('Assess For:', margin + 3, contentY + 30);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.assess_for || 'N/A', margin + 24, contentY + 30);

      doc.setFont('helvetica', 'bold');
      doc.text('Design Intent:', margin + 80, contentY + 30);
      doc.setFont('helvetica', 'normal');
      doc.text(dev.design_intent?.substring(0, 80) || 'N/A', margin + 105, contentY + 30);

      yPos += 56;
      deviationIndex++;
    }

    addFooter();
    currentPage++;
  }

  // Generate filename and save
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `${studyTitle.replace(/[^a-z0-9]/gi, '_')}_HAZOP_Orascom_${timestamp}.pdf`;
  doc.save(filename);
};
