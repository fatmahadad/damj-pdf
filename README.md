# Damj — دمج

![damj-pdf screenshot](damj-screenshot.png)

A desktop PDF tool with two jobs: put several PDFs into one file in the order you choose, and pull a page range out of a PDF into a new file.

- **Tech:** HTML, CSS, JavaScript, Electron, [pdf-lib](https://pdf-lib.js.org/) for reading and writing the documents
- **Live demo:** https://fatmahadad.github.io/damj-pdf/
- **Code:** this repository
- **Tests:** `npm test` (the range parser, the page compression, the split grouping, the output names)

## What it does

- **Merge:** add any number of PDFs, move them up and down, see each file's page count, and get one file with all the pages in that order.
- **Split:** choose a file, then write what you want — `1-3, 5, 8-` — and every comma group becomes its own PDF.
- Open ranges work: `8-` means page 8 to the end, `-3` means the first three pages.
- A backwards range (`5-3`) is read as 3 to 5 rather than rejected; a page outside the file is refused with the reason.
- Encrypted PDFs are reported as unreadable instead of failing silently.
- Nothing is uploaded; the files are read and written on the machine.

## Run it

```bash
npm install
npm start
```

Built by Fatma Hadad as a portfolio project. The demo above is the app itself, running in the browser.
