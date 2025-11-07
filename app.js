// PDF Page Sorter - JavaScript Implementation
// Reorders PDF pages in groups of 4 with pattern: n+3, n, n+1, n+2

let pdfDoc = null;
let inputFileName = '';

// DOM Elements
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const inputFileNameEl = document.getElementById('inputFileName');
const pageCountEl = document.getElementById('pageCount');
const processBtn = document.getElementById('processBtn');
const clearBtn = document.getElementById('clearBtn');
const statusBox = document.getElementById('statusBox');

// Initialize
init();

function init() {
    // Click to browse
    dropZone.addEventListener('click', () => fileInput.click());
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    
    // Process button
    processBtn.addEventListener('click', processPDF);
    
    // Clear button
    clearBtn.addEventListener('click', clearSelection);
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

async function handleFile(file) {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
        updateStatus('Error: Please select a PDF file', 'error');
        return;
    }
    
    inputFileName = file.name;
    updateStatus('Loading PDF...');
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
        
        const pageCount = pdfDoc.getPageCount();
        
        // Update UI
        inputFileNameEl.textContent = inputFileName;
        pageCountEl.textContent = pageCount;
        fileInfo.style.display = 'block';
        processBtn.disabled = false;
        clearBtn.style.display = 'block';
        
        updateStatus(`PDF loaded successfully: ${pageCount} pages`);
    } catch (error) {
        updateStatus(`Error loading PDF: ${error.message}`, 'error');
        pdfDoc = null;
    }
}

function updateStatus(message, type = '') {
    const statusMessage = statusBox.querySelector('.status-message');
    statusMessage.textContent = message;
    statusMessage.className = 'status-message ' + type;
}

async function processPDF() {
    if (!pdfDoc) {
        updateStatus('Error: No PDF loaded', 'error');
        return;
    }
    
    processBtn.disabled = true;
    const btnText = processBtn.querySelector('.btn-text');
    const btnLoader = processBtn.querySelector('.btn-loader');
    btnText.textContent = 'Processing...';
    btnLoader.style.display = 'block';
    
    updateStatus('Processing PDF...');
    
    try {
        // Get page count
        const totalPages = pdfDoc.getPageCount();
        updateStatus(`Input PDF has ${totalPages} pages`);
        
        // Create new PDF document
        const newPdf = await PDFLib.PDFDocument.create();
        
        // Get page dimensions from first page (for blank pages)
        const firstPage = pdfDoc.getPage(0);
        const { width, height } = firstPage.getSize();
        
        // Generate page order: n+3, n, n+1, n+2 for groups of 4
        const outputOrder = [];
        let n = 1; // Start with n=1 (1-indexed)
        
        while (true) {
            // Calculate pages in this group (1-indexed)
            const pageNPlus3 = n + 3;
            const pageN = n;
            const pageNPlus1 = n + 1;
            const pageNPlus2 = n + 2;
            
            // Check if we need to process this group
            const minInGroup = Math.min(pageNPlus3, pageN, pageNPlus1, pageNPlus2);
            
            // Stop if the minimum page in this group exceeds total_pages
            if (minInGroup > totalPages) {
                break;
            }
            
            // Add pages in order: n+3, n, n+1, n+2 (1-indexed)
            outputOrder.push(pageNPlus3);
            outputOrder.push(pageN);
            outputOrder.push(pageNPlus1);
            outputOrder.push(pageNPlus2);
            
            // Move to next group: n increases by 4
            n += 4;
        }
        
        updateStatus(`Reordering ${outputOrder.length} pages...`);
        
        // Copy pages in the new order
        for (const pageNum of outputOrder) {
            // Convert to 0-indexed
            const pageIndex = pageNum - 1;
            
            if (pageIndex < totalPages) {
                // Copy existing page
                const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
                newPdf.addPage(copiedPage);
            } else {
                // Create blank page with same dimensions
                newPdf.addPage([width, height]);
            }
        }
        
        updateStatus(`Successfully reordered ${newPdf.getPageCount()} pages`);
        
        // Save PDF
        const pdfBytes = await newPdf.save();
        
        // Download
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = inputFileName.replace('.pdf', '_printable_book.pdf');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        updateStatus(`✓ Successfully converted to printable book format with ${newPdf.getPageCount()} pages!\n\nPrint double-sided, fold in half, and bind to create your beautiful book.`, 'success');
        
    } catch (error) {
        updateStatus(`✗ Error processing PDF: ${error.message}`, 'error');
        console.error('Error processing PDF:', error);
    } finally {
        processBtn.disabled = false;
        btnText.textContent = 'Convert to Printable Book';
        btnLoader.style.display = 'none';
    }
}

function clearSelection() {
    pdfDoc = null;
    inputFileName = '';
    fileInput.value = '';
    fileInfo.style.display = 'none';
    processBtn.disabled = true;
    clearBtn.style.display = 'none';
    updateStatus('Ready to convert PDF to printable book format...');
}

