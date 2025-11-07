# BookPrint

A web-based tool that converts your PDFs into printable book format. Perfect for creating beautiful folded and bound books from your digital documents.

![BookPrint Preview](preview.png)

## What It Does

This tool reorders PDF pages in a special pattern (n+3, n, n+1, n+2 for groups of 4) that allows you to:
- **Print double-sided** pages that fold perfectly into a book
- **Create beautiful bound books** from your digital PDFs
- **Fold and staple** the printed pages to create a professional-looking book

After printing the reordered PDF, you can fold it in half and bind it together to create a beautiful little book!

## How It Works

The tool reorders pages in groups of 4 with the pattern: **n+3, n, n+1, n+2**

For groups of 4 pages, starting with n=1:
- Group 1 (n=1): pages 4, 1, 2, 3
- Group 2 (n=5): pages 8, 5, 6, 7
- Group 3 (n=9): pages 12, 9, 10, 11
- And so on...

If a page is missing, a blank page is inserted in its place.

## Usage

Simply open `index.html` in your web browser:

1. **Double-click** `index.html` to open it in your default browser
2. **Or** serve it with a local web server:
   ```bash
   # Python 3
   python3 -m http.server 8000
   
   # Then open http://localhost:8000 in your browser
   ```

### Features

- **Drag and Drop**: Drag your PDF file onto the drop area
- **Click to Browse**: Click the drop area to browse and select your PDF file
- **Automatic Download**: The reordered PDF will automatically download when processing is complete
- **Real-time Status**: See progress updates as the PDF is processed
- **Works Offline**: All processing happens in your browser - no server required!
- **Privacy First**: Your PDFs never leave your computer - all processing is done client-side

## Creating Your Book

1. **Upload your PDF**: Load your PDF file using drag-and-drop or click to browse
2. **Process**: Click "Convert to Printable Book" to reorder the pages
3. **Download**: The reordered PDF will automatically download
4. **Print**: Print the PDF double-sided (if your printer supports it)
5. **Fold**: Fold the printed pages in half
6. **Bind**: Staple or bind the folded pages together to create your beautiful book!

## Technical Details

- **Built with**: HTML, CSS, and JavaScript
- **PDF Library**: [pdf-lib](https://pdf-lib.js.org/) for PDF manipulation
- **Processing**: All processing happens client-side in your browser
- **Privacy**: No data is sent to any server - your PDFs stay private
- **Compatibility**: Works in all modern browsers (Chrome, Firefox, Safari, Edge)

