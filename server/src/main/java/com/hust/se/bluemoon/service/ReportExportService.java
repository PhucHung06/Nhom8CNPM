package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.entity.Invoice;
import com.hust.se.bluemoon.entity.InvoiceItem;
import com.hust.se.bluemoon.entity.InvoiceStatus;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.InvoiceRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ReportExportService {

    private static final DateTimeFormatter DT_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");

    private final InvoiceRepository invoiceRepository;

    @Transactional(readOnly = true)
    public byte[] exportInvoicesExcel(String billingPeriod, InvoiceStatus status) {
        List<Invoice> invoices = invoiceRepository.searchInvoices(null, billingPeriod, status, null);
        NumberFormat vnNumber = createVnNumberFormat();

        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("BaoCaoHoaDon");

            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            String[] headers = {
                    "STT", "Mã hóa đơn", "Kỳ thu", "Căn hộ", "Chủ hộ",
                    "Phí dịch vụ (VNĐ)", "Điện/Nước (VNĐ)", "Tổng tiền (VNĐ)",
                    "Trạng thái", "Phương thức", "Ngày thanh toán"
            };
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            BigDecimal sumTotal = BigDecimal.ZERO;
            BigDecimal sumPaid = BigDecimal.ZERO;
            int rowIdx = 1;
            for (Invoice inv : invoices) {
                Row row = sheet.createRow(rowIdx);
                row.createCell(0).setCellValue(rowIdx);
                row.createCell(1).setCellValue(inv.getInvoiceCode());
                row.createCell(2).setCellValue(inv.getBillingPeriod());
                row.createCell(3).setCellValue(inv.getHousehold().getApartment().getApartmentCode());
                row.createCell(4).setCellValue(inv.getHousehold().getHeadName());
                row.createCell(5).setCellValue(inv.getServiceFeeTotal().doubleValue());
                row.createCell(6).setCellValue(inv.getUtilityFeeTotal().doubleValue());
                row.createCell(7).setCellValue(inv.getTotalAmount().doubleValue());
                row.createCell(8)
                        .setCellValue(inv.getStatus() == InvoiceStatus.PAID ? "Đã thanh toán" : "Chưa thanh toán");
                row.createCell(9).setCellValue(inv.getPaymentMethod() != null ? inv.getPaymentMethod().name() : "");
                row.createCell(10).setCellValue(inv.getPaidAt() != null ? inv.getPaidAt().format(DT_FMT) : "");

                sumTotal = sumTotal.add(inv.getTotalAmount());
                if (inv.getStatus() == InvoiceStatus.PAID) {
                    sumPaid = sumPaid.add(inv.getTotalAmount());
                }
                rowIdx++;
            }

            Row totalRow = sheet.createRow(rowIdx + 1);
            totalRow.createCell(0).setCellValue("TỔNG CỘNG");
            totalRow.createCell(7).setCellValue(sumTotal.doubleValue());
            totalRow.createCell(8).setCellValue("Đã thu: " + vnNumber.format(sumPaid) + " VNĐ");

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw BusinessException.badRequest("Không thể xuất báo cáo Excel: " + ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public byte[] exportInvoicesPdf(String billingPeriod, InvoiceStatus status) {
        List<Invoice> invoices = invoiceRepository.searchInvoices(null, billingPeriod, status, null);
        NumberFormat vnNumber = createVnNumberFormat();

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 24, 24, 28, 28);
            PdfWriter.getInstance(document, out);
            document.open();

            com.lowagie.text.Font titleFont = resolvePdfFont(15, com.lowagie.text.Font.BOLD);
            com.lowagie.text.Font headerFont = resolvePdfFont(10, com.lowagie.text.Font.BOLD);
            com.lowagie.text.Font bodyFont = resolvePdfFont(10, com.lowagie.text.Font.NORMAL);

            String subtitle = (billingPeriod != null && !billingPeriod.isBlank())
                    ? "Kỳ thu: " + billingPeriod
                    : "Tất cả các kỳ thu";
            Paragraph title = new Paragraph("BÁO CÁO TỔNG HỢP HÓA ĐƠN - CHUNG CƯ BLUEMOON", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph sub = new Paragraph(subtitle + "\n\n", bodyFont);
            sub.setAlignment(Element.ALIGN_CENTER);
            document.add(sub);

            PdfPTable table = new PdfPTable(new float[] { 1f, 2.5f, 1.5f, 1.5f, 2.5f, 2f, 2f, 1.8f });
            table.setWidthPercentage(100);

            String[] cols = { "STT", "Mã hóa đơn", "Kỳ thu", "Căn hộ", "Chủ hộ", "Tổng tiền (VNĐ)", "Trạng thái",
                    "Phương thức" };
            for (String c : cols) {
                PdfPCell cell = new PdfPCell(new Phrase(c, headerFont));
                cell.setBackgroundColor(new Color(235, 240, 248));
                cell.setPadding(6);
                table.addCell(cell);
            }

            BigDecimal totalAll = BigDecimal.ZERO;
            BigDecimal totalPaid = BigDecimal.ZERO;
            int idx = 1;
            for (Invoice inv : invoices) {
                table.addCell(makeCell(String.valueOf(idx++), bodyFont, Element.ALIGN_CENTER));
                table.addCell(makeCell(inv.getInvoiceCode(), bodyFont, Element.ALIGN_LEFT));
                table.addCell(makeCell(inv.getBillingPeriod(), bodyFont, Element.ALIGN_CENTER));
                table.addCell(
                        makeCell(inv.getHousehold().getApartment().getApartmentCode(), bodyFont, Element.ALIGN_LEFT));
                table.addCell(makeCell(inv.getHousehold().getHeadName(), bodyFont, Element.ALIGN_LEFT));
                table.addCell(makeCell(vnNumber.format(inv.getTotalAmount()), bodyFont, Element.ALIGN_RIGHT));
                table.addCell(makeCell(inv.getStatus() == InvoiceStatus.PAID ? "Đã thu" : "Chưa thu", bodyFont,
                        Element.ALIGN_CENTER));
                table.addCell(makeCell(inv.getPaymentMethod() != null ? inv.getPaymentMethod().name() : "-", bodyFont,
                        Element.ALIGN_CENTER));

                totalAll = totalAll.add(inv.getTotalAmount());
                if (inv.getStatus() == InvoiceStatus.PAID) {
                    totalPaid = totalPaid.add(inv.getTotalAmount());
                }
            }

            document.add(table);
            document.add(new Paragraph(
                    "\nTổng số hóa đơn: " + invoices.size()
                            + " | Tổng phát hành: " + vnNumber.format(totalAll) + " VNĐ"
                            + " | Đã thu: " + vnNumber.format(totalPaid) + " VNĐ"
                            + " | Còn nợ: " + vnNumber.format(totalAll.subtract(totalPaid)) + " VNĐ",
                    headerFont));

            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw BusinessException.badRequest("Không thể xuất báo cáo PDF: " + ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public byte[] exportInvoiceReceiptPdf(Integer invoiceId) {
        Invoice inv = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hóa đơn có ID: " + invoiceId));
        NumberFormat vnNumber = createVnNumberFormat();

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            com.lowagie.text.Font titleFont = resolvePdfFont(16, com.lowagie.text.Font.BOLD);
            com.lowagie.text.Font headerFont = resolvePdfFont(11, com.lowagie.text.Font.BOLD);
            com.lowagie.text.Font bodyFont = resolvePdfFont(11, com.lowagie.text.Font.NORMAL);

            Paragraph title = new Paragraph("BIÊN LAI THU PHÍ CHUNG CƯ BLUEMOON", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            document.add(new Paragraph("\nMã hóa đơn: " + inv.getInvoiceCode(), headerFont));
            document.add(new Paragraph("Kỳ thu: " + inv.getBillingPeriod()
                    + " | Căn hộ: " + inv.getHousehold().getApartment().getApartmentCode()
                    + " | Chủ hộ: " + inv.getHousehold().getHeadName(), bodyFont));
            document.add(new Paragraph(
                    "Trạng thái: " + (inv.getStatus() == InvoiceStatus.PAID ? "ĐÃ THANH TOÁN" : "CHƯA THANH TOÁN")
                            + (inv.getPaidAt() != null
                                    ? " (" + inv.getPaidAt().format(DT_FMT) + " - " + inv.getPaymentMethod() + ")"
                                    : "")
                            + "\n\n",
                    bodyFont));

            PdfPTable table = new PdfPTable(new float[] { 3.5f, 1.2f, 1.2f, 1.8f, 2f });
            table.setWidthPercentage(100);
            for (String col : new String[] { "Khoản mục", "Số lượng", "Đơn vị", "Đơn giá", "Thành tiền (VNĐ)" }) {
                PdfPCell c = new PdfPCell(new Phrase(col, headerFont));
                c.setBackgroundColor(new Color(235, 240, 248));
                c.setPadding(6);
                table.addCell(c);
            }

            for (InvoiceItem item : inv.getItems()) {
                table.addCell(makeCell(item.getItemName(), bodyFont, Element.ALIGN_LEFT));
                table.addCell(makeCell(item.getQuantity().stripTrailingZeros().toPlainString(), bodyFont,
                        Element.ALIGN_RIGHT));
                table.addCell(makeCell(item.getUnit(), bodyFont, Element.ALIGN_CENTER));
                table.addCell(makeCell(vnNumber.format(item.getUnitPrice()), bodyFont, Element.ALIGN_RIGHT));
                table.addCell(makeCell(vnNumber.format(item.getAmount()), bodyFont, Element.ALIGN_RIGHT));
            }
            document.add(table);

            Paragraph totalP = new Paragraph("\nTỔNG CỘNG: " + vnNumber.format(inv.getTotalAmount()) + " VNĐ",
                    titleFont);
            totalP.setAlignment(Element.ALIGN_RIGHT);
            document.add(totalP);

            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw BusinessException.badRequest("Không thể xuất biên lai PDF: " + ex.getMessage());
        }
    }

    private NumberFormat createVnNumberFormat() {
        return NumberFormat.getNumberInstance(VI_LOCALE);
    }

    private PdfPCell makeCell(String text, com.lowagie.text.Font font, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "", font));
        cell.setHorizontalAlignment(align);
        cell.setPadding(5);
        return cell;
    }

    private com.lowagie.text.Font resolvePdfFont(float size, int style) {
        String[] candidates = {
                "C:/Windows/Fonts/arial.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
                "/System/Library/Fonts/Supplemental/Arial.ttf"
        };
        for (String path : candidates) {
            File f = new File(path);
            if (f.exists()) {
                try {
                    BaseFont bf = BaseFont.createFont(path, BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
                    return new com.lowagie.text.Font(bf, size, style);
                } catch (Exception ignored) {
                }
            }
        }
        return FontFactory.getFont(FontFactory.HELVETICA, size, style);
    }
}