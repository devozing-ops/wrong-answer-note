const fs = require("fs");
const path = require("path");

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  try {
    const data = JSON.parse(input);
    const file = (data.tool_input && data.tool_input.file_path) || "";
    const rel = file ? path.relative(process.cwd(), file) : "(알 수 없음)";
    const time = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
    const dir = path.join(process.cwd(), ".claude", "logs");
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "edit-log.md"), `- ${time} | ${data.tool_name} | ${rel}\n`);
  } catch (e) {}
});