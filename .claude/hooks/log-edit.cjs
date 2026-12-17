const fs = require("fs");
const path = require("path");

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  try {
    const data = JSON.parse(input);
    const file = (data.tool_input && data.tool_input.file_path) || "";
    const rel = file ? path.relative(process.cwd(), file) : "(알 수 없음)";
    // 저장소 밖 파일(상대 경로가 ..로 시작하거나 다른 드라이브라 절대 경로가 되는 경우)은 기록하지 않는다.
    if (file && (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel))) return;
    const time = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
    const dir = path.join(process.cwd(), ".claude", "logs");
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "edit-log.md"), `- ${time} | ${data.tool_name} | ${rel}\n`);
  } catch (e) {}
});