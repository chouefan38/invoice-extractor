import * as pdfjsLib from 'pdfjs-dist';

// 设置worker路径
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface InvoiceData {
  fileName: string;
  invoiceAmount: string | null; // 开票总金额
  handlingFee: string | null;   // 手续费
  serviceFee: string | null;    // 服务费
  price: string | null;         // 价款
  tax: string | null;           // 税金
  invoiceNumber: string | null; // 发票号码
  invoiceDate: string | null;   // 开票日期
  sellerName: string | null;    // 销售方
}

/**
 * 从PDF文件中提取文本
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' '); // 使用空格连接，避免粘连
    fullText += pageText + '\n';
  }
  
  return fullText;
}

/**
 * 解析表格结构，识别项目名称、金额和税额
 */
function parseTableStructure(text: string): { projectNames: string[], amounts: string[], taxAmounts: string[] } {
  // 简单的分行处理
  // 注意：PDF提取的文本可能不像Python中pdftotext那样保留完美的行结构
  // 这里我们需要更灵活的处理方式
  
  const projectNames: string[] = [];
  const amounts: string[] = [];
  const taxAmounts: string[] = [];
  
  // 查找项目名称
  if (text.includes('*经纪代理服务*手续费')) {
    projectNames.push('手续费');
  }
  if (text.includes('*现代服务*服务费')) {
    projectNames.push('服务费');
  }
  
  // 查找金额和税额
  // 正则表达式查找数字格式
  const numberPattern = /[\d,]+\.\d{2}/g;
  const numbers = text.match(numberPattern) || [];
  
  // 这种简单的提取在前端可能不够准确，因为失去了位置信息
  // 但对于简单的发票可能足够
  // 我们主要依赖正则匹配特定上下文
  
  return { projectNames, amounts: numbers, taxAmounts: numbers };
}

/**
 * 提取销售方名称
 */
function extractSellerName(text: string): string | null {
  // 尝试匹配 "销 称：XXXX" 或 "名称：XXXX" (在销售方区域)
  // 由于PDF文本可能是乱序的，我们尝试查找特定模式
  
  const sellerMatch = text.match(/销\s*方[\s\S]*?名\s*称[:：]\s*([^\s\n]+)/);
  if (sellerMatch) return sellerMatch[1];
  
  const nameMatch = text.match(/名\s*称[:：]\s*([^\s\n]+)/);
  // 这里需要小心，不要匹配到购买方的名称
  // 通常销售方在购买方之后，或者有明确标识
  
  return nameMatch ? nameMatch[1] : null;
}

/**
 * 使用正则表达式提取关键信息
 */
export function extractInvoiceData(text: string, fileName: string): InvoiceData {
  const result: InvoiceData = {
    fileName,
    invoiceAmount: null,
    handlingFee: null,
    serviceFee: null,
    price: null,
    tax: null,
    invoiceNumber: null,
    invoiceDate: null,
    sellerName: null,
  };
  
  // 1. 提取发票号码
  const invoiceMatch = text.match(/发票号码[:：]\s*(\d+)/);
  if (invoiceMatch) result.invoiceNumber = invoiceMatch[1];
  
  // 2. 提取开票日期
  const dateMatch = text.match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
  if (dateMatch) {
    result.invoiceDate = `${dateMatch[1]}年${dateMatch[2]}月${dateMatch[3]}日`;
  }
  
  // 3. 提取销售方名称
  result.sellerName = extractSellerName(text);
  
  // 4. 提取开票总金额（小写）
  // 查找 (小写)¥123.45 或 小写¥123.45
  const totalMatch = text.match(/[（(]小写[）)]\s*[¥￥]\s*([\d,]+\.?\d*)/) || 
                     text.match(/小\s*写\s*[）)]?\s*[¥￥]\s*([\d,]+\.?\d*)/);
                     
  if (totalMatch) {
    result.invoiceAmount = totalMatch[1].replace(/,/g, '');
  }
  
  // 5. 提取价款 (合计金额)
  // 通常在 "金额" 附近，或者 "合计" 附近
  // 这是一个简化的逻辑，因为前端提取的文本流可能丢失了表格结构
  const priceMatch = text.match(/合\s*计[\s\S]*?[¥￥]\s*([\d,]+\.?\d*)/);
  if (priceMatch) {
    result.price = priceMatch[1].replace(/,/g, '');
  }
  
  // 6. 提取税金
  const taxMatch = text.match(/税\s*额[\s\S]*?[¥￥]\s*([\d,]+\.?\d*)/);
  if (taxMatch) {
    // 注意：这可能会匹配到第一个税额，而不是合计税额
    // 如果有多个税额，通常合计在最后，但正则可能匹配第一个
    // 这里做一个简单的假设
    result.tax = taxMatch[1].replace(/,/g, '');
  }
  
  // 7. 尝试区分手续费和服务费
  // 如果总金额存在，且包含特定关键字
  if (text.includes('手续费') && !text.includes('服务费')) {
    // 假设全是手续费
    if (result.price) result.handlingFee = result.price;
  } else if (text.includes('服务费') && !text.includes('手续费')) {
    // 假设全是服务费
    if (result.price) result.serviceFee = result.price;
  } else {
    // 混合情况比较复杂，前端纯正则很难处理完美
    // 这里留空，让用户手动填写或后续优化
  }
  
  return result;
}

/**
 * 处理上传的PDF文件
 */
export async function processInvoiceFile(file: File): Promise<InvoiceData> {
  try {
    const text = await extractTextFromPdf(file);
    console.log(`Extracted text from ${file.name}:`, text.substring(0, 200) + '...');
    return extractInvoiceData(text, file.name);
  } catch (error) {
    console.error(`Error processing file ${file.name}:`, error);
    return {
      fileName: file.name,
      invoiceAmount: null,
      handlingFee: null,
      serviceFee: null,
      price: null,
      tax: null,
      invoiceNumber: null,
      invoiceDate: null,
      sellerName: null,
    };
  }
}
