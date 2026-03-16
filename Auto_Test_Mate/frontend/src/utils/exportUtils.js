import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { toast } from 'react-hot-toast'
import * as XLSX from 'xlsx'

const timestamp = () => new Date().toISOString().replace(/[:.]/g, '-')

export function exportTestCasesToCSV(testCases) {
  const esc = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const rows = [['Test Case #', 'Name', 'Description', 'Precondition', 'Step #', 'Step Action', 'Expected Result']]

  testCases.forEach((tc, idx) => {
    tc.steps.forEach((step) => {
      rows.push([idx + 1, tc.name, tc.description, tc.precondition, step.stepNum, step.stepDesc, step.expectedResult])
    })
  })

  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `TestCases_${timestamp()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportTestCasesToExcel(testCases) {
  const headers = [
    'Name', 'Attachments', 'Status', 'Type', 'Description', 'Precondition', 'Test step #', 'Test step description',
    'Test step expected result', 'Test Step Attachment', 'Priority', 'Execution Time', 'Sanity Testcase',
    'Regression Testcase', 'Automatable', 'Labels',
  ]
  const data = [headers]

  testCases.forEach((tc) => {
    tc.steps.forEach((step, idx) => {
      data.push([
        idx === 0 ? tc.name : '',
        '',
        idx === 0 ? 'New' : '',
        idx === 0 ? 'Manual' : '',
        idx === 0 ? tc.description : '',
        idx === 0 ? tc.precondition : '',
        step.stepNum,
        step.stepDesc,
        step.expectedResult,
        '',
        idx === 0 ? 'Medium' : '',
        idx === 0 ? '15' : '',
        idx === 0 ? 'Yes' : '',
        idx === 0 ? 'Yes' : '',
        '',
        '',
      ])
    })
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'TestCases')
  XLSX.writeFile(wb, `TestCases_${timestamp()}.xlsx`)
}

export function exportTestCasesToPDF(testCases) {
  const doc = new jsPDF()
  doc.setFontSize(16)
  doc.text('AutoTestMate Test Cases', 14, 16)
  doc.setFontSize(10)
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22)
  let y = 30

  testCases.forEach((tc, idx) => {
    if (y > 240) {
      doc.addPage()
      y = 20
    }
    doc.setFontSize(12)
    doc.text(`${idx + 1}. ${tc.name}`, 14, y)
    y += 6
    doc.setFontSize(10)
    doc.text(`Description: ${tc.description || '-'}`, 14, y)
    y += 5
    doc.text(`Precondition: ${tc.precondition || '-'}`, 14, y)
    y += 4

    autoTable(doc, {
      startY: y,
      head: [['Step #', 'Action', 'Expected Result']],
      body: tc.steps.map((s) => [s.stepNum, s.stepDesc, s.expectedResult]),
      headStyles: { fillColor: [37, 99, 235] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 14, right: 14 },
    })

    y = doc.lastAutoTable.finalY + 8
  })

  doc.save(`TestCases_${timestamp()}.pdf`)
}

export async function exportAllFormats(testCases) {
  let success = 0
  try { exportTestCasesToExcel(testCases); success += 1 } catch {}
  try { exportTestCasesToPDF(testCases); success += 1 } catch {}
  try { exportTestCasesToCSV(testCases); success += 1 } catch {}

  if (success === 3) toast.success('All exports completed')
  else toast.error(`Exported ${success}/3 formats`)
}
