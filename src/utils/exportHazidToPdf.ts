import jsPDF from 'jspdf';
import type { HazidHazard } from '@/pages/HazidStudy';

// Orascom brand colors
const ORASCOM_NAVY = [30, 58, 95] as const;
const ORASCOM_GRAY = [140, 143, 147] as const;
const WHITE = [255, 255, 255] as const;
const LIGHT_GRAY = [245, 245, 245] as const;
const RISK_HIGH = [220, 38, 38] as const;
const RISK_MEDIUM = [234, 179, 8] as const;
const RISK_LOW = [34, 197, 94] as const;

interface FormData {
  title: string;
  executiveSummary: string;
  purpose: string;
  scope: string;
}

const getRiskLevel = (riskRanking: string | undefined): string => {
  if (!riskRanking) return 'unknown';
  const match = riskRanking.match(/[1-6]?([A-F])/i);
  const severity = match ? match[1].toUpperCase() : null;
  
  switch (severity) {
    case 'A':
    case 'B':
      return 'high';
    case 'C':
    case 'D':
      return 'medium';
    case 'E':
    case 'F':
      return 'low';
    default:
      return 'unknown';
  }
};

const getRiskColors = (level: string): { bg: readonly [number, number, number]; text: readonly [number, number, number] } => {
  switch (level) {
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

export const exportHazidToPdf = (
  hazards: HazidHazard[],
  formData: FormData,
  studyTitle: string = 'HAZID_Study'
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
    doc.setFillColor(...ORASCOM_NAVY);
    doc.rect(0, 0, pageWidth, 20, 'F');

    doc.setTextColor(...WHITE);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('ORASCOM CONSTRUCTION', margin, 10);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('HAZID Study Report - HSE-P-04 Compliant', margin, 16);

    doc.setFontSize(8);
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin - 25, 10);

    const date = new Date().toLocaleDateString('en-GB');
    doc.text(`Date: ${date}`, pageWidth - margin - 25, 16);
  };

  const addFooter = () => {
    doc.setFillColor(...ORASCOM_GRAY);
    doc.rect(0, pageHeight - 8, pageWidth, 8, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(7);
    doc.text('Orascom Construction - Risk Management System | Orascom HSE-P-04 Compliant', margin, pageHeight - 3);
    doc.text('CONFIDENTIAL', pageWidth - margin - 25, pageHeight - 3);
  };

  // Calculate total pages
  const hazardsPerPage = 4;
  const dataPages = Math.ceil(hazards.length / hazardsPerPage);
  const totalPages = 1 + dataPages;

  // --- COVER PAGE ---
  addHeader(1, totalPages);

  // Main title
  doc.setTextColor(...ORASCOM_NAVY);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('HAZID STUDY REPORT', pageWidth / 2, 50, { align: 'center' });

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
  doc.roundedRect(margin + 30, boxY, contentWidth - 60, 55, 3, 3, 'F');

  doc.setTextColor(...ORASCOM_NAVY);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');

  const infoStartY = boxY + 10;
  const lineHeight = 10;

  doc.text('Executive Summary:', margin + 40, infoStartY);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.executiveSummary?.substring(0, 100) || 'N/A', margin + 85, infoStartY);

  doc.setFont('helvetica', 'bold');
  doc.text('Purpose:', margin + 40, infoStartY + lineHeight);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.purpose?.substring(0, 100) || 'N/A', margin + 85, infoStartY + lineHeight);

  doc.setFont('helvetica', 'bold');
  doc.text('Scope:', margin + 40, infoStartY + lineHeight * 2);
  doc.setFont('helvetica', 'normal');
  doc.text(formData.scope?.substring(0, 100) || 'N/A', margin + 85, infoStartY + lineHeight * 2);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Hazards:', margin + 40, infoStartY + lineHeight * 3);
  doc.setFont('helvetica', 'normal');
  doc.text(hazards.length.toString(), margin + 85, infoStartY + lineHeight * 3);

  doc.setFont('helvetica', 'bold');
  doc.text('MAH Count:', margin + 40, infoStartY + lineHeight * 4);
  doc.setFont('helvetica', 'normal');
  const mahCount = hazards.filter(h => h.mah === 'Yes').length;
  doc.text(mahCount.toString(), margin + 85, infoStartY + lineHeight * 4);

  // Risk summary
  const highCount = hazards.filter(h => getRiskLevel(h.risk_ranking_initial) === 'high').length;
  const mediumCount = hazards.filter(h => getRiskLevel(h.risk_ranking_initial) === 'medium').length;
  const lowCount = hazards.filter(h => getRiskLevel(h.risk_ranking_initial) === 'low').length;

  const summaryY = boxY + 65;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Risk Summary (Initial)', pageWidth / 2, summaryY, { align: 'center' });

  const badgeY = summaryY + 8;
  const badgeWidth = 35;
  const badgeHeight = 12;
  const badgeGap = 45;
  const startX = pageWidth / 2 - (badgeGap * 1.5);

  doc.setFillColor(...RISK_HIGH);
  doc.roundedRect(startX, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(10);
  doc.text(`HIGH: ${highCount}`, startX + badgeWidth / 2, badgeY + 8, { align: 'center' });

  doc.setFillColor(...RISK_MEDIUM);
  doc.roundedRect(startX + badgeGap, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(0, 0, 0);
  doc.text(`MEDIUM: ${mediumCount}`, startX + badgeGap + badgeWidth / 2, badgeY + 8, { align: 'center' });

  doc.setFillColor(...RISK_LOW);
  doc.roundedRect(startX + badgeGap * 2, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setTextColor(...WHITE);
  doc.text(`LOW: ${lowCount}`, startX + badgeGap * 2 + badgeWidth / 2, badgeY + 8, { align: 'center' });

  addFooter();

  // --- DATA PAGES ---
  let currentPage = 2;
  let hazardIndex = 0;

  while (hazardIndex < hazards.length) {
    doc.addPage();
    addHeader(currentPage, totalPages);

    let yPos = 28;

    for (let i = 0; i < hazardsPerPage && hazardIndex < hazards.length; i++) {
      const hazard = hazards[hazardIndex];

      // Hazard card
      doc.setFillColor(...LIGHT_GRAY);
      doc.roundedRect(margin, yPos, contentWidth, 38, 2, 2, 'F');

      // Header row
      doc.setFillColor(...ORASCOM_NAVY);
      doc.roundedRect(margin, yPos, contentWidth, 8, 2, 2, 'F');
      doc.rect(margin, yPos + 4, contentWidth, 4, 'F');

      doc.setTextColor(...WHITE);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(`${hazard.h_no} | ${hazard.guideword} | ${hazard.hazard_description?.substring(0, 80) || 'N/A'}`, margin + 3, yPos + 5.5);

      // MAH badge
      if (hazard.mah === 'Yes') {
        doc.setFillColor(...RISK_HIGH);
        doc.roundedRect(pageWidth - margin - 35, yPos + 1, 12, 6, 1, 1, 'F');
        doc.setTextColor(...WHITE);
        doc.setFontSize(6);
        doc.text('MAH', pageWidth - margin - 29, yPos + 5, { align: 'center' });
      }

      // Risk badge
      const riskLevel = getRiskLevel(hazard.risk_ranking_initial);
      const riskColors = getRiskColors(riskLevel);
      doc.setFillColor(...riskColors.bg);
      doc.roundedRect(pageWidth - margin - 20, yPos + 1, 17, 6, 1, 1, 'F');
      doc.setTextColor(...riskColors.text);
      doc.setFontSize(6);
      doc.text(hazard.risk_ranking_initial?.split(' ')[0] || 'N/A', pageWidth - margin - 11.5, yPos + 5, { align: 'center' });

      // Content rows
      const contentY = yPos + 12;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(7);

      // Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('Source:', margin + 3, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.source_location?.substring(0, 40) || 'N/A', margin + 18, contentY);

      doc.setFont('helvetica', 'bold');
      doc.text('Causes:', margin + 70, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.possible_causes?.substring(0, 70) || 'N/A', margin + 85, contentY);

      doc.setFont('helvetica', 'bold');
      doc.text('Top Event:', margin + 180, contentY);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.top_event?.substring(0, 40) || 'N/A', margin + 200, contentY);

      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('Consequences:', margin + 3, contentY + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.consequences?.substring(0, 100) || 'N/A', margin + 28, contentY + 6);

      doc.setFont('helvetica', 'bold');
      doc.text('Controls:', margin + 150, contentY + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.existing_controls?.substring(0, 70) || 'N/A', margin + 170, contentY + 6);

      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('Recommendations:', margin + 3, contentY + 12);
      doc.setFont('helvetica', 'normal');
      const recsText = Array.isArray(hazard.recommendations) 
        ? hazard.recommendations.slice(0, 2).join('; ')
        : hazard.recommendations;
      doc.text(recsText?.substring(0, 150) || 'N/A', margin + 32, contentY + 12);

      // Row 4 - Risk comparison and action
      doc.setFont('helvetica', 'bold');
      doc.text('Risk:', margin + 3, contentY + 18);
      doc.setFont('helvetica', 'normal');
      doc.text(`Initial: ${hazard.risk_ranking_initial?.split(' ')[0] || 'N/A'}`, margin + 15, contentY + 18);
      doc.text(`Current: ${hazard.risk_ranking_current?.split(' ')[0] || 'N/A'}`, margin + 50, contentY + 18);
      doc.text(`Residual: ${hazard.risk_ranking_residual?.split(' ')[0] || 'N/A'}`, margin + 88, contentY + 18);

      doc.setFont('helvetica', 'bold');
      doc.text('Action Party:', margin + 140, contentY + 18);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.action_party || 'N/A', margin + 165, contentY + 18);

      doc.setFont('helvetica', 'bold');
      doc.text('Target:', margin + 210, contentY + 18);
      doc.setFont('helvetica', 'normal');
      doc.text(hazard.target_date || 'N/A', margin + 225, contentY + 18);

      yPos += 42;
      hazardIndex++;
    }

    addFooter();
    currentPage++;
  }

  // Generate filename and save
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `${studyTitle.replace(/[^a-z0-9]/gi, '_')}_HAZID_Orascom_${timestamp}.pdf`;
  doc.save(filename);
};
