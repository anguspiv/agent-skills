export const formats = { csv: toCsv };

function toCsv(rows) {
  return rows.map((row) => Object.values(row).join(",")).join("\n");
}
