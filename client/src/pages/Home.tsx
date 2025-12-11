import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { exportToExcel } from "@/lib/excel";
import { InvoiceData, processInvoiceFile } from "@/lib/extractor";
import { cn } from "@/lib/utils";
import { Download, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";

export default function Home() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setIsProcessing(true);
    const newInvoices: InvoiceData[] = [];
    let successCount = 0;
    let failCount = 0;

    try {
      for (const file of acceptedFiles) {
        if (file.type !== 'application/pdf') {
          toast.error(`Skipped ${file.name}: Not a PDF file`);
          continue;
        }

        try {
          const data = await processInvoiceFile(file);
          newInvoices.push(data);
          successCount++;
        } catch (error) {
          console.error(error);
          failCount++;
          toast.error(`Failed to process ${file.name}`);
        }
      }

      setInvoices(prev => [...prev, ...newInvoices]);
      
      if (successCount > 0) {
        toast.success(`Successfully processed ${successCount} files`);
      }
      if (failCount > 0) {
        toast.warning(`Failed to process ${failCount} files`);
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during processing");
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    }
  });

  const handleExport = () => {
    if (invoices.length === 0) {
      toast.error("No data to export");
      return;
    }
    exportToExcel(invoices);
    toast.success("Excel file exported successfully");
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all data?")) {
      setInvoices([]);
      toast.info("All data cleared");
    }
  };

  const handleDelete = (index: number) => {
    setInvoices(prev => prev.filter((_, i) => i !== index));
  };

  // Calculate totals
  const totalAmount = invoices.reduce((sum, item) => sum + (parseFloat(item.invoiceAmount || '0') || 0), 0);
  const totalTax = invoices.reduce((sum, item) => sum + (parseFloat(item.tax || '0') || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950/50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Invoice Extractor</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Extract data from PDF invoices with Swiss precision.
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleClear}
              disabled={invoices.length === 0 || isProcessing}
              className="border-slate-200 dark:border-slate-800"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
            <Button 
              onClick={handleExport}
              disabled={invoices.length === 0 || isProcessing}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 dark:shadow-none"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Area */}
          <Card className="lg:col-span-1 border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle>Upload Invoices</CardTitle>
              <CardDescription>Drag & drop PDF files here</CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                {...getRootProps()} 
                className={cn(
                  "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ease-in-out h-64 flex flex-col items-center justify-center gap-4",
                  isDragActive 
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20" 
                    : "border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                )}
              >
                <input {...getInputProps()} />
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Processing files...</p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Click or drag files to upload
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        PDF files only
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Stats */}
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Invoices</p>
                  <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100">{invoices.length}</p>
                </div>
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100">
                    ¥{totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Table */}
          <Card className="lg:col-span-2 border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[600px]">
            <CardHeader>
              <CardTitle>Extracted Data</CardTitle>
              <CardDescription>Review and verify the extracted information</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-0">
              {invoices.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 min-h-[300px]">
                  <FileText className="w-12 h-12 opacity-20" />
                  <p>No invoices processed yet</p>
                </div>
              ) : (
                <Table>
                  <TableHeader className="sticky top-0 bg-white dark:bg-slate-950 z-10">
                    <TableRow>
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Seller</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Tax</TableHead>
                      <TableHead>Invoice No.</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((invoice, index) => (
                      <TableRow key={index} className="group">
                        <TableCell className="font-mono text-xs text-slate-500">{index + 1}</TableCell>
                        <TableCell className="font-medium max-w-[150px] truncate" title={invoice.sellerName || ''}>
                          {invoice.sellerName || '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {invoice.invoiceAmount ? `¥${invoice.invoiceAmount}` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono text-slate-500">
                          {invoice.tax ? `¥${invoice.tax}` : '-'}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{invoice.invoiceNumber || '-'}</TableCell>
                        <TableCell className="text-xs whitespace-nowrap">{invoice.invoiceDate || '-'}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDelete(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
