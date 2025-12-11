import * as XLSX from 'xlsx';
import { InvoiceData } from './extractor';

export function exportToExcel(data: InvoiceData[], filename: string = 'invoice_summary.xlsx') {
  // 准备数据
  const rows = data.map(item => ({
    '开票方': item.sellerName || '',
    '实际开票总金额（需填写）': item.invoiceAmount ? parseFloat(item.invoiceAmount) : '',
    '手续费(开票名称；经纪代理服务-手续费）': item.handlingFee ? parseFloat(item.handlingFee) : '',
    '服务费（开票名称；现代服务--服务费）': item.serviceFee ? parseFloat(item.serviceFee) : '',
    '实际价款（需填写）': item.price ? parseFloat(item.price) : '',
    '实际税金（需填写）': item.tax ? parseFloat(item.tax) : '',
    '发票号码': item.invoiceNumber || '',
    '开票日期': item.invoiceDate || '',
    '文件名': item.fileName
  }));

  // 创建工作簿
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);

  // 设置列宽
  const wscols = [
    { wch: 25 }, // 开票方
    { wch: 20 }, // 总金额
    { wch: 25 }, // 手续费
    { wch: 25 }, // 服务费
    { wch: 15 }, // 价款
    { wch: 15 }, // 税金
    { wch: 20 }, // 发票号码
    { wch: 15 }, // 开票日期
    { wch: 20 }, // 文件名
  ];
  ws['!cols'] = wscols;

  // 添加到工作簿
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  // 导出文件
  XLSX.writeFile(wb, filename);
}
