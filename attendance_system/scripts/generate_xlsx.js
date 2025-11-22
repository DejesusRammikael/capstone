const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const data = [
  ['ID','Name','Email','Status'],
  ['1','Juan Dela Cruz','juan@example.com','Present'],
  ['2','Maria Santos','maria@example.com','Present'],
  ['3','Pedro Reyes','pedro@example.com','Absent'],
  ['4','Ana Garcia','ana@example.com','Present'],
  ['5','Jose Ramos','jose@example.com','Late'],
  ['6','Isabella Lopez','isabella@example.com','Present'],
  ['7','Carlos Mendoza','carlos@example.com','Absent'],
  ['8','Rosa Fernandez','rosa@example.com','Present'],
];

const ws = XLSX.utils.aoa_to_sheet(data);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Attendance');

const outPath = path.join(__dirname, '..', 'assets', 'attendance_template.xlsx');
XLSX.writeFile(wb, outPath);
console.log('Wrote', outPath);
