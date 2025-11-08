// PDF Page Sorter - JavaScript Implementation
// Reorders PDF pages in groups of 4 with pattern: n+3, n, n+1, n+2

let pdfFiles = []; // Array to store multiple PDF files

// DOM Elements
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileCountEl = document.getElementById('fileCount');
const fileListEl = document.getElementById('fileList');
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
    processBtn.addEventListener('click', processAllPDFs);
    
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
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
        file.name.toLowerCase().endsWith('.pdf')
    );
    
    if (files.length > 0) {
        handleFiles(files);
    } else {
        updateStatus('Error: Please drop PDF files only', 'error');
    }
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files).filter(file => 
        file.name.toLowerCase().endsWith('.pdf')
    );
    
    if (files.length > 0) {
        handleFiles(files);
    } else {
        updateStatus('Error: Please select PDF files only', 'error');
    }
}

async function handleFiles(files) {
    updateStatus(`Loading ${files.length} PDF file(s)...`);
    
    pdfFiles = [];
    
    for (const file of files) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
            const pageCount = pdfDoc.getPageCount();
            
            pdfFiles.push({
                file: file,
                name: file.name,
                pdfDoc: pdfDoc,
                pageCount: pageCount
            });
        } catch (error) {
            updateStatus(`Error loading ${file.name}: ${error.message}`, 'error');
        }
    }
    
    if (pdfFiles.length > 0) {
        updateFileList();
        fileInfo.style.display = 'block';
        processBtn.disabled = false;
        clearBtn.style.display = 'block';
        updateStatus(`Successfully loaded ${pdfFiles.length} PDF file(s)`);
    } else {
        updateStatus('Error: No valid PDF files loaded', 'error');
    }
}

function updateFileList() {
    fileCountEl.textContent = `${pdfFiles.length} file(s)`;
    
    fileListEl.innerHTML = '';
    pdfFiles.forEach((pdfFile, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span class="file-name">${pdfFile.name}</span>
            <span class="file-pages">${pdfFile.pageCount} pages</span>
        `;
        fileListEl.appendChild(fileItem);
    });
}

function updateStatus(message, type = '') {
    const statusMessage = statusBox.querySelector('.status-message');
    statusMessage.textContent = message;
    statusMessage.className = 'status-message ' + type;
}

async function processAllPDFs() {
    if (pdfFiles.length === 0) {
        updateStatus('Error: No PDF files loaded', 'error');
        return;
    }
    
    processBtn.disabled = true;
    const btnText = processBtn.querySelector('.btn-text');
    const btnLoader = processBtn.querySelector('.btn-loader');
    btnText.textContent = 'Processing...';
    btnLoader.style.display = 'block';
    
    updateStatus(`Processing ${pdfFiles.length} PDF file(s)...`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < pdfFiles.length; i++) {
        const pdfFile = pdfFiles[i];
        updateStatus(`Processing file ${i + 1} of ${pdfFiles.length}: ${pdfFile.name}...`);
        
        try {
            await processSinglePDF(pdfFile, i);
            successCount++;
        } catch (error) {
            errorCount++;
            updateStatus(`✗ Error processing ${pdfFile.name}: ${error.message}`, 'error');
        }
    }
    
    // Final status
    if (successCount > 0) {
        updateStatus(`✓ Successfully converted ${successCount} file(s) to printable book format!\n\nPrint double-sided, fold in half, and bind to create your beautiful books.`, 'success');
    }
    
    if (errorCount > 0) {
        updateStatus(`⚠ ${errorCount} file(s) failed to process.`, 'error');
    }
    
    processBtn.disabled = false;
    btnText.textContent = 'Convert All to Printable Books';
    btnLoader.style.display = 'none';
}

async function processSinglePDF(pdfFile, index) {
    const pdfDoc = pdfFile.pdfDoc;
    const totalPages = pdfDoc.getPageCount();
    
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
    
    // Save PDF
    const pdfBytes = await newPdf.save();
    
    // Download
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdfFile.name.replace('.pdf', '_printable_book.pdf');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    updateStatus(`✓ Converted ${pdfFile.name} (${newPdf.getPageCount()} pages)`);
    
    return newPdf;
}

function clearSelection() {
    pdfFiles = [];
    fileInput.value = '';
    fileInfo.style.display = 'none';
    processBtn.disabled = true;
    clearBtn.style.display = 'none';
    updateStatus('Ready to convert PDF to printable book format...');
}
