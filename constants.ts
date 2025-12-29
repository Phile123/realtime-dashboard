
import { ProjectData, User } from './types';

export const USERS: User[] = [
  { username: "admin", role: "admin", name: "Nhóm Trưởng / GVHD" },
  { username: "sv01", role: "user", name: "Sinh Viên A" },
  { username: "sv02", role: "user", name: "Sinh Viên B" }
];

export const AUTH_MAP: Record<string, string> = {
  "admin": "admin123",
  "sv01": "123",
  "sv02": "123"
};

export const DEFAULT_DATA: ProjectData = {
  info: {
    title: "Thiết kế hệ thống phân loại sản phẩm dùng PLC S7-1200",
    supervisor: "TS. Nguyễn Văn A",
    students: ["Trần Văn B", "Lê Thị C"],
    deadline: "2025-06-15"
  },
  status: {
    design: "Hoàn thành",
    programming: "Đang thực hiện",
    construction: "Chưa bắt đầu"
  },
  tasks: [
    { id: "1", name: "Tìm hiểu công nghệ (Biến tần, PLC)", owner: "sv01", start: "2024-09-01", end: "2024-09-15", progress: 100, status: "Done", phase: "Tổng quan" },
    { id: "2", name: "Tính toán chọn công suất động cơ", owner: "sv02", start: "2024-09-16", end: "2024-09-30", progress: 100, status: "Done", phase: "Thiết kế" },
    { id: "3", name: "Vẽ sơ đồ nguyên lý (CAD/Eplan)", owner: "sv01", start: "2024-10-01", end: "2025-01-01", progress: 80, status: "In Progress", phase: "Thiết kế" },
    { id: "4", name: "Lập trình giải thuật (Lưu đồ)", owner: "admin", start: "2025-02-01", end: "2025-03-20", progress: 50, status: "In Progress", phase: "Thi công" },
    { id: "5", name: "Đấu nối tủ điện động lực", owner: "sv01", start: "2025-03-20", end: "2025-04-10", progress: 0, status: "Pending", phase: "Thi công" }
  ],
  bom: [
    { id: "b1", code: "MCCB-01", name: "Aptomat 3 pha, In=40A, 10kA", brand: "Mitsubishi", qty: 1, unit: "Cái", price: 500000, link: "#", status: "Đã về hàng", category: "Bảo vệ" },
    { id: "b2", code: "PLC-01", name: "CPU 1214C DC/DC/DC", brand: "Siemens", qty: 1, unit: "Cái", price: 4500000, link: "#", status: "Đang đặt", category: "Điều khiển" },
    { id: "b3", code: "RLY-01", name: "Rơ le trung gian 24VDC", brand: "Omron", qty: 5, unit: "Cái", price: 80000, link: "#", status: "Chưa mua", category: "Phụ kiện" },
  ],
  logs: [
    { id: 1, date: "2024-10-15", issue: "Động cơ bị giật khi khởi động mềm", hypothesis: "Cài đặt Ramp-up time quá ngắn", solution: "Tăng Ramp-up từ 2s lên 5s", lesson: "Đọc kỹ manual về quán tính tải", status: "Resolved", severity: "medium" },
    { id: 2, date: "2024-10-25", issue: "Nhiễu tín hiệu Analog", hypothesis: "Dây động lực đi chung máng dây tín hiệu", solution: "", lesson: "", status: "Pending", severity: "high" }
  ],
  meetings: [
    { id: "m1", week: "Tuần 1", date: "2024-09-01", content: "Chốt tên đề tài & Sơ đồ khối", feedback: "Cần bổ sung khối bảo vệ quá áp", deadline: "2024-09-05", status: "Done" }
  ],
  practice: [
    { id: "p1", name: "Bàn thực hành băng tải", owner: "SV A", target: "2025-05-10", updates: [] },
    { id: "p2", name: "Tủ điều khiển trung tâm", owner: "SV B", target: "2025-05-15", updates: [] }
  ]
};