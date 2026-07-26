/* ==========================================================================
   SMOIS VOLUNTEER - INITIAL MOCK DATA
   ========================================================================== */

const initialData = {
  currentUser: {
    id: "STD663040123-4",
    name: "นาย ณัฐภัทร วงศ์สวัสดิ์",
    studentId: "663040123-4",
    email: "nattapat.w@kkumail.com",
    faculty: "คณะวิทยาศาสตร์",
    major: "สาขาวิทยาการคอมพิวเตอร์ (KKU)",
    year: "ชั้นปีที่ 3",
    avatar: "ณ",
    role: "student",
    requiredTotalHours: 100
  },

  presetAccounts: [
    {
      name: "นาย ณัฐภัทร วงศ์สวัสดิ์",
      email: "nattapat.w@kkumail.com",
      studentId: "663040123-4",
      faculty: "คณะวิทยาศาสตร์ (KKU)",
      major: "สาขาวิทยาการคอมพิวเตอร์",
      year: "ชั้นปีที่ 3",
      role: "student",
      avatar: "ณ",
      requiredTotalHours: 100
    },
    {
      name: "อาจารย์ ดร. สมชาย ใจดี",
      email: "somchai.j@kku.ac.th",
      studentId: "STAFF-9021",
      faculty: "ฝ่ายกิจการนักศึกษา สโมสรนักศึกษา KKU",
      major: "อาจารย์ที่ปรึกษากิจกรรม",
      year: "อาจารย์/บุคลากร",
      role: "admin",
      avatar: "ส",
      requiredTotalHours: 100
    }
  ],


  categories: [
    {
      id: "volunteer",
      name: "จิตอาสาและบำเพ็ญประโยชน์",
      icon: "fa-hand-holding-heart",
      color: "#10b981",
      requiredHours: 30,
      description: "กิจกรรมบำเพ็ญประโยชน์ ต่อสังคม ปลูกป่า บริจาคโลหิต และค่ายอาสา"
    },
    {
      id: "academic",
      name: "วิชาการและพัฒนาทักษะ",
      icon: "fa-laptop-code",
      color: "#3b82f6",
      requiredHours: 25,
      description: "การอบรม สัมมนา เวิร์กช็อป แข่งขัน และทักษะวิชาชีพ"
    },
    {
      id: "sports",
      name: "กีฬา สุขภาพ และนันทนาการ",
      icon: "fa-running",
      color: "#f59e0b",
      requiredHours: 15,
      description: "การแข่งขันกีฬา การออกกำลังกาย วิ่งการกุศล และสุขภาพ"
    },
    {
      id: "culture",
      name: "ศิลปวัฒนธรรมและภูมิปัญญา",
      icon: "fa-masks-theater",
      color: "#ec4899",
      requiredHours: 15,
      description: "งานทำนุบำรุงศิลปวัฒนธรรม วันสำคัญ และกิจกรรมล้านนา/ไทย"
    },
    {
      id: "general",
      name: "กิจกรรมทั่วไปและเสริมสร้างคุณธรรม",
      icon: "fa-award",
      color: "#8b5cf6",
      requiredHours: 15,
      description: "งานปฐมนิเทศ งานสโมสรนิสิต และกิจกรรมพัฒนาบุคลิกภาพ"
    }
  ],

  activities: [
    {
      id: "act-101",
      title: "จิตอาสาปลูกป่าชายเลน อนุรักษ์สิ่งแวดล้อมชายฝั่ง",
      category: "volunteer",
      hours: 12,
      date: "15 สิงหาคม 2026",
      time: "08:00 - 17:00 น.",
      location: "ศูนย์ศึกษาธรรมชาติป่าชายเลน จ.สมุทรสงคราม",
      organizer: "ชมรมอนุรักษ์ธรรมชาติ SMOIS",
      image: "assets/images/volunteer_mangrove.png",
      totalSeats: 60,
      registeredSeats: 48,
      status: "open",
      description: "ร่วมปลูกฟื้นฟูป่าชายเลน ปล่อยพันธุ์สัตว์น้ำ และเก็บขยะชายหาด เพื่อสร้างระบบนิเวศยั่งยืน"
    },
    {
      id: "act-102",
      title: "อบรมเชิงปฏิบัติการ Web & AI Application Development 2026",
      category: "academic",
      hours: 8,
      date: "22 สิงหาคม 2026",
      time: "09:00 - 16:30 น.",
      location: "ห้องปฏิบัติการคอมพิวเตอร์ อาคารเทคโนโลยีชั้น 4",
      organizer: "สโมสรนักศึกษา SMOIS Tech Club",
      image: "assets/images/tech_workshop.png",
      totalSeats: 50,
      registeredSeats: 42,
      status: "open",
      description: "เรียนรู้การเขียนเว็บแอปพลิเคชันสมัยใหม่ การใช้ AI Tools ช่วยเขียนโค้ดอย่างมีประสิทธิภาพ"
    },
    {
      id: "act-103",
      title: "เดิน-วิ่ง มินิมาราธอน SMOIS Charity Run 2026",
      category: "sports",
      hours: 6,
      date: "30 สิงหาคม 2026",
      time: "05:00 - 09:00 น.",
      location: "ลานกิจกรรมกลางมหาวิทยาลัย",
      organizer: "ฝ่ายกีฬา สโมสรนักศึกษา SMOIS",
      image: "assets/images/charity_run.png",
      totalSeats: 200,
      registeredSeats: 185,
      status: "open",
      description: "วิ่งการกุศลระยะทาง 5K / 10K รายได้สมทบทุนจัดซื้ออุปกรณ์การศึกษาให้โรงเรียนขาดแคลน"
    },
    {
      id: "act-104",
      title: "โครงการค่ายอาสาพัฒนาโรงเรียนน้องในชนบท",
      category: "volunteer",
      hours: 24,
      date: "10-12 กันยายน 2026",
      time: "3 วัน 2 คืน",
      location: "โรงเรียนบ้านเขาแหลม จ.กาญจนบุรี",
      organizer: "ชมรมสร้างสรรค์สังคม",
      image: "assets/images/volunteer_mangrove.png",
      totalSeats: 40,
      registeredSeats: 40,
      status: "full",
      description: "ปรับปรุงห้องเรียน ทาสีสนามเด็กเล่น สอนหนังสือ และบริจาคอุปกรณ์การศึกษา"
    },
    {
      id: "act-105",
      title: "งานสืบสานประเพณีลอยกระทงและวัฒนธรรมไทย",
      category: "culture",
      hours: 6,
      date: "15 พฤศจิกายน 2026",
      time: "16:00 - 21:00 น.",
      location: "สระน้ำใหญ่หน้าอาคารเรียนรวม",
      organizer: "ฝ่ายศิลปวัฒนธรรม SMOIS",
      image: "assets/images/charity_run.png",
      totalSeats: 100,
      registeredSeats: 35,
      status: "open",
      description: "สาธิตการทำกระทงจากวัสดุธรรมชาติ การแสดงนาฏศิลป์ไทยและการประกวดกระทงสวยงาม"
    }
  ],

  registeredActivities: [
    {
      activityId: "act-102",
      registeredAt: "2026-07-20 14:30",
      qrCodeData: "SMOIS-PASS-6609610234-ACT102",
      status: "ready" // ready, checked_in
    }
  ],

  claims: [
    {
      id: "CLM-2026-001",
      title: "จิตอาสาช่วยงานลงทะเบียน SMOIS Open House 2026",
      category: "general",
      hours: 8,
      date: "10 กุมภาพันธ์ 2026",
      location: "อาคารหอประชุมใหญ่",
      organization: "สโมสรนักศึกษา SMOIS",
      description: "ทำหน้าที่ต้อนรับ คัดกรอง แจกเอกสาร และแนะนำคณะแก่ผู้มาร่วมงานตลอด 1 วัน",
      evidence: "open_house_staff_pass.jpg",
      status: "approved",
      approvedBy: "อาจารย์ ดร. สมชาย ใจดี",
      approvedAt: "12 กุมภาพันธ์ 2026",
      comment: "ดำเนินการเรียบร้อย ขยันตั้งใจทำงานดีมาก"
    },
    {
      id: "CLM-2026-002",
      title: "บริจาคโลหิตแก่สภากาชาดไทย ครั้งที่ 1/2026",
      category: "volunteer",
      hours: 6,
      date: "25 มีนาคม 2026",
      location: "หน่วยรับบริจาคโลหิตเคลื่อนที่",
      organization: "ศูนย์บริการโลหิตแห่งชาติ สภากาชาดไทย",
      description: "บริจาคโลหิตจำนวน 450 ซีซี เพื่อช่วยเหลือผู้ป่วยฉุกเฉิน",
      evidence: "red_cross_card.jpg",
      status: "approved",
      approvedBy: "ผศ. ดร. วิภาดา ศิริสุข",
      approvedAt: "28 มีนาคม 2026",
      comment: "อนุมัติสะสมชั่วโมงหมวดจิตอาสาเรียบร้อย"
    },
    {
      id: "CLM-2026-003",
      title: "สัมมนาพิเศษ: ทักษะการสื่อสารภาษาอังกฤษในการทำงานยุค AI",
      category: "academic",
      hours: 6,
      date: "14 พฤษภาคม 2026",
      location: "ออนไลน์ผ่าน Zoom",
      organization: "สถาบันภาษาและเทคโนโลยี",
      description: "เข้าร่วมฟังบรรยายและฝึกปฏิบัติการใช้ Prompt Engineering ในการสื่อสารธุรกิจภาษาอังกฤษ",
      evidence: "zoom_cert.pdf",
      status: "approved",
      approvedBy: "อาจารย์ ดร. สมชาย ใจดี",
      approvedAt: "18 พฤษภาคม 2026",
      comment: "อนุมัติเรียบร้อย มีใบประกาศนียบัตรครบถ้วน"
    },
    {
      id: "CLM-2026-004",
      title: "การแข่งขันกีฬาแบดมินตันเชื่อมสัมพันธ์นิสิต 2026",
      category: "sports",
      hours: 5,
      date: "12 มิถุนายน 2026",
      location: "โรงฝึกกีฬาในร่ม",
      organizer: "ชมรมกีฬาแบดมินตัน",
      description: "เข้าร่วมแข่งขันประเภทชายคู่และช่วยกรรมการตัดสินในสนาม",
      evidence: "badminton_photo.jpg",
      status: "approved",
      approvedBy: "ผศ. ดร. วิภาดา ศิริสุข",
      approvedAt: "15 มิถุนายน 2026",
      comment: "ผ่านเกณฑ์การเข้าร่วมกิจกรรมกีฬา"
    },
    {
      id: "CLM-2026-005",
      title: "ค่ายวิทยาศาสตร์สัญจร สอนน้องเรียนรู้ STEM ชุมชนบ้านนา",
      category: "academic",
      hours: 12,
      date: "05 กรกฎาคม 2026",
      location: "โรงเรียนบ้านนา จ.นครนายก",
      organization: "ชมรมวิชาการและนวัตกรรม",
      description: "เป็นวิทยากรประจำฐานทดลองเคมีและหุ่นยนต์เบื้องต้นแก่เด็กนักเรียนประถม",
      evidence: "stem_camp_group.jpg",
      status: "pending",
      submittedAt: "08 กรกฎาคม 2026"
    }
  ],

  badges: [
    {
      id: "badge-1",
      title: "Volunteer Starter",
      desc: "สะสมชั่วโมงกิจกรรมครบ 25 ชั่วโมงแรก",
      icon: "🥉",
      threshold: 25
    },
    {
      id: "badge-2",
      title: "Active Leader",
      desc: "สะสมชั่วโมงกิจกรรมครบ 50 ชั่วโมง",
      icon: "🥈",
      threshold: 50
    },
    {
      id: "badge-3",
      title: "Gold Ambassador",
      desc: "สะสมชั่วโมงกิจกรรมครบ 75 ชั่วโมง",
      icon: "🥇",
      threshold: 75
    },
    {
      id: "badge-4",
      title: "SMOIS Legend",
      desc: "สะสมชั่วโมงกิจกรรมครบ 100 ชั่วโมง (สำเร็จ)",
      icon: "🏆",
      threshold: 100
    }
  ]
};
