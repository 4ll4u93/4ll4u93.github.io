// Mọi thông tin cá nhân của blog nằm ở file này, và tất cả đều công khai khi deploy.
// Chỗ nào còn "your-username" hoặc chữ trong ngoặc vuông [ ] là chưa điền; build khi deploy sẽ báo lỗi nếu còn sót.

export interface Project {
  name: string;
  description: string;
  tech: string[];
  url?: string;
  repo?: string;
}

const githubUsername: string = '4ll4u93';

export const SITE = {
  githubUsername,
  url: `https://${githubUsername}.github.io`,
  name: 'Nguyen Manh Doan',
  role: 'Offensive Security Consultant',
  description:
    'Tôi làm red team, kiểm thử xâm nhập và quản lý bề mặt tấn công. Blog này ghi lại kỹ thuật, công cụ và những lỗ hổng đã được công bố.',
  linkedin: '', // ví dụ: https://www.linkedin.com/in/...  (để trống thì không hiện)
  email: '', // để trống thì không hiện; email ở đây sẽ công khai trên mạng

  about: [
    'Tôi làm an ninh tấn công từ năm 2017, bắt đầu với kiểm thử xâm nhập rồi mở rộng sang red team, bảo mật đám mây và quản lý bề mặt tấn công. Hiện tôi là tư vấn về Attack Surface Management tại National Australia Bank và Senior Consultant tại Veilron Technologies.',
    'Phần lớn công việc của tôi là tìm đường tấn công trong hệ thống doanh nghiệp, từ Active Directory, AWS và Azure đến ứng dụng web và di động, rồi diễn giải kết quả thành những việc cần sửa cho cả đội kỹ thuật lẫn ban lãnh đạo. Tôi cũng đào tạo về bảo mật cho các tổ chức nhà nước và tài chính.',
  ],
  experience: [
    { period: '07/2025 – nay', role: 'Consultant, Attack Surface Management', company: 'National Australia Bank' },
    { period: '07/2023 – nay', role: 'Senior Consultant', company: 'Veilron Technologies' },
    { period: '03/2021 – 07/2025', role: 'Senior Offensive Security Engineer', company: 'National Australia Bank' },
    { period: '03/2017 – 03/2021', role: 'Senior Pentester, Team Lead', company: 'CMC Cyber Security' },
  ],
  skills: [
    { group: 'Tấn công', items: ['Red team', 'Active Directory', 'Kiểm thử web và di động', 'Phát triển exploit', 'Dịch ngược'] },
    { group: 'Đám mây', items: ['AWS', 'Microsoft Azure'] },
    { group: 'Phát hiện và phòng thủ', items: ['Splunk Enterprise Security', 'MITRE ATT&CK', 'CrowdStrike', 'SentinelOne', 'Cortex XSOAR'] },
    { group: 'Quản lý lỗ hổng', items: ['Attack Surface Management', 'Nessus', 'Qualys'] },
    { group: 'Tiêu chuẩn', items: ['ISO 27001', 'NIST', 'GDPR', 'HIPAA'] },
  ],
  certificates: [
    { group: 'OffSec', items: ['OSCE3 (OSED, OSEP, OSWE)', 'OSCE', 'OSCP'] },
    { group: 'Đám mây', items: ['Azure AZ-500', 'AWS Security Specialty'] },
    { group: 'Khác', items: ['CISSP', 'CREST CRT', 'CEH v9'] },
  ],
  honors: [
    { text: 'Hạng 22, Hack The Box Business CTF', url: '' },
    { text: 'Các exploit đã đăng trên Exploit-DB', url: 'https://www.exploit-db.com/?author=10220' },
  ],
  education: [
    { period: '2011 – 2017', school: 'Đại học Bách khoa Hà Nội', major: 'Điện tử viễn thông' },
    { period: '2014 – 2017', school: 'Aprotrain Aptech', major: 'Công nghệ thông tin' },
  ],
};

export const PROJECTS: Project[] = [
  {
    name: 'CVE-2021-20030, SonicWall GMS',
    description:
      'Lỗi xử lý đường dẫn file cho phép người chưa đăng nhập truy cập thư mục web chứa file chương trình và cấu hình. Ảnh hưởng các bản trước 9.3.2.',
    tech: ['Path manipulation', 'Không cần xác thực'],
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-20030',
  },
  {
    name: 'CVE-2021-42776, CloverDX Server',
    description:
      'Lỗ hổng XXE khi nhập file cấu hình. Ảnh hưởng các bản trước 5.11.2 và nhánh 5.12 trước 5.12.1.',
    tech: ['XXE'],
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-42776',
  },
  {
    name: 'Blog kỹ thuật này',
    description:
      'Trang tĩnh viết bằng Markdown, có tag, RSS và chế độ tối. Mỗi lần push lên nhánh main, GitHub Actions tự build và đưa lên GitHub Pages.',
    tech: ['Astro', 'TypeScript', 'GitHub Actions'],
    repo: `https://github.com/${githubUsername}/${githubUsername}.github.io`,
  },
];

export function hasPlaceholders(): boolean {
  return githubUsername === 'your-username' || /"\[/.test(JSON.stringify(SITE));
}
