/**
 * SAFEWORK HSE - Construction Safety Management System
 * Main JavaScript Application File: app.js
 * Fitur: Pengaturan Lokasi & Identitas Proyek + Manajemen Multi-Proyek Terisolasi
 * Mata Kuliah: Aplikasi Komputer Teknik Sipil (Semester 5)
 */

(function () {
  'use strict';

  // --- STORAGE KEYS ---
  const STORAGE_KEYS = {
    PROJECTS: 'SAFEWORK_PROJECTS_V2',
    ACTIVE_PROJECT_ID: 'SAFEWORK_ACTIVE_PROJECT_ID_V2',
    INSPECTIONS: 'SAFEWORK_INSPECTIONS_V1',
    RISKS: 'SAFEWORK_RISKS_V1',
    FINDINGS: 'SAFEWORK_FINDINGS_V1',
    LEGACY_SETTINGS: 'SAFEWORK_SETTINGS_V1',
    USERS: 'SAFEWORK_USERS_V1',
    CURRENT_USER_ID: 'SAFEWORK_CURRENT_USER_ID_V1',
    ACTIVITY_LOG: 'SAFEWORK_ACTIVITY_LOG_V1',
    PM_NOTES: 'SAFEWORK_PM_NOTES_V1'
  };

  // --- MULTI-ROLE DEFINITIONS & ACCESS MATRIX ---
  const ROLE_CONFIG = {
    hse: {
      label: 'HSE Inspector',
      shortLabel: 'HSE',
      badgeClass: 'role-hse',
      icon: 'fa-user-shield',
      dashTitle: 'Dashboard Operasional K3 (HSE)',
      dashDesc: 'Mengelola inspeksi K3, penilaian risiko HIRADC 5×5, penentuan PIC, serta verifikasi penutupan temuan lapangan.',
      allowedPages: ['cover', 'login', 'dashboard', 'inspeksi', 'risiko', 'temuan', 'laporan'],
      permissions: ['create_inspection', 'edit_inspection', 'delete_inspection', 'create_risk', 'edit_risk', 'delete_risk', 'create_finding', 'edit_finding', 'delete_finding', 'followup_finding', 'verify_finding', 'view_report', 'export_report', 'reset_demo']
    },
    pelaksana: {
      label: 'Pelaksana / Site Engineer',
      shortLabel: 'Pelaksana',
      badgeClass: 'role-pelaksana',
      icon: 'fa-hard-hat',
      dashTitle: 'Dashboard Tindak Lanjut Pekerjaan Lapangan',
      dashDesc: 'Melaporkan kondisi tidak aman, menindaklanjuti temuan K3, mengunggah bukti perbaikan, dan mengajukan verifikasi HSE.',
      allowedPages: ['cover', 'login', 'dashboard', 'inspeksi', 'temuan'],
      permissions: ['create_finding', 'followup_finding']
    },
    owner: {
      label: 'Owner Representative',
      shortLabel: 'Owner',
      badgeClass: 'role-owner',
      icon: 'fa-building-user',
      dashTitle: 'Dashboard Monitoring Keselamatan Proyek',
      dashDesc: 'Memantau indeks keselamatan proyek, statistik inspeksi, profil risiko, progres tindak lanjut, dan mencetak laporan K3.',
      allowedPages: ['cover', 'login', 'dashboard', 'inspeksi', 'risiko', 'temuan', 'laporan'],
      permissions: ['view_report', 'export_report']
    },
    pm: {
      label: 'Project Manager',
      shortLabel: 'PM',
      badgeClass: 'role-pm',
      icon: 'fa-user-tie',
      dashTitle: 'Dashboard Evaluasi & Pengawasan Pimpinan Proyek',
      dashDesc: 'Mengevaluasi kinerja HSE & pelaksana, memantau risiko Tinggi/Ekstrem, temuan overdue, dan menyetujui laporan proyek.',
      allowedPages: ['cover', 'login', 'dashboard', 'inspeksi', 'risiko', 'temuan', 'laporan'],
      permissions: ['view_report', 'export_report', 'pm_approve_report']
    },
    admin: {
      label: 'Admin Sistem',
      shortLabel: 'Admin',
      badgeClass: 'role-admin',
      icon: 'fa-users-gear',
      dashTitle: 'Dashboard Pengaturan Sistem & Manajemen Akun',
      dashDesc: 'Mengelola akun pengguna, mengatur hak akses role, identitas proyek konstruksi, serta backup & restore data.',
      allowedPages: ['cover', 'login', 'dashboard', 'laporan', 'pengaturan'],
      permissions: ['manage_users', 'manage_projects', 'view_report', 'export_report', 'reset_demo']
    }
  };

  // --- DEFAULT SIMULATED DEMO USERS (5 ROLES) ---
  const DEFAULT_USERS = [
    {
      id: 'usr_hse_1',
      name: 'Zahra Faizatun Najma',
      email: 'hse@safework.id',
      password: '123',
      role: 'hse',
      areaScope: 'Seluruh Area Proyek',
      active: true,
      createdAt: '2026-10-01'
    },
    {
      id: 'usr_pelaksana_1',
      name: 'Budi Santoso, S.T.',
      email: 'pelaksana@safework.id',
      password: '123',
      role: 'pelaksana',
      areaScope: 'Struktur, Pembesian & Perancah',
      active: true,
      createdAt: '2026-10-01'
    },
    {
      id: 'usr_owner_1',
      name: 'Ir. Ratna Dewi, M.M.',
      email: 'owner@safework.id',
      password: '123',
      role: 'owner',
      areaScope: 'Perwakilan Pemilik Proyek',
      active: true,
      createdAt: '2026-10-01'
    },
    {
      id: 'usr_pm_1',
      name: 'Ir. Hendra Pratama, S.T., M.T.',
      email: 'pm@safework.id',
      password: '123',
      role: 'pm',
      areaScope: 'Pimpinan Keseluruhan Proyek',
      active: true,
      createdAt: '2026-10-01'
    },
    {
      id: 'usr_admin_1',
      name: 'Rizky Pratama',
      email: 'admin@safework.id',
      password: '123',
      role: 'admin',
      areaScope: 'Administrasi Sistem & Proyek',
      active: true,
      createdAt: '2026-10-01'
    }
  ];

  // --- STANDARD CHECKLIST ITEMS (CIVIL ENGINEERING CONSTRUCTION) ---
  const STANDARD_CHECKLIST_TEMPLATE = [
    {
      id: 'chk_apd',
      name: 'Kepatuhan Penggunaan APD Wajib',
      desc: 'Helm keselamatan, rompi reflektif, safety shoes, kacamata/sarung tangan sesuai zona.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_housekeeping',
      name: 'Kerapian Area Kerja & Housekeeping',
      desc: 'Bebas ceceran material tajam/paku, jalur pedestrian steril, pembuangan limbah teratur.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_perancah',
      name: 'Kondisi Perancah & Akses Kerja',
      desc: 'Pipa scaffolding kokoh, base plate/jack base terpasang, platform rapat, ada handrail & toe board.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_listrik',
      name: 'Keselamatan Instalasi Listrik',
      desc: 'Kabel terpasang menggantung/bebas genangan air, panel distribusi berpenutup rapat, proteksi ELCB.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_alat_mesin',
      name: 'Kelaikan Alat Berat & Mesin Kerja',
      desc: 'Surat Izin Layak Operasi (SILO) aktif, inspeksi harian checklist operator, APAR tersedia.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_proteksi_jatuh',
      name: 'Proteksi Bahaya Jatuh & Bukaan Void',
      desc: 'Barikade pipa kokoh di void tangga/lift, penutup lubang lantai bertanda peringatan, lifeline terpasang.',
      status: 'Aman',
      note: ''
    },
    {
      id: 'chk_rambu_p3k',
      name: 'Rambu K3, Jalur Evakuasi & Kotak P3K',
      desc: 'Rambu peringatan bahaya terbaca jelas, jalur evakuasi bebas rintangan, kotak P3K terisi lengkap.',
      status: 'Aman',
      note: ''
    }
  ];

  // --- DEFAULT REALISTIC PROJECTS ---
  const DEFAULT_PROJECTS = [
    {
      id: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectType: 'Gedung',
      address: 'Jl. Ring Road Utara No. 45, Condongcatur',
      city: 'Kabupaten Sleman',
      province: 'D.I. Yogyakarta',
      contractor: 'PT Graha Konstruksi Pratama',
      projectManager: 'Ir. Hendra Pratama, S.T., M.T.',
      hseOfficer: 'Zahra Faizatun Najma',
      hseNim: '2410503008 (TS01)',
      safeHours: 428500,
      targetHours: 500000
    },
    {
      id: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectType: 'Jembatan',
      address: 'Jl. Daendels Pantai Selatan KM 12, Temon',
      city: 'Kabupaten Kulon Progo',
      province: 'D.I. Yogyakarta',
      contractor: 'PT Wijaya Karya (Persero) Tbk',
      projectManager: 'Dr. Ir. Bagus Wicaksono, M.T.',
      hseOfficer: 'Zahra Faizatun Najma',
      hseNim: '2410503008 (TS01)',
      safeHours: 215400,
      targetHours: 400000
    }
  ];

  // --- DEFAULT DEMO INSPECTIONS (GEDUNG & JEMBATAN) ---
  const DEFAULT_INSPECTIONS = [
    // Proyek 1: Gedung Mandiri
    {
      id: 'ins_1',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-001',
      tanggal: '2026-10-15',
      area: 'Lantai 4 Zona Pengecoran Pelat & Balok',
      kategori: 'Perancah dan akses kerja',
      petugas: 'Zahra Faizatun Najma',
      status: 'Selesai',
      catatan: 'Perancah pipa telah dipasang bracing silang dan safety net perimeter terpasang penuh. Kondisi aman untuk pengecoran.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Semua pekerja memakai APD lengkap' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Area bersih dari sisa kawat' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'Aman', note: 'Telah diinspeksi scaffolder bersertifikat' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Vibrator kabel terangkat' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Bucket cor dalam kondisi baik' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Handrail perimeter 1.1 meter' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Rambu bahaya jatuh terpasang' }
      ]
    },
    {
      id: 'ins_2',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-002',
      tanggal: '2026-10-18',
      area: 'Workshop Fabrikasi Baja & Area Pembesian',
      kategori: 'Instalasi listrik',
      petugas: 'Zahra Faizatun Najma',
      status: 'Perlu Tindak Lanjut',
      catatan: 'Ditemukan kabel sambungan sementara mesin bar bender melintang tanpa pipa pelindung conduit dan terendam air sisa hujan.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Sarung tangan kulit terpakai' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Tidak Aman', note: 'Potongan besi berserakan di jalan' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'N/A', note: 'Pekerjaan di lantai dasar' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Tidak Aman', note: 'Kabel terkelupas menyentuh air hujan' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Mesin bar bender normal' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'N/A', note: 'Zona datar' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'APAR CO2 tersedia' }
      ]
    },
    {
      id: 'ins_3',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-003',
      tanggal: '2026-10-22',
      area: 'Basement 2 & Area Galian Pondasi Retaining Wall',
      kategori: 'Pengendalian area kerja',
      petugas: 'Hendra Pratama, S.T.',
      status: 'Selesai',
      catatan: 'Pompa dewatering berfungsi normal, tebing galian telah diperkuat shoring kayu dan terpasang tali barikade peringatan.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Sepatu boots karet & helm dipakai' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Genangan disedot pompa' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'Aman', note: 'Tangga akses galian kokoh' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Kabel pompa submersible aman' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Excavator PC200 SILO aktif' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Tepi galian dipasang barikade' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Rambu batas aman excavator' }
      ]
    },
    {
      id: 'ins_4',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-004',
      tanggal: '2026-10-25',
      area: 'Perimeter Tower Crane TC-01 & Area Bongkar Muat',
      kategori: 'Alat dan mesin',
      petugas: 'Zahra Faizatun Najma',
      status: 'Selesai',
      catatan: 'Sertifikat kelaikan TC-01 masih berlaku. Rigger dan operator memiliki SIO resmi, jalur radius putar telah disterilkan.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Rigger memakai rompi high-vis' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Zona drop material rapi' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'N/A', note: 'Tidak menggunakan scaffolding' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Grounding TC terukur < 2 Ohm' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Kawat seling TC dilumasi & tanpa putus' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Kandang tangga mast section ada rest platform' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Rambu radius ayunan crane ada' }
      ]
    },
    {
      id: 'ins_5',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-005',
      tanggal: '2026-10-27',
      area: 'Lantai 7 Zona Bukaan Void Tangga Darurat & Lift Core',
      kategori: 'Rambu dan pengamanan lokasi',
      petugas: 'Budi Santoso (Safety Officer)',
      status: 'Perlu Tindak Lanjut',
      catatan: 'Bukaan void shaft elevator lantai 7 belum dipasang penutup papan tebal dan barikade hard-railing pengaman perimeter.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'APD standar lengkap' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Lantai bersih dari kerikil' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'Aman', note: 'Tangga darurat permanen bisa dilewati' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Penerangan koridor cukup' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'N/A', note: 'Tidak ada mesin aktif di zona ini' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Tidak Aman', note: 'Void lift terbuka tanpa pembatas!' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Tidak Aman', note: 'Belum ada rambu bahaya jatuh' }
      ]
    },
    {
      id: 'ins_6',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'INS-2026-006',
      tanggal: '2026-10-28',
      area: 'Selasar Pekerjaan Pasangan Dinding Bata Lantai 3',
      kategori: 'Housekeeping',
      petugas: 'Zahra Faizatun Najma',
      status: 'Selesai',
      catatan: 'Puing bekas spesi semen pasir telah dibersihkan ke gerobak dorong dan ditampung di bak sampah sementara.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Tukang memakai sarung tangan karet' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Puing disortir dengan tertib' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'Aman', note: 'Perancah rendah stabil' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Kabel molen teratur di pinggir' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Molen beton dilindungi cover puli' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Jendela luar berpagar sementara' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Kotak P3K lantai 3 tersedia' }
      ]
    },
    // Proyek 2: Jembatan & Flyover Bandara YIA
    {
      id: 'ins_j1',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'INS-2026-101',
      tanggal: '2026-10-20',
      area: 'Pier 3 & Abutment Barat Jembatan Kali Bogowonto',
      kategori: 'Perancah dan akses kerja',
      petugas: 'Zahra Faizatun Najma',
      status: 'Selesai',
      catatan: 'Perancah shoring heavy-duty penahan bekisting pier head telah diuji kekuatannya oleh konsultan MK.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Life jacket dan harness terpakai' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Bantaran sungai bersih dari limbah beton' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'Aman', note: 'Shoring pipa tebal terpasang kokoh' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Genset kedap air berjarak 15 meter' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Service crane beroperasi normal' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Safety net terpasang di atas aliran air' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Pelampung darurat siap di pos pinggir sungai' }
      ]
    },
    {
      id: 'ins_j2',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'INS-2026-102',
      tanggal: '2026-10-24',
      area: 'Zona Erection Balok PCI Girder Span 40m',
      kategori: 'Alat dan mesin',
      petugas: 'Budi Santoso, S.T.',
      status: 'Selesai',
      catatan: 'Dua unit Mobile Crane kapasitas 150 Ton telah lulus uji beban dan plat landasan baja terpasang di bawah outrigger.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Helm bersubchin strap kencang' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Area radius ayunan steril dari orang asing' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'N/A', note: 'Pekerjaan di lantai tanah padat' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Tidak ada kabel udara melintang' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'SILO crane dan sertifikat rigger aktif' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'Aman', note: 'Tangga akses scaffolder berpagar' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Aman', note: 'Tanda batas radius bahaya dipasang pita kuning' }
      ]
    },
    {
      id: 'ins_j3',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'INS-2026-103',
      tanggal: '2026-10-28',
      area: 'Jalan Akses Kerja Dump Truck Tanah Timbunan Oprit Timur',
      kategori: 'Pengendalian area kerja',
      petugas: 'Zahra Faizatun Najma',
      status: 'Perlu Tindak Lanjut',
      catatan: 'Persimpangan perlintasan dump truck ke jalan nasional belum dilengkapi lampu peringatan dan petugas pengatur lalu lintas.',
      checklist: [
        { id: 'chk_apd', name: 'Kepatuhan Penggunaan APD Wajib', status: 'Aman', note: 'Sopir memakai rompi dan sepatu' },
        { id: 'chk_housekeeping', name: 'Kerapian Area Kerja & Housekeeping', status: 'Aman', note: 'Ceceran tanah disemprot mobil tangki' },
        { id: 'chk_perancah', name: 'Kondisi Perancah & Akses Kerja', status: 'N/A', note: 'Pekerjaan tanah' },
        { id: 'chk_listrik', name: 'Keselamatan Instalasi Listrik', status: 'Aman', note: 'Penerangan pos jaga aman' },
        { id: 'chk_alat_mesin', name: 'Kelaikan Alat Berat & Mesin Kerja', status: 'Aman', note: 'Dump truck rem berfungsi normal' },
        { id: 'chk_proteksi_jatuh', name: 'Proteksi Bahaya Jatuh & Bukaan Void', status: 'N/A', note: 'Area datar' },
        { id: 'chk_rambu_p3k', name: 'Rambu K3, Jalur Evakuasi & Kotak P3K', status: 'Tidak Aman', note: 'Belum ada flagman dan lampu peringatan putar' }
      ]
    }
  ];

  // --- DEFAULT DEMO RISKS (HIRADC 5x5) ---
  const DEFAULT_RISKS = [
    // Proyek 1: Gedung Mandiri
    {
      id: 'ra_1',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-001',
      aktivitas: 'Pekerjaan Pengecoran Pelat Lantai Ketinggian 16 Meter',
      bahaya: 'Kegagalan sistem bekisting/shoring akibat kelebihan beban beton basah',
      dampak: 'Bekisting ambruk, pekerja tertimpa adukan beton, fatalitas dan kerusakan struktural',
      pengendalianAda: 'Pengecekan visual support shoring pipa oleh pengawas lapangan',
      likelihood: 3,
      severity: 5,
      score: 15,
      level: 'Tinggi',
      rekomendasi: 'Rekayasa Teknik: Perhitungan beban shoring bekisting oleh Structural Engineer, pasang double bracing diagonal, dan terapkan inspeksi pre-pour check sheet wajib tanda tangan HSE.',
      pic: 'Site Engineer & Tim HSE',
      target: '2026-11-05'
    },
    {
      id: 'ra_2',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-002',
      aktivitas: 'Perakitan dan Pembongkaran Scaffolding Modular Luar Gedung',
      bahaya: 'Pekerja terjatuh dari ketinggian lebih dari 10 meter saat menyambung pipa',
      dampak: 'Fraktur tulang belakang, cedera kepala berat, fatalitas kematian',
      pengendalianAda: 'Penggunaan safety belt biasa',
      likelihood: 4,
      severity: 4,
      score: 16,
      level: 'Tinggi',
      rekomendasi: 'Wajib 100% tie-off dengan full body harness double lanyard shock absorber terhubung lifeline independen, sertifikasi scaffolder Kemenaker, dan safety net penahan jatuh.',
      pic: 'Scaffolding Supervisor & HSE Lead',
      target: '2026-11-02'
    },
    {
      id: 'ra_3',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-003',
      aktivitas: 'Pengangkatan Material Baja WF Menggunakan Tower Crane saat Cuaca Angin',
      bahaya: 'Beban berayun tak terkendali (uncontrolled swing), sling putus, muatan jatuh',
      dampak: 'Menimpa pekerja di lantai bawah, merusak fasilitas umum sekitar proyek',
      pengendalianAda: 'Rigger memberi aba-aba peluit kepada operator crane',
      likelihood: 3,
      severity: 5,
      score: 15,
      level: 'Tinggi',
      rekomendasi: 'Administrasi: Pasang anemometer digital pengukur kecepatan angin di puncak TC, batalkan lifting jika angin > 20 knot, pasang tag line tali kendali ganda, dan sterilkan radius putar.',
      pic: 'Crane Operator & HSE Lead',
      target: '2026-10-31'
    },
    {
      id: 'ra_4',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-004',
      aktivitas: 'Pekerjaan Pengelasan Sambungan Kolom Baja di Ketinggian',
      bahaya: 'Percikan bunga api las (spatter) jatuh membakar terpal pelindung & material kayu',
      dampak: 'Kebakaran di area konstruksi, kerusakan struktur, luka bakar pekerja',
      pengendalianAda: 'Tersedia 1 tabung APAR di pos keamanan berjarak 50 meter',
      likelihood: 3,
      severity: 3,
      score: 9,
      level: 'Sedang',
      rekomendasi: 'Pasang fire blanket tahan api di bawah titik las, sediakan APAR CO2 6kg langsung di platform kerja, tunjuk safety watch man selama pengelasan dan 30 menit sesudahnya.',
      pic: 'Subkon Mekanikal / Safety Man',
      target: '2026-11-08'
    },
    {
      id: 'ra_5',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-005',
      aktivitas: 'Galian Tanah Basemen Sedalam 4.5 Meter Dekat Saluran Kota',
      bahaya: 'Dinding tanah galian longsor mendadak (cave-in) akibat getaran alat berat & rembesan air',
      dampak: 'Pekerja tertimbun longsoran tanah, robohnya dinding pagar sekitar proyek',
      pengendalianAda: 'Pembuatan kemiringan tanah (sloping) sederhana tanpa perkuatan',
      likelihood: 4,
      severity: 5,
      score: 20,
      level: 'Ekstrem',
      rekomendasi: 'Rekayasa Teknik: Pemasangan sheet pile baja dan struts bracing penahan tanah, dewatering berkala, monitoring inclinometer pergeseran tanah setiap hari sebelum jam kerja dimulai.',
      pic: 'Geotechnical Engineer & Site Safety',
      target: '2026-10-30'
    },
    {
      id: 'ra_6',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'RA-2026-006',
      aktivitas: 'Pekerjaan Pemasangan Keramik dan Pemotongan Granit dengan Gerinda',
      bahaya: 'Paparan debu silika respirabel dan pecahan piringan mata gerinda terlempar',
      dampak: 'Gangguan pernapasan kronis (silikosis), luka sobek pada mata/wajah pekerja',
      pengendalianAda: 'Pekerja memakai masker kain tipis',
      likelihood: 2,
      severity: 2,
      score: 4,
      level: 'Rendah',
      rekomendasi: 'Wajib masker respirator partikulat N95/FFP2, pelindung wajah (face shield), pastikan cover pelindung gerinda terpasang kencang dan terapkan metode pemotongan basah (wet cutting).',
      pic: 'Pelaksana Finishing & Logistik',
      target: '2026-11-12'
    },
    // Proyek 2: Jembatan & Flyover Bandara YIA
    {
      id: 'ra_j1',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'RA-2026-101',
      aktivitas: 'Erection Balok PCI Girder Panjang 40.8 Meter dengan Dual Mobile Crane',
      bahaya: 'Crane tipping (terguling) atau sling baja putus saat manuver swing balok beton',
      dampak: 'Balok girder runtuh menimpa pekerja, fatalitas jamak, kerusakan crane senilai milyaran',
      pengendalianAda: 'Pengecekan visual sling kawat baja oleh mandor',
      likelihood: 3,
      severity: 5,
      score: 15,
      level: 'Tinggi',
      rekomendasi: 'Wajib steel matting di bawah outrigger crane, perhitungan daya dukung tanah CBR > 10%, persetujuan tertulis lifting plan oleh Lifting Engineer dan HSE Manager.',
      pic: 'Lifting Supervisor & Tim K3 Jembatan',
      target: '2026-11-04'
    },
    {
      id: 'ra_j2',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'RA-2026-102',
      aktivitas: 'Pengecoran Pier Head Jembatan di Ketinggian 14 Meter di Atas Sungai',
      bahaya: 'Pekerja terjatuh dari platform bekisting ke aliran air sungai berarus deras',
      dampak: 'Tenggelam, cedera kepala parah akibat benturan batu kali, fatalitas',
      pengendalianAda: 'Pemasangan tali tambang sederhana di sekeliling bekisting',
      likelihood: 3,
      severity: 5,
      score: 15,
      level: 'Tinggi',
      rekomendasi: 'Pasang jaring penahan jatuh (safety net catch-fan) di bawah platform, wajib full body harness ganda terkait ke horizontal lifeline wire rope 10mm, dan sediakan perahu rescue.',
      pic: 'Pelaksana Struktur Jembatan & Safety Officer',
      target: '2026-11-06'
    },
    {
      id: 'ra_j3',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'RA-2026-103',
      aktivitas: 'Pemadatan Tanah Timbunan Oprit dengan Vibro Roller 12 Ton Dekat Tebing',
      bahaya: 'Alat pemadat tergelincir atau terguling ke lereng galian sedalam 5 meter',
      dampak: 'Operator terjepit di dalam kabin alat berat, kerusakan fatal alat pemadat',
      pengendalianAda: 'Operator berpengalaman mengemudikan alat',
      likelihood: 2,
      severity: 4,
      score: 8,
      level: 'Sedang',
      rekomendasi: 'Buat tanggul tanah pengaman (windrow) setinggi minimal 1/2 diameter roda di tepi lereng, operator wajib menggunakan sabuk pengaman (seat belt) ROPS.',
      pic: 'Supervisor Tanah & Operator Vibro',
      target: '2026-11-10'
    }
  ];

  // --- DEFAULT DEMO FINDINGS (GEDUNG & JEMBATAN) ---
  const DEFAULT_FINDINGS = [
    // Proyek 1: Gedung Mandiri
    {
      id: 'fnd_1',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-001',
      tanggal: '2026-10-18',
      area: 'Workshop Fabrikasi Baja & Pembesian',
      kategori: 'Instalasi listrik',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Kabel daya sambungan mesin bar bender berisolasi terkelupas melintasi lantai berlumpur basah tanpa pipa pelindung conduit dan tanpa steker standar industri.',
      risiko: 'Tinggi',
      tindakan: 'Matikan arus dari panel utama, ganti kabel dengan jenis serabut heavy duty berinsulasi ganda (NYMHY), pasang steker industri 3-pin, gantung kabel menggunakan tiang S hook setinggi minimal 2 meter.',
      pic: 'Teknisi Listrik Proyek & Mandor Besi',
      target: '2026-10-19',
      status: 'Closed',
      catatanSelesai: 'Kabel telah diganti baru berisolasi ganda dan digantung pada tiang penyangga isolator setinggi 2.2 meter pada tanggal 19 Oktober 2026.',
      refInspeksi: 'INS-2026-002'
    },
    {
      id: 'fnd_2',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-002',
      tanggal: '2026-10-20',
      area: 'Lantai 5 Zona Bekisting Tepi Luar',
      kategori: 'Penggunaan APD',
      jenis: 'Tindakan Tidak Aman (Unsafe Act)',
      deskripsi: 'Ditemukan 3 orang pekerja tukang kayu bekisting melepas helm pelindung kepala dan tidak mengaitkan safety harness saat bekerja di tepi perimeter lantai setinggi 18 meter.',
      risiko: 'Ekstrem',
      tindakan: 'Hentikan pekerjaan seketika (Stop Work Order sementara), berikan safety briefing khusus di pos HSE, pasang horizontal lifeline wire rope baja 10mm, wajibkan penggunaan full body harness double hook 100% tied-off.',
      pic: 'Mandor Struktur & Zahra Faizatun Najma',
      target: '2026-10-20',
      status: 'Closed',
      catatanSelesai: 'Pekerja diberikan pembinaan di kantor HSE, wire lifeline perimeter telah dipasang, seluruh tukang kembali bekerja dengan full body harness double hook.',
      refInspeksi: 'INS-2026-001'
    },
    {
      id: 'fnd_3',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-003',
      tanggal: '2026-10-24',
      area: 'Tangga Darurat Akses Lantai 2 ke Lantai 3',
      kategori: 'Housekeeping',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Penumpukan sisa potongan kayu balok bekisting berpaku berkarat mencuat dan potongan kawat bendrat di bordes tangga darurat yang menghalangi jalur evakuasi.',
      risiko: 'Sedang',
      tindakan: 'Lakukan pembersihan menyeluruh (housekeeping), bengkokkan/cabut paku yang mencuat sebelum dibuang ke waste bin kayu, bersihkan jalur evakuasi agar steril dari hambatan.',
      pic: 'Pelaksana Housekeeping & Subkon Bekisting',
      target: '2026-10-25',
      status: 'Closed',
      catatanSelesai: 'Puing kayu dan kawat telah dibersihkan bersih, rambu arah evakuasi hijau telah dipasang di bordes tangga.',
      refInspeksi: 'INS-2026-006'
    },
    {
      id: 'fnd_4',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-004',
      tanggal: '2026-10-27',
      area: 'Lantai 7 Zona Void Lift Core',
      kategori: 'Rambu dan pengamanan lokasi',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Bukaan void shaft lift sedalam 7 lantai (28 meter) terbuka tanpa penutup papan kayu tebal dan tanpa pagar pengaman hard barricade, berisiko tinggi menyebabkan pekerja terjatuh.',
      risiko: 'Ekstrem',
      tindakan: 'Pasang pagar pengaman barikade pipa ganda (top rail 1.1m, mid rail 0.6m, toe board 15cm) yang dicat kuning-hitam serta pasang rambu peringatan BAHAYA JATUH - BUKAAN VOID.',
      pic: 'Mandor Pengaman Void & Tim Safety',
      target: '2026-10-29',
      status: 'In Progress',
      catatanSelesai: 'Pipa galvanis dan klem sedang dirakit di workshop lantai dasar untuk dipasang segera.',
      refInspeksi: 'INS-2026-005'
    },
    {
      id: 'fnd_5',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-005',
      tanggal: '2026-10-28',
      area: 'Posko Workshop Fabrikasi & Pengelasan',
      kategori: 'Alat dan mesin',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Tabung gas asetilen dan tabung oksigen disimpan berdampingan tanpa dirantai pengaman tegak pada troli tabung dan penutup katup silinder (valve cap) tidak terpasang.',
      risiko: 'Tinggi',
      tindakan: 'Pisahkan tabung gas oksigen dan asetilen dengan jarak minimal 6 meter atau sekat tahan api 1.5m, ikat tegak dengan rantai besi kokoh pada troli, pasang tutup katup tabung, sediakan APAR powder 6kg.',
      pic: 'Koordinator Fabrikasi & Safety Officer',
      target: '2026-10-30',
      status: 'Open',
      catatanSelesai: '',
      refInspeksi: 'INS-2026-002'
    },
    {
      id: 'fnd_6',
      projectId: 'proj_mandiri',
      projectName: 'Proyek Pembangunan Gedung Mandiri Tower (10 Lantai)',
      projectLocation: 'Kabupaten Sleman, D.I. Yogyakarta',
      no: 'FND-2026-006',
      tanggal: '2026-10-29',
      area: 'Zona Bongkar Pasang Scaffolding Perimeter Timur',
      kategori: 'Perancah dan akses kerja',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Papan platform lantai kerja (catwalk) scaffolding pipa lantai 4 renggang lebih dari 10 cm, beberapa papan tidak diikat klem dan toe board penahan material belum dipasang.',
      risiko: 'Tinggi',
      tindakan: 'Pasang papan platform rapat tanpa celah, klem kuat ke pipa transom scaffolding, pasang toe board setinggi 15 cm di sekeliling platform kerja untuk mencegah alat terjatuh.',
      pic: 'Supervisor Scaffolding & Site HSE',
      target: '2026-10-31',
      status: 'Open',
      catatanSelesai: '',
      refInspeksi: 'INS-2026-001'
    },
    // Proyek 2: Jembatan & Flyover Bandara YIA
    {
      id: 'fnd_j1',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'FND-2026-101',
      tanggal: '2026-10-23',
      area: 'Tepi Lereng Abutment Barat Jembatan',
      kategori: 'Rambu dan pengamanan lokasi',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Tepi lereng galian oprit abutment sedalam 6 meter belum dipasang hard barricade pipa dan rambu peringatan bahaya jurang tebing.',
      risiko: 'Ekstrem',
      tindakan: 'Pasang barikade pipa ganda dicat kuning-hitam setinggi 1.1 meter dan pasang terpal penutup lereng untuk mencegah erosi saat hujan lebat.',
      pic: 'Pelaksana Lapangan Abutment',
      target: '2026-10-25',
      status: 'In Progress',
      catatanSelesai: 'Pipa galvanis sedang dipasang dan terpal telah disiapkan.',
      refInspeksi: 'INS-2026-101'
    },
    {
      id: 'fnd_j2',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'FND-2026-102',
      tanggal: '2026-10-26',
      area: 'Titik Pengelasan Sambungan Girder Baja',
      kategori: 'Penggunaan APD',
      jenis: 'Tindakan Tidak Aman (Unsafe Act)',
      deskripsi: 'Tukang las (welder) mengelas sambungan plat diafragma tanpa menggunakan kedok las otomatis dan sarung tangan kulit tahan panas robek.',
      risiko: 'Sedang',
      tindakan: 'Ganti kedok las auto-darkening baru dari gudang K3 dan berikan sarung tangan kulit las heavy duty tebal.',
      pic: 'Mandor Fabrikasi & Safety Man',
      target: '2026-10-26',
      status: 'Closed',
      catatanSelesai: 'Pekerja telah diberikan APD baru lengkap dan pengawasan las diperketat.',
      refInspeksi: 'INS-2026-102'
    },
    {
      id: 'fnd_j3',
      projectId: 'proj_jembatan',
      projectName: 'Proyek Pembangunan Jembatan & Flyover Akses Bandara YIA',
      projectLocation: 'Kabupaten Kulon Progo, D.I. Yogyakarta',
      no: 'FND-2026-103',
      tanggal: '2026-10-28',
      area: 'Jalan Akses Material Oprit Timur',
      kategori: 'Pengendalian area kerja',
      jenis: 'Kondisi Tidak Aman (Unsafe Condition)',
      deskripsi: 'Tidak ada petugas pemandu lalu lintas (flagman) saat dump truck pengangkut tanah timbunan bermanuver mundur menyeberangi jalan umum.',
      risiko: 'Tinggi',
      tindakan: 'Tugaskan 2 orang flagman bersertifikat lengkap dengan rompi reflektif, peluit, dan rambu bendera merah/hijau untuk mengatur arus kendaraan.',
      pic: 'Koordinator Traffic Management Proyek',
      target: '2026-10-30',
      status: 'Open',
      catatanSelesai: '',
      refInspeksi: 'INS-2026-103'
    }
  ];

  // --- APPLICATION STATE ---
  const state = {
    projects: [],
    activeProjectId: 'proj_mandiri',
    inspections: [],
    risks: [],
    findings: [],
    users: [],
    currentUserId: null,
    activityLogs: [],
    pmNotes: {},
    currentPage: 'cover',
    intendedPage: null,
    activeModalChecklist: [],
    charts: {
      category: null,
      monthly: null
    },
    pendingAction: null
  };

  // --- STORAGE HELPERS ---
  function loadFromStorage(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error(`Gagal membaca ${key} dari localStorage:`, e);
      return defaultValue;
    }
  }

  function saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Gagal menyimpan ${key} ke localStorage:`, e);
      showToast('Gagal menyimpan ke penyimpanan lokal browser!', 'error');
    }
  }

  // --- ROLE & AUTH HELPERS (SIMULASI MULTI-ROLE LOCALSTORAGE) ---
  function getCurrentUser() {
    if (!state.currentUserId) return null;
    const found = state.users.find(u => u.id === state.currentUserId && u.active !== false);
    return found || null;
  }

  function getCurrentRole() {
    const user = getCurrentUser();
    return user ? user.role : null;
  }

  function getRoleMeta(role) {
    return ROLE_CONFIG[role] || ROLE_CONFIG.hse;
  }

  function hasPermission(perm) {
    const role = getCurrentRole();
    if (!role) return false;
    const cfg = ROLE_CONFIG[role];
    return cfg ? cfg.permissions.includes(perm) : false;
  }

  function canAccessPage(pageId) {
    if (pageId === 'cover' || pageId === 'login') return true;
    const role = getCurrentRole();
    if (!role) return false;
    const cfg = ROLE_CONFIG[role];
    return cfg ? cfg.allowedPages.includes(pageId) : false;
  }

  function logActivity(moduleName, actionLabel, detailText) {
    const user = getCurrentUser();
    const entry = {
      id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      projectId: state.activeProjectId,
      actorName: user ? user.name : 'Sistem',
      actorRole: user ? getRoleMeta(user.role).label : 'System',
      module: moduleName,
      action: actionLabel,
      detail: detailText
    };
    state.activityLogs.unshift(entry);
    if (state.activityLogs.length > 120) {
      state.activityLogs = state.activityLogs.slice(0, 120);
    }
    saveToStorage(STORAGE_KEYS.ACTIVITY_LOG, state.activityLogs);
  }

  function createHistoryEntry(actionLabel, fromStatus, toStatus, picName, noteText) {
    const user = getCurrentUser();
    return {
      id: 'hist_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      actorName: user ? user.name : 'Sistem',
      actorRole: user ? getRoleMeta(user.role).label : 'System',
      action: actionLabel,
      fromStatus: fromStatus || '-',
      toStatus: toStatus || '-',
      pic: picName || '-',
      note: noteText || ''
    };
  }

  function enterApplication() {
    const user = getCurrentUser();
    if (user) {
      navigateTo('dashboard');
    } else {
      state.intendedPage = 'dashboard';
      navigateTo('login');
    }
  }

  function loginAsUser(userId) {
    const target = state.users.find(u => u.id === userId);
    if (!target) {
      showToast('Akun pengguna tidak ditemukan!', 'error');
      return;
    }
    if (target.active === false) {
      showToast(`Akun "${target.name}" sedang dinonaktifkan oleh Admin!`, 'error');
      return;
    }

    state.currentUserId = target.id;
    saveToStorage(STORAGE_KEYS.CURRENT_USER_ID, state.currentUserId);
    logActivity('Autentikasi', 'Login Role', `Masuk sebagai ${target.name} (${getRoleMeta(target.role).label})`);

    applySettingsToUI();
    applyRolePermissionsUI();

    const dest = (state.intendedPage && canAccessPage(state.intendedPage)) ? state.intendedPage : 'dashboard';
    state.intendedPage = null;
    navigateTo(dest);
    renderAllViews();

    showToast(`Selamat datang, ${target.name} (${getRoleMeta(target.role).label})`, 'success');
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const emailVal = (document.getElementById('loginEmail')?.value || '').trim().toLowerCase();
    const passVal = document.getElementById('loginPassword')?.value || '';

    const matched = state.users.find(u =>
      u.email.toLowerCase() === emailVal || u.name.toLowerCase() === emailVal
    );

    if (!matched || matched.password !== passVal) {
      showToast('Email/username atau kata sandi salah! (Kata sandi demo default: 123)', 'error');
      return;
    }
    if (matched.active === false) {
      showToast('Akun Anda dinonaktifkan oleh Admin Sistem. Hubungi Admin proyek.', 'error');
      return;
    }

    loginAsUser(matched.id);
  }

  function logoutUser() {
    const user = getCurrentUser();
    if (user) {
      logActivity('Autentikasi', 'Logout', `${user.name} keluar dari sesi`);
    }
    state.currentUserId = null;
    state.intendedPage = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    applySettingsToUI();
    applyRolePermissionsUI();
    renderLoginAccounts();
    navigateTo('login');
    showToast('Anda telah keluar dari sesi akun.', 'info');
  }

  function renderLoginAccounts() {
    const container = document.getElementById('loginDemoAccountsGrid');
    if (!container) return;

    container.innerHTML = state.users.map(u => {
      const meta = getRoleMeta(u.role);
      const isDisabled = u.active === false;
      return `
        <button type="button" class="demo-account-card" ${isDisabled ? 'disabled' : ''} onclick="app.loginAsUser('${u.id}')">
          <div class="demo-acc-top">
            <span class="role-badge ${meta.badgeClass}"><i class="fa-solid ${meta.icon}"></i> ${escapeHtml(meta.label)}</span>
            ${isDisabled
              ? '<span class="badge badge-danger">Nonaktif</span>'
              : '<span class="badge badge-success">Aktif</span>'}
          </div>
          <div class="demo-acc-name">${escapeHtml(u.name)}</div>
          <div class="demo-acc-email">${escapeHtml(u.email)} • sandi: ${escapeHtml(u.password)}</div>
          <div class="demo-acc-desc">${escapeHtml(u.areaScope || meta.dashDesc)}</div>
        </button>
      `;
    }).join('');
  }

  function applyRolePermissionsUI() {
    const user = getCurrentUser();
    const role = user ? user.role : null;
    const meta = role ? getRoleMeta(role) : null;

    // Cover Auth Status Badge
    const coverAuthText = document.getElementById('coverAuthStatusText');
    if (coverAuthText) {
      coverAuthText.textContent = user
        ? `Aktif: ${user.name} (${meta.shortLabel})`
        : 'SMKK Permen PUPR No. 10/2021 • Belum Login';
    }

    // Sidebar & Header User Identity
    const elSideUser = document.getElementById('sidebarUserName');
    const elSideRole = document.getElementById('sidebarUserRole');
    const elSideBadge = document.getElementById('sidebarUserRoleBadge');
    const elHeadName = document.getElementById('headerUserName');
    const elHeadRole = document.getElementById('headerUserRole');
    const elHeadBadge = document.getElementById('headerUserRoleBadge');

    if (user && meta) {
      if (elSideUser) elSideUser.textContent = user.name;
      if (elSideRole) elSideRole.textContent = user.areaScope || meta.label;
      if (elSideBadge) {
        elSideBadge.className = `role-badge ${meta.badgeClass}`;
        elSideBadge.textContent = meta.shortLabel;
      }
      if (elHeadName) elHeadName.textContent = user.name;
      if (elHeadRole) elHeadRole.textContent = meta.label;
      if (elHeadBadge) {
        elHeadBadge.className = `role-badge ${meta.badgeClass}`;
        elHeadBadge.textContent = meta.shortLabel;
      }
    }

    // Sidebar Menu Filtering based on Role
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      const page = link.dataset.page;
      const li = link.closest('li');
      if (!li) return;
      if (!user && page !== 'cover') {
        li.style.display = 'none';
      } else {
        li.style.display = canAccessPage(page) ? '' : 'none';
      }
    });

    // Hide empty nav group labels
    document.querySelectorAll('.sidebar-nav .nav-group-label').forEach(label => {
      const nextUl = label.nextElementSibling;
      if (nextUl && nextUl.classList.contains('nav-menu-list')) {
        const hasVisible = Array.from(nextUl.children).some(li => li.style.display !== 'none');
        label.style.display = hasVisible ? '' : 'none';
      }
    });

    // Action Buttons Visibility by Permission
    const toggleBtn = (id, allowed) => {
      const el = document.getElementById(id);
      if (el) el.style.display = allowed ? '' : 'none';
    };

    toggleBtn('btnOpenModalInspeksi', hasPermission('create_inspection'));
    toggleBtn('btnOpenModalRisiko', hasPermission('create_risk'));
    toggleBtn('btnOpenModalTemuan', hasPermission('create_finding'));
    toggleBtn('btnQuickAddFinding', hasPermission('create_finding'));
    toggleBtn('btnHeaderNewProject', hasPermission('manage_projects'));
    toggleBtn('btnSwitchAddNew', hasPermission('manage_projects'));
    toggleBtn('dashManageIdentityBtn', hasPermission('manage_projects'));
    toggleBtn('btnOpenModalNewProject', hasPermission('manage_projects'));
    toggleBtn('btnResetDataDemo', hasPermission('reset_demo'));
    toggleBtn('btnResetDemoSettings', hasPermission('reset_demo'));
    toggleBtn('adminUsersCard', hasPermission('manage_users'));

    // Customize label for Pelaksana reporting unsafe conditions
    const btnOpenTemuan = document.getElementById('btnOpenModalTemuan');
    if (btnOpenTemuan && role === 'pelaksana') {
      btnOpenTemuan.innerHTML = '<i class="fa-solid fa-plus"></i> Lapor Kondisi Tidak Aman';
    } else if (btnOpenTemuan) {
      btnOpenTemuan.innerHTML = '<i class="fa-solid fa-plus"></i> Catat Temuan Baru';
    }

    const btnQuick = document.getElementById('btnQuickAddFinding');
    if (btnQuick) {
      const txt = btnQuick.querySelector('.btn-text');
      if (txt) txt.textContent = role === 'pelaksana' ? 'Lapor Bahaya' : 'Temuan Baru';
    }

    // Settings Form Readonly lock if non-admin
    const formSettings = document.getElementById('formSettings');
    if (formSettings) {
      const canManageProj = hasPermission('manage_projects');
      formSettings.querySelectorAll('input, select, button[type="submit"]').forEach(ctrl => {
        ctrl.disabled = !canManageProj;
      });
    }

    // PM Approval Form visibility
    const formPm = document.getElementById('formPmApproval');
    if (formPm) {
      formPm.style.display = hasPermission('pm_approve_report') ? 'block' : 'none';
    }
  }

  // --- PROJECT ACCESSORS & HELPERS ---
  function getActiveProject() {
    const found = state.projects.find(p => p.id === state.activeProjectId);
    return found || state.projects[0] || DEFAULT_PROJECTS[0];
  }

  function getProjectInspections(projId = state.activeProjectId) {
    const defaultId = state.projects[0] ? state.projects[0].id : 'proj_mandiri';
    return state.inspections.filter(i => (i.projectId || defaultId) === projId);
  }

  function getProjectRisks(projId = state.activeProjectId) {
    const defaultId = state.projects[0] ? state.projects[0].id : 'proj_mandiri';
    return state.risks.filter(r => (r.projectId || defaultId) === projId);
  }

  function getProjectFindings(projId = state.activeProjectId) {
    const defaultId = state.projects[0] ? state.projects[0].id : 'proj_mandiri';
    return state.findings.filter(f => (f.projectId || defaultId) === projId);
  }

  function getFindingOverdueInfo(item) {
    if (!item || item.status === 'Closed' || !item.target) {
      return { isOverdue: false, daysLate: 0 };
    }
    const todayStr = getTodayIsoDate();
    if (item.target < todayStr) {
      const diffMs = new Date(todayStr) - new Date(item.target);
      const days = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
      return { isOverdue: true, daysLate: days };
    }
    return { isOverdue: false, daysLate: 0 };
  }

  // --- INITIALIZE APPLICATION ---
  function initApp() {
    // 1. Load Users & Auth Session
    const storedUsers = loadFromStorage(STORAGE_KEYS.USERS, null);
    if (!storedUsers || storedUsers.length === 0) {
      state.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
      saveToStorage(STORAGE_KEYS.USERS, state.users);
    } else {
      state.users = storedUsers;
    }

    const storedUserId = loadFromStorage(STORAGE_KEYS.CURRENT_USER_ID, null);
    if (storedUserId && state.users.some(u => u.id === storedUserId && u.active !== false)) {
      state.currentUserId = storedUserId;
    } else {
      state.currentUserId = null;
    }

    state.activityLogs = loadFromStorage(STORAGE_KEYS.ACTIVITY_LOG, []);
    state.pmNotes = loadFromStorage(STORAGE_KEYS.PM_NOTES, {});

    // 2. Load Projects & Active Project
    let storedProjects = loadFromStorage(STORAGE_KEYS.PROJECTS, null);

    if (!storedProjects || storedProjects.length === 0) {
      const legacySettings = loadFromStorage(STORAGE_KEYS.LEGACY_SETTINGS, null);
      if (legacySettings && legacySettings.projectName) {
        const migratedProject = {
          ...DEFAULT_PROJECTS[0],
          projectName: legacySettings.projectName,
          contractor: legacySettings.contractor || DEFAULT_PROJECTS[0].contractor,
          address: legacySettings.location || DEFAULT_PROJECTS[0].address,
          hseOfficer: legacySettings.hseOfficer || DEFAULT_PROJECTS[0].hseOfficer,
          hseNim: legacySettings.hseNim || DEFAULT_PROJECTS[0].hseNim,
          safeHours: legacySettings.safeHours || DEFAULT_PROJECTS[0].safeHours,
          targetHours: legacySettings.targetHours || DEFAULT_PROJECTS[0].targetHours
        };
        state.projects = [migratedProject, DEFAULT_PROJECTS[1]];
      } else {
        state.projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      }
      saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
    } else {
      state.projects = storedProjects;
    }

    // Active project ID
    const storedActiveId = loadFromStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, null);
    if (storedActiveId && state.projects.some(p => p.id === storedActiveId)) {
      state.activeProjectId = storedActiveId;
    } else {
      state.activeProjectId = state.projects[0].id;
      saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);
    }

    // 3. Load Inspections (with backward compatibility)
    const storedInspections = loadFromStorage(STORAGE_KEYS.INSPECTIONS, null);
    if (!storedInspections || storedInspections.length === 0) {
      state.inspections = JSON.parse(JSON.stringify(DEFAULT_INSPECTIONS));
      saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
    } else {
      state.inspections = storedInspections.map(i => ({
        ...i,
        projectId: i.projectId || state.projects[0].id,
        projectName: i.projectName || state.projects[0].projectName,
        projectLocation: i.projectLocation || `${state.projects[0].city}, ${state.projects[0].province}`
      }));
    }

    // 4. Load Risks (with backward compatibility)
    const storedRisks = loadFromStorage(STORAGE_KEYS.RISKS, null);
    if (!storedRisks || storedRisks.length === 0) {
      state.risks = JSON.parse(JSON.stringify(DEFAULT_RISKS));
      saveToStorage(STORAGE_KEYS.RISKS, state.risks);
    } else {
      state.risks = storedRisks.map(r => ({
        ...r,
        projectId: r.projectId || state.projects[0].id,
        projectName: r.projectName || state.projects[0].projectName,
        projectLocation: r.projectLocation || `${state.projects[0].city}, ${state.projects[0].province}`
      }));
    }

    // 5. Load Findings (with backward compatibility + history)
    const storedFindings = loadFromStorage(STORAGE_KEYS.FINDINGS, null);
    if (!storedFindings || storedFindings.length === 0) {
      state.findings = JSON.parse(JSON.stringify(DEFAULT_FINDINGS)).map(f => ({
        ...f,
        history: f.history || [createHistoryEntry('Temuan Dicatat', '-', f.status, f.pic, 'Data awal simulasi proyek')]
      }));
      saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
    } else {
      state.findings = storedFindings.map(f => ({
        ...f,
        projectId: f.projectId || state.projects[0].id,
        projectName: f.projectName || state.projects[0].projectName,
        projectLocation: f.projectLocation || `${state.projects[0].city}, ${state.projects[0].province}`,
        history: Array.isArray(f.history) && f.history.length > 0
          ? f.history
          : [{ id: 'hist_legacy_' + f.id, timestamp: (f.tanggal || getTodayIsoDate()) + 'T08:00:00', actorName: 'HSE System', actorRole: 'HSE Inspector', action: 'Temuan Tercatat', fromStatus: '-', toStatus: f.status, pic: f.pic, note: 'Catatan historis' }]
      }));
    }

    // 6. Update UI for Active Project & Auth Role
    applySettingsToUI();
    renderLoginAccounts();
    applyRolePermissionsUI();

    // 7. Start Live Clock
    startLiveClock();

    // 8. Setup Event Listeners
    setupEventListeners();

    // 9. Navigation Route
    const hash = window.location.hash.replace('#', '');
    const validPages = ['cover', 'login', 'dashboard', 'inspeksi', 'risiko', 'temuan', 'laporan', 'pengaturan'];
    const initialPage = validPages.includes(hash) ? hash : 'cover';
    if (initialPage !== 'cover' && initialPage !== 'login' && !getCurrentUser()) {
      state.intendedPage = initialPage;
      navigateTo('login');
    } else {
      navigateTo(initialPage);
    }

    // 10. Initial Render
    renderAllViews();
  }

  // --- UI & SETTINGS SYNC ---
  function applySettingsToUI() {
    const p = getActiveProject();
    if (!p) return;

    // Sidebar Active Project Pill
    const elSidebarProject = document.getElementById('sidebarProjectName');
    const elSidebarType = document.getElementById('sidebarProjectType');
    const elSidebarLoc = document.getElementById('sidebarProjectLocation');
    const elSidebarUser = document.getElementById('sidebarUserName');

    if (elSidebarProject) elSidebarProject.textContent = p.projectName;
    if (elSidebarType) elSidebarType.textContent = p.projectType || 'Konstruksi';
    if (elSidebarLoc) elSidebarLoc.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.city || p.province || 'Indonesia')}`;
    const curUser = getCurrentUser();
    if (elSidebarUser) elSidebarUser.textContent = curUser ? curUser.name : (p.hseOfficer || 'Zahra Faizatun N.');

    // Header Project Quick Switcher
    const headerProjSelect = document.getElementById('headerProjectSelector');
    if (headerProjSelect) {
      headerProjSelect.innerHTML = state.projects.map(proj => `
        <option value="${escapeHtml(proj.id)}" ${proj.id === p.id ? 'selected' : ''}>
          ${escapeHtml(proj.projectName)} [${escapeHtml(proj.projectType || 'Proyek')}]
        </option>
      `).join('');
    }

    // Header Safe Hours
    const elHeaderHours = document.getElementById('headerSafeHours');
    if (elHeaderHours) elHeaderHours.textContent = Number(p.safeHours || 0).toLocaleString('id-ID');

    // Dashboard Project Identity Card (Requirement 4 & 7)
    const dashName = document.getElementById('dashProjName');
    const dashTypeBadge = document.getElementById('dashProjTypeBadge');
    const dashCityBadge = document.getElementById('dashProjCityBadge');
    const dashAddress = document.getElementById('dashProjAddress');
    const dashCityProv = document.getElementById('dashProjCityProv');
    const dashContractor = document.getElementById('dashProjContractor');
    const dashManager = document.getElementById('dashProjManager');
    const dashAvatar = document.getElementById('dashProjTypeAvatar');

    if (dashName) dashName.textContent = p.projectName;
    if (dashTypeBadge) {
      const typeIcons = {
        Gedung: 'fa-building',
        Jalan: 'fa-road',
        Jembatan: 'fa-bridge',
        Lainnya: 'fa-helmet-safety'
      };
      const icon = typeIcons[p.projectType] || 'fa-helmet-safety';
      dashTypeBadge.innerHTML = `<i class="fa-solid ${icon}"></i> Jenis: ${escapeHtml(p.projectType || 'Gedung')}`;
    }
    if (dashCityBadge) dashCityBadge.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.city)}, ${escapeHtml(p.province)}`;
    if (dashAddress) dashAddress.textContent = p.address || '-';
    if (dashCityProv) dashCityProv.textContent = `${p.city || ''}, ${p.province || ''}`;
    if (dashContractor) dashContractor.textContent = p.contractor || '-';
    if (dashManager) dashManager.textContent = p.projectManager || 'Project Manager';
    if (dashAvatar) {
      const typeIcons = {
        Gedung: 'fa-building',
        Jalan: 'fa-road',
        Jembatan: 'fa-bridge',
        Lainnya: 'fa-helmet-safety'
      };
      const icon = typeIcons[p.projectType] || 'fa-building';
      dashAvatar.innerHTML = `<i class="fa-solid ${icon}"></i>`;
    }

    // Cover Page Dynamic Data (Requirements B.6 & E)
    const coverName = document.getElementById('coverProjName');
    const coverType = document.getElementById('coverProjTypeBadge');
    const coverLoc = document.getElementById('coverProjLocation');
    const coverCont = document.getElementById('coverProjContractor');
    const coverHours = document.getElementById('coverSafeHours');

    if (coverName) coverName.textContent = p.projectName;
    if (coverType) coverType.textContent = p.projectType || 'Gedung';
    if (coverLoc) coverLoc.textContent = `${p.city || ''}, ${p.province || ''}`;
    if (coverCont) coverCont.textContent = p.contractor || '-';
    if (coverHours) coverHours.textContent = Number(p.safeHours || 0).toLocaleString('id-ID');

    // Context Bars on all other pages
    document.querySelectorAll('.ctx-project-name').forEach(el => el.textContent = p.projectName);
    document.querySelectorAll('.ctx-project-type').forEach(el => el.textContent = p.projectType || 'Konstruksi');
    document.querySelectorAll('.ctx-project-location').forEach(el => el.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.city)}, ${escapeHtml(p.province)}`);
    document.querySelectorAll('.ctx-project-contractor').forEach(el => el.textContent = p.contractor || '-');

    // Settings Form Inputs
    const setProj = document.getElementById('setProjectName');
    const setType = document.getElementById('setProjectType');
    const setAddr = document.getElementById('setAddress');
    const setCity = document.getElementById('setCity');
    const setProv = document.getElementById('setProvince');
    const setCont = document.getElementById('setContractor');
    const setMgr = document.getElementById('setProjectManager');
    const setOff = document.getElementById('setHseOfficer');
    const setNim = document.getElementById('setHseNim');
    const setHours = document.getElementById('setSafeHours');
    const setTarget = document.getElementById('setTargetHours');

    if (setProj) setProj.value = p.projectName || '';
    if (setType) setType.value = p.projectType || 'Gedung';
    if (setAddr) setAddr.value = p.address || '';
    if (setCity) setCity.value = p.city || '';
    if (setProv) setProv.value = p.province || '';
    if (setCont) setCont.value = p.contractor || '';
    if (setMgr) setMgr.value = p.projectManager || '';
    if (setOff) setOff.value = p.hseOfficer || '';
    if (setNim) setNim.value = p.hseNim || '';
    if (setHours) setHours.value = p.safeHours || 0;
    if (setTarget) setTarget.value = p.targetHours || 0;

    // Print Letterhead & Signatures
    const printProject = document.getElementById('printProjectName');
    const printType = document.getElementById('printProjectType');
    const printContractor = document.getElementById('printContractor');
    const printLoc = document.getElementById('printLocation');
    const printMgr = document.getElementById('printProjectManager');
    const printOfficer = document.getElementById('printHseOfficer');
    const sigPreparer = document.getElementById('sigPreparerName');
    const sigManager = document.getElementById('sigManagerName');

    if (printProject) printProject.textContent = p.projectName;
    if (printType) printType.textContent = p.projectType || 'Konstruksi';
    if (printContractor) printContractor.textContent = p.contractor;
    if (printLoc) printLoc.textContent = `${p.address}, ${p.city}, ${p.province}`;
    if (printMgr) printMgr.textContent = p.projectManager || '-';
    if (printOfficer) printOfficer.textContent = `${p.hseOfficer} (${p.hseNim})`;
    if (sigPreparer) sigPreparer.textContent = p.hseOfficer;
    if (sigManager) sigManager.textContent = p.projectManager || 'Project Manager';

    // Multi-Project Table in Settings
    renderProjectsTable();
  }

  // --- RENDER MULTI-PROJECTS TABLE IN SETTINGS ---
  function renderProjectsTable() {
    const tbody = document.getElementById('tableProjectsTbody');
    if (!tbody) return;

    tbody.innerHTML = state.projects.map((proj, idx) => {
      const isActive = proj.id === state.activeProjectId;
      const insCount = state.inspections.filter(i => (i.projectId || state.projects[0].id) === proj.id).length;
      const fndCount = state.findings.filter(f => (f.projectId || state.projects[0].id) === proj.id).length;

      return `
        <tr class="${isActive ? 'row-active-project' : ''}">
          <td>
            <strong>${escapeHtml(proj.projectName)}</strong><br>
            <span class="text-sm text-muted"><i class="fa-solid fa-map-pin"></i> ${escapeHtml(proj.address || '-')}</span>
          </td>
          <td><span class="badge badge-primary">${escapeHtml(proj.projectType || 'Gedung')}</span></td>
          <td><span class="text-sm">${escapeHtml(proj.city || '')}, ${escapeHtml(proj.province || '')}</span></td>
          <td>
            ${isActive
              ? '<span class="status-badge status-closed"><i class="fa-solid fa-circle-check"></i> Aktif</span>'
              : '<span class="status-badge status-open">Tidak Aktif</span>'}
          </td>
          <td class="text-center">
            <div class="table-actions">
              ${!isActive ? `
                <button class="btn btn-primary btn-sm" onclick="app.switchProject('${proj.id}')" title="Jadikan Proyek Aktif">
                  <i class="fa-solid fa-circle-check"></i> Aktifkan
                </button>
              ` : `
                <span class="badge badge-success"><i class="fa-solid fa-check"></i> Sedang Digunakan</span>
              `}
              ${state.projects.length > 1 ? `
                <button class="btn-table-action delete" onclick="app.deleteProject('${proj.id}')" title="Hapus Proyek Ini">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // --- PROJECT SWITCHING & MANAGEMENT (FEATURE 8, 9) ---
  function switchProject(projectId) {
    if (!state.projects.some(p => p.id === projectId)) return;

    state.activeProjectId = projectId;
    saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);

    applySettingsToUI();
    renderAllViews();

    const targetProj = getActiveProject();
    showToast(`Beralih ke proyek aktif: "${targetProj.projectName}"`, 'info');
  }

  function openProjectSwitchModal() {
    const list = document.getElementById('projectSwitchList');
    if (!list) return;

    list.innerHTML = state.projects.map(proj => {
      const isActive = proj.id === state.activeProjectId;
      const insCount = state.inspections.filter(i => (i.projectId || state.projects[0].id) === proj.id).length;
      const fndCount = state.findings.filter(f => (f.projectId || state.projects[0].id) === proj.id).length;

      return `
        <div class="project-card-option ${isActive ? 'is-active' : ''}" onclick="app.switchProject('${proj.id}'); app.closeModal('modalSwitchProject');">
          <div class="proj-opt-info">
            <strong>${escapeHtml(proj.projectName)}</strong>
            <div class="proj-opt-meta">
              <span><i class="fa-solid fa-helmet-safety"></i> ${escapeHtml(proj.projectType || 'Gedung')}</span>
              <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(proj.city || '')}, ${escapeHtml(proj.province || '')}</span>
              <span><i class="fa-solid fa-clipboard-check"></i> ${insCount} Inspeksi</span>
              <span><i class="fa-solid fa-triangle-exclamation"></i> ${fndCount} Temuan</span>
            </div>
          </div>
          <div>
            ${isActive
              ? '<span class="badge badge-success"><i class="fa-solid fa-check"></i> Aktif</span>'
              : '<button class="btn btn-outline btn-sm">Pilih Proyek Ini</button>'}
          </div>
        </div>
      `;
    }).join('');

    openModal('modalSwitchProject');
  }

  function openModalNewProject() {
    const form = document.getElementById('formNewProject');
    if (form) form.reset();
    openModal('modalNewProject');
  }

  function handleSaveNewProject(e) {
    e.preventDefault();
    const name = document.getElementById('newProjectName')?.value.trim();
    const type = document.getElementById('newProjectType')?.value;
    const address = document.getElementById('newProjectAddress')?.value.trim();
    const city = document.getElementById('newProjectCity')?.value.trim();
    const province = document.getElementById('newProjectProvince')?.value.trim();
    const contractor = document.getElementById('newProjectContractor')?.value.trim();
    const manager = document.getElementById('newProjectManager')?.value.trim();
    const hseOfficer = document.getElementById('newProjectHseOfficer')?.value.trim();
    const hseNim = document.getElementById('newProjectHseNim')?.value.trim() || '';
    const safeHours = Number(document.getElementById('newProjectSafeHours')?.value || 0);

    // Validation (Requirement 2)
    if (!name || !type || !address || !city || !province || !contractor || !manager || !hseOfficer) {
      showToast('Harap lengkapi semua kolom wajib proyek baru!', 'warning');
      return;
    }

    const newProject = {
      id: 'proj_' + Date.now(),
      projectName: name,
      projectType: type,
      address,
      city,
      province,
      contractor,
      projectManager: manager,
      hseOfficer,
      hseNim,
      safeHours: 0,
      targetHours: safeHours || 500000
    };

    state.projects.push(newProject);
    state.activeProjectId = newProject.id;

    saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
    saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);

    closeModal('modalNewProject');
    closeModal('modalSwitchProject');

    applySettingsToUI();
    renderAllViews();

    showToast(`Proyek baru "${name}" berhasil didaftarkan dan diaktifkan!`, 'success');
  }

  function deleteProject(projId) {
    if (state.projects.length <= 1) {
      showToast('Tidak dapat menghapus satu-satunya proyek konstruksi yang ada!', 'warning');
      return;
    }

    const targetProj = state.projects.find(p => p.id === projId);
    if (!targetProj) return;

    openConfirmDialog(
      'Hapus Proyek Konstruksi',
      `Apakah Anda yakin ingin menghapus proyek <strong>${escapeHtml(targetProj.projectName)}</strong> beserta seluruh catatan inspeksi, risiko, dan temuan di dalamnya?`,
      () => {
        // Remove project's data
        state.inspections = state.inspections.filter(i => (i.projectId || state.projects[0].id) !== projId);
        state.risks = state.risks.filter(r => (r.projectId || state.projects[0].id) !== projId);
        state.findings = state.findings.filter(f => (f.projectId || state.projects[0].id) !== projId);

        // Remove project from list
        state.projects = state.projects.filter(p => p.id !== projId);

        // If deleted was active, switch to first available
        if (state.activeProjectId === projId) {
          state.activeProjectId = state.projects[0].id;
        }

        saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
        saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);
        saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
        saveToStorage(STORAGE_KEYS.RISKS, state.risks);
        saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);

        applySettingsToUI();
        renderAllViews();

        showToast(`Proyek "${targetProj.projectName}" telah dihapus!`, 'success');
      }
    );
  }

  // --- SAVE ACTIVE PROJECT IDENTITY & LOCATION (REQUIREMENT 1, 2, 4, 7) ---
  function handleSaveProjectSettings(e) {
    e.preventDefault();

    const projectName = document.getElementById('setProjectName')?.value.trim();
    const projectType = document.getElementById('setProjectType')?.value;
    const address = document.getElementById('setAddress')?.value.trim();
    const city = document.getElementById('setCity')?.value.trim();
    const province = document.getElementById('setProvince')?.value.trim();
    const contractor = document.getElementById('setContractor')?.value.trim();
    const projectManager = document.getElementById('setProjectManager')?.value.trim();
    const hseOfficer = document.getElementById('setHseOfficer')?.value.trim();
    const hseNim = document.getElementById('setHseNim')?.value.trim() || '';
    const safeHours = Number(document.getElementById('setSafeHours')?.value || 0);
    const targetHours = Number(document.getElementById('setTargetHours')?.value || 0);

    // Validation (Requirement 2)
    if (!projectName || !projectType || !address || !city || !province || !contractor || !projectManager || !hseOfficer) {
      showToast('Harap isi semua kolom wajib bertanda bintang (*)!', 'warning');
      return;
    }

    // Confirmation modal before saving (Requirement 7)
    openConfirmDialog(
      'Konfirmasi Perubahan Identitas Proyek',
      `Apakah Anda yakin ingin memperbarui data identitas dan lokasi proyek <strong>"${escapeHtml(projectName)}"</strong>?<br><br>
       Lokasi baru: <strong>${escapeHtml(city)}, ${escapeHtml(province)}</strong><br>
       Kontraktor: <strong>${escapeHtml(contractor)}</strong><br>
       Penanggung Jawab: <strong>${escapeHtml(projectManager)}</strong><br><br>
       <span class="text-sm text-muted">Perubahan ini akan langsung diperbarui di dashboard, header, dan laporan resmi.</span>`,
      () => {
        const curr = getActiveProject();
        curr.projectName = projectName;
        curr.projectType = projectType;
        curr.address = address;
        curr.city = city;
        curr.province = province;
        curr.contractor = contractor;
        curr.projectManager = projectManager;
        curr.hseOfficer = hseOfficer;
        curr.hseNim = hseNim;
        curr.safeHours = safeHours;
        curr.targetHours = targetHours;

        // Save projects array
        saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);

        // Update UI everywhere
        applySettingsToUI();
        renderAllViews();

        showToast('Identitas dan lokasi proyek berhasil diperbarui!', 'success');
      }
    );
  }

  // --- LIVE CLOCK ---
  function startLiveClock() {
    const clockEl = document.getElementById('liveClock');
    const printDateEl = document.getElementById('printDateStr');
    const printDocDateEl = document.getElementById('printDocDate');

    function update() {
      const now = new Date();
      const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      const dateStr = now.toLocaleDateString('id-ID', options);
      const timeStr = now.toLocaleTimeString('id-ID', { hour12: false }) + ' WIB';

      if (clockEl) clockEl.textContent = `${dateStr} | ${timeStr}`;
      if (printDateEl) printDateEl.textContent = dateStr;
      if (printDocDateEl) printDocDateEl.textContent = now.getFullYear().toString();
    }
    update();
    setInterval(update, 1000);
  }

  // --- NAVIGATION (SPA CONTROLLER) ---
  function navigateTo(pageId) {
    // Redirect unauthenticated protected routes to login
    if (pageId !== 'cover' && pageId !== 'login' && !getCurrentUser()) {
      state.intendedPage = pageId;
      pageId = 'login';
    } else if (pageId !== 'cover' && pageId !== 'login' && !canAccessPage(pageId)) {
      showToast('Akses ditolak: jabatan Anda tidak memiliki izin membuka halaman ini.', 'warning');
      pageId = 'dashboard';
    }

    state.currentPage = pageId;

    // Toggle full-screen cover/auth mode layout
    const appLayout = document.querySelector('.app-layout');
    if (appLayout) {
      appLayout.classList.toggle('in-cover-mode', pageId === 'cover');
      appLayout.classList.toggle('in-auth-mode', pageId === 'login');
    }

    // Update Navigation links in sidebar
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      if (link.dataset.page === pageId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Update Views
    document.querySelectorAll('.page-view').forEach(view => {
      view.classList.remove('active');
    });

    const targetView = document.getElementById(`view-${pageId}`);
    if (targetView) {
      targetView.classList.add('active');
    }

    // Update Header Titles
    const titleMap = {
      cover: 'Beranda / Welcome - SAFEWORK HSE',
      login: 'Masuk Akun Multi-Role - SAFEWORK HSE',
      dashboard: getCurrentRole() ? getRoleMeta(getCurrentRole()).dashTitle : 'Dashboard K3 Konstruksi',
      inspeksi: 'Modul Inspeksi K3 Lapangan',
      risiko: 'Penilaian Risiko (HIRADC 5×5)',
      temuan: 'Laporan Temuan K3 (Unsafe Act & Condition)',
      laporan: 'Laporan Rekapitulasi & Kinerja K3',
      pengaturan: 'Pengaturan Proyek & Manajemen Akun'
    };

    const breadcrumbMap = {
      login: 'Login Role',
      dashboard: 'Dashboard',
      inspeksi: 'Inspeksi K3',
      risiko: 'Penilaian Risiko',
      temuan: 'Temuan K3',
      laporan: 'Laporan Rekapitulasi',
      pengaturan: 'Pengaturan & Akun'
    };

    const pageTitleEl = document.getElementById('pageTitle');
    const breadcrumbEl = document.getElementById('breadcrumbCurrent');

    if (pageTitleEl) pageTitleEl.textContent = titleMap[pageId] || 'SAFEWORK HSE';
    if (breadcrumbEl) breadcrumbEl.textContent = breadcrumbMap[pageId] || pageId;

    closeMobileSidebar();

    // Specific refresh actions
    if (pageId === 'login') {
      renderLoginAccounts();
    } else if (pageId === 'dashboard') {
      renderDashboard();
    } else if (pageId === 'inspeksi') {
      renderTableInspeksi();
    } else if (pageId === 'risiko') {
      renderTableRisiko();
    } else if (pageId === 'temuan') {
      renderTableTemuan();
    } else if (pageId === 'laporan') {
      renderReportView();
    } else if (pageId === 'pengaturan') {
      renderProjectsTable();
      renderUsersTable();
    }

    if (window.location.hash !== `#${pageId}`) {
      window.history.pushState(null, '', `#${pageId}`);
    }
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) {
      sidebar.classList.remove('active');
      sidebar.classList.remove('show');
    }
    if (overlay) {
      overlay.classList.remove('active');
      overlay.classList.remove('show');
    }
  }

  function openMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) {
      sidebar.classList.add('active');
      sidebar.classList.add('show');
    }
    if (overlay) {
      overlay.classList.add('active');
      overlay.classList.add('show');
    }
  }

  // --- RENDER ALL VIEWS & COUNTS ---
  function renderAllViews() {
    applyRolePermissionsUI();
    updateBadges();
    renderDashboard();
    renderTableInspeksi();
    renderTableRisiko();
    renderTableTemuan();
    renderReportView();
    renderUsersTable();
    renderLoginAccounts();
    if (window.lucide && typeof lucide.createIcons === 'function') {
      try { lucide.createIcons(); } catch (e) { /* ignore */ }
    }
  }

  function updateBadges() {
    const curIns = getProjectInspections();
    const curFnd = getProjectFindings();

    const totalInspeksi = curIns.length;
    const openTemuan = curFnd.filter(f => f.status !== 'Closed').length;

    const bIns = document.getElementById('badgeInspeksiCount');
    const bTem = document.getElementById('badgeTemuanOpenCount');

    if (bIns) bIns.textContent = totalInspeksi;
    if (bTem) bTem.textContent = openTemuan;
  }

  // ==========================================================================
  // 1. DASHBOARD MODULE (ROLE-ADAPTIVE & ISOLATED TO ACTIVE PROJECT)
  // ==========================================================================
  function renderDashboard() {
    const inspections = getProjectInspections();
    const findings = getProjectFindings();
    const risks = getProjectRisks();
    const role = getCurrentRole() || 'hse';
    const user = getCurrentUser();
    const meta = getRoleMeta(role);

    // Role Banner Update
    const bannerIcon = document.getElementById('roleBannerIcon');
    const bannerTitle = document.getElementById('roleBannerTitle');
    const bannerBadge = document.getElementById('roleBannerBadge');
    const bannerDesc = document.getElementById('roleBannerDesc');
    if (bannerIcon) bannerIcon.innerHTML = `<i class="fa-solid ${meta.icon}"></i>`;
    if (bannerTitle) bannerTitle.textContent = meta.dashTitle;
    if (bannerBadge) {
      bannerBadge.className = `role-badge ${meta.badgeClass}`;
      bannerBadge.textContent = user ? `${meta.label} • ${user.name}` : meta.label;
    }
    if (bannerDesc) bannerDesc.textContent = meta.dashDesc;

    // Counts
    const totalInspeksi = inspections.length;
    const insSelesai = inspections.filter(i => i.status === 'Selesai').length;
    const insFollowUp = inspections.filter(i => i.status === 'Perlu Tindak Lanjut').length;

    const totalTemuan = findings.length;
    const temuanOpen = findings.filter(f => f.status !== 'Closed').length;
    const temuanClosed = findings.filter(f => f.status === 'Closed').length;
    const temuanVerify = findings.filter(f => f.status === 'Menunggu Verifikasi').length;
    const overdueCount = findings.filter(f => getFindingOverdueInfo(f).isOverdue).length;
    const resolutionRate = totalTemuan > 0 ? Math.round((temuanClosed / totalTemuan) * 100) : 100;

    // DOM Updates
    const elTotIns = document.getElementById('dashTotalInspeksi');
    const elSubIns = document.getElementById('dashSubInspeksi');
    const elTotTem = document.getElementById('dashTotalTemuan');
    const elTemOpen = document.getElementById('dashTemuanOpen');
    const elSubTemOpen = document.getElementById('dashSubTemuanOpen');
    const elTemClosed = document.getElementById('dashTemuanClosed');
    const elSubRes = document.getElementById('dashSubResolutionRate');

    if (elTotIns) elTotIns.textContent = totalInspeksi;
    if (elSubIns) elSubIns.textContent = `${insSelesai} selesai, ${insFollowUp} tindak lanjut`;
    if (elTotTem) elTotTem.textContent = totalTemuan;
    if (elTemOpen) elTemOpen.textContent = temuanOpen;
    if (elSubTemOpen) {
      if (overdueCount > 0) {
        elSubTemOpen.textContent = `${overdueCount} melewati target (Overdue) • ${temuanVerify} tunggu verifikasi`;
      } else {
        elSubTemOpen.textContent = temuanOpen > 0 ? `${temuanOpen} memerlukan tindak lanjut` : 'Semua temuan terselesaikan';
      }
    }
    if (elTemClosed) elTemClosed.textContent = temuanClosed;
    if (elSubRes) elSubRes.textContent = `Tingkat resolusi: ${resolutionRate}%`;

    // Risk Counts
    const riskCounts = { Rendah: 0, Sedang: 0, Tinggi: 0, Ekstrem: 0 };
    risks.forEach(r => {
      if (riskCounts[r.level] !== undefined) riskCounts[r.level]++;
    });

    const elRLow = document.getElementById('dashRiskCountLow');
    const elRMed = document.getElementById('dashRiskCountMed');
    const elRHigh = document.getElementById('dashRiskCountHigh');
    const elRExt = document.getElementById('dashRiskCountExt');

    if (elRLow) elRLow.textContent = riskCounts.Rendah;
    if (elRMed) elRMed.textContent = riskCounts.Sedang;
    if (elRHigh) elRHigh.textContent = riskCounts.Tinggi;
    if (elRExt) elRExt.textContent = riskCounts.Ekstrem;

    // Safety Banner calculation
    const safetyScoreEl = document.getElementById('dashSafetyScore');
    const safetyBadgeEl = document.getElementById('bannerSafetyStatusBadge');
    const bannerMsg = document.getElementById('bannerSafetyMessage');

    let safetyIndex = 100;
    if (totalTemuan > 0) {
      safetyIndex = Math.max(40, Math.min(100, Math.round(50 + (resolutionRate * 0.5) - (riskCounts.Ekstrem * 3))));
    }

    if (safetyScoreEl) safetyScoreEl.textContent = `${safetyIndex}%`;

    if (safetyBadgeEl && bannerMsg) {
      if (totalTemuan === 0 && totalInspeksi === 0) {
        safetyBadgeEl.className = 'badge badge-info';
        safetyBadgeEl.textContent = 'PROYEK BARU';
        bannerMsg.textContent = 'Belum ada catatan inspeksi dan temuan di proyek ini. Mulai catat inspeksi K3 pertama.';
      } else if (temuanOpen === 0) {
        safetyBadgeEl.className = 'badge badge-success';
        safetyBadgeEl.textContent = 'SANGAT BAIK / KONDUSIF';
        bannerMsg.textContent = 'Semua temuan keselamatan telah berhasil ditindaklanjuti dan diverifikasi. Proyek beroperasi aman optimal.';
      } else if (overdueCount > 0) {
        safetyBadgeEl.className = 'badge badge-danger';
        safetyBadgeEl.textContent = `PERHATIAN: ${overdueCount} OVERDUE`;
        bannerMsg.textContent = `Terdapat ${overdueCount} temuan K3 yang melewati batas target penyelesaian! Segera lakukan percepatan mitigasi.`;
      } else if (temuanOpen <= 2) {
        safetyBadgeEl.className = 'badge badge-info';
        safetyBadgeEl.textContent = 'TERKENDALI';
        bannerMsg.textContent = `Tingkat penyelesaian temuan mencapai ${resolutionRate}%. Ada ${temuanOpen} temuan yang sedang dalam proses tindak lanjut.`;
      } else {
        safetyBadgeEl.className = 'badge badge-warning';
        safetyBadgeEl.textContent = 'PERHATIAN KHUSUS';
        bannerMsg.textContent = `Terdapat ${temuanOpen} temuan ketidaksesuaian K3 yang masih terbuka. Pelaksana wajib mempercepat perbaikan.`;
      }
    }

    renderRoleSpecificWidget(role, inspections, findings, risks);
    renderDashboardQuickActions(role);
    renderRecentFindingsTable();
    updateDashboardCharts();
  }

  function renderRoleSpecificWidget(role, inspections, findings, risks) {
    const container = document.getElementById('roleSpecificWidget');
    if (!container) return;

    const activeProj = getActiveProject();

    if (role === 'hse') {
      const needVerify = findings.filter(f => f.status === 'Menunggu Verifikasi');
      const overdueItems = findings.filter(f => getFindingOverdueInfo(f).isOverdue);
      container.innerHTML = `
        <div class="card" style="border-left: 4px solid var(--accent-k3-red); margin-bottom: 0;">
          <div class="card-header">
            <div>
              <h4><i class="fa-solid fa-clipboard-check text-danger"></i> Fokus Kerja HSE Inspector: Antrean Verifikasi & Overdue</h4>
              <p class="card-subtitle">${needVerify.length} temuan diajukan Pelaksana untuk verifikasi • ${overdueItems.length} temuan melewati target</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.openModalInspeksi()">
              <i class="fa-solid fa-plus"></i> Inspeksi Baru
            </button>
          </div>
          ${needVerify.length > 0 ? `
            <div class="table-responsive">
              <table class="data-table">
                <thead><tr><th>No. Temuan</th><th>Area</th><th>PIC Pelaksana</th><th>Status</th><th>Aksi HSE</th></tr></thead>
                <tbody>
                  ${needVerify.map(item => `
                    <tr>
                      <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
                      <td>${escapeHtml(item.area)}</td>
                      <td>${escapeHtml(item.pic)}</td>
                      <td><span class="status-badge status-verify">Menunggu Verifikasi</span></td>
                      <td>
                        <button class="btn btn-success btn-sm" onclick="app.openModalTindakLanjut('${item.id}')">
                          <i class="fa-solid fa-check-double"></i> Verifikasi HSE
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<p class="text-sm text-muted" style="margin:0;"><i class="fa-solid fa-circle-check text-success"></i> Tidak ada antrean temuan menunggu verifikasi HSE saat ini.</p>`}
        </div>
      `;
    } else if (role === 'pelaksana') {
      const pendingTasks = findings.filter(f => f.status !== 'Closed');
      container.innerHTML = `
        <div class="card" style="border-left: 4px solid var(--info-blue); margin-bottom: 0;">
          <div class="card-header">
            <div>
              <h4><i class="fa-solid fa-hard-hat text-primary"></i> Daftar Tindak Lanjut Pekerjaan Lapangan (Pelaksana)</h4>
              <p class="card-subtitle">Tindak lanjuti temuan, unggah foto dokumentasi perbaikan, dan ajukan verifikasi ke HSE</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.openModalTemuan()">
              <i class="fa-solid fa-plus"></i> Lapor Kondisi Tidak Aman
            </button>
          </div>
          ${pendingTasks.length > 0 ? `
            <div class="table-responsive">
              <table class="data-table">
                <thead><tr><th>No. Temuan</th><th>Area Pekerjaan</th><th>PIC</th><th>Target</th><th>Status</th><th>Tindak Lanjut</th></tr></thead>
                <tbody>
                  ${pendingTasks.slice(0, 5).map(item => {
                    const ov = getFindingOverdueInfo(item);
                    return `
                      <tr>
                        <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
                        <td>${escapeHtml(item.area)}</td>
                        <td>${escapeHtml(item.pic)}</td>
                        <td>${formatDateIndo(item.target)} ${ov.isOverdue ? `<span class="badge-overdue">OVERDUE +${ov.daysLate}h</span>` : ''}</td>
                        <td><span class="status-badge ${getStatusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></td>
                        <td>
                          ${item.status === 'Menunggu Verifikasi'
                            ? '<span class="text-xs text-muted">Menunggu Verifikasi HSE</span>'
                            : `<button class="btn btn-secondary btn-sm" onclick="app.openModalTindakLanjut('${item.id}')"><i class="fa-solid fa-wrench"></i> Tindak Lanjuti</button>`}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<p class="text-sm text-muted" style="margin:0;">Semua temuan K3 pada proyek ini sudah selesai (Closed).</p>`}
        </div>
      `;
    } else if (role === 'owner') {
      const pmStatus = state.pmNotes[activeProj.id]?.status || 'Menunggu Review';
      const openCount = findings.filter(f => f.status !== 'Closed').length;
      const highExt = findings.filter(f => f.risiko === 'Tinggi' || f.risiko === 'Ekstrem').length;
      container.innerHTML = `
        <div class="card" style="border-left: 4px solid var(--safety-green); margin-bottom: 0;">
          <div class="card-header">
            <div>
              <h4><i class="fa-solid fa-building-user text-success"></i> Ringkasan Monitoring Keselamatan (Owner Representative)</h4>
              <p class="card-subtitle">Pemantauan kepatuhan SMK3 kontraktor pelaksana (Mode Read-Only)</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.navigateTo('laporan')">
              <i class="fa-solid fa-print"></i> Lihat & Cetak Laporan K3
            </button>
          </div>
          <div class="detail-grid" style="margin-bottom:0;">
            <div class="detail-item"><label>Temuan Belum Selesai</label><strong>${openCount} Kasus</strong></div>
            <div class="detail-item"><label>Temuan Risiko Tinggi/Ekstrem</label><strong>${highExt} Kasus</strong></div>
            <div class="detail-item"><label>Total Penilaian HIRADC</label><strong>${risks.length} Aktivitas</strong></div>
            <div class="detail-item"><label>Status Validasi Project Manager</label><strong>${escapeHtml(pmStatus)}</strong></div>
          </div>
        </div>
      `;
    } else if (role === 'pm') {
      const highRisks = risks.filter(r => r.level === 'Tinggi' || r.level === 'Ekstrem');
      const overdueItems = findings.filter(f => getFindingOverdueInfo(f).isOverdue);
      const pmNoteObj = state.pmNotes[activeProj.id] || { status: 'Menunggu Review', note: '' };
      container.innerHTML = `
        <div class="card" style="border-left: 4px solid var(--warning-amber); margin-bottom: 0;">
          <div class="card-header">
            <div>
              <h4><i class="fa-solid fa-user-tie text-amber"></i> Panel Evaluasi Pimpinan Proyek (Project Manager)</h4>
              <p class="card-subtitle">${highRisks.length} aktivitas HIRADC risiko Tinggi/Ekstrem • ${overdueItems.length} temuan mengalami keterlambatan (Overdue)</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.navigateTo('laporan')">
              <i class="fa-solid fa-file-signature"></i> Evaluasi & Setujui Laporan
            </button>
          </div>
          <div class="detail-grid" style="margin-bottom:0;">
            <div class="detail-item"><label>Kinerja Penutupan Temuan</label><strong>${findings.filter(f => f.status === 'Closed').length} / ${findings.length} Selesai</strong></div>
            <div class="detail-item"><label>Temuan Keterlambatan (Overdue)</label><strong class="text-danger">${overdueItems.length} Temuan</strong></div>
            <div class="detail-item"><label>Status Persetujuan Laporan PM</label><strong>${escapeHtml(pmNoteObj.status)}</strong></div>
            <div class="detail-item"><label>Catatan Terakhir PM</label><strong>${escapeHtml(pmNoteObj.note || 'Belum ada catatan')}</strong></div>
          </div>
        </div>
      `;
    } else if (role === 'admin') {
      const activeUsers = state.users.filter(u => u.active !== false).length;
      const inactiveUsers = state.users.length - activeUsers;
      const recentLogs = state.activityLogs.slice(0, 4);
      container.innerHTML = `
        <div class="card" style="border-left: 4px solid #7c3aed; margin-bottom: 0;">
          <div class="card-header">
            <div>
              <h4><i class="fa-solid fa-users-gear"></i> Ringkasan Administrasi Sistem & Akun Multi-Role</h4>
              <p class="card-subtitle">${activeUsers} akun aktif, ${inactiveUsers} akun nonaktif • ${state.projects.length} proyek konstruksi terdaftar</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.navigateTo('pengaturan')">
              <i class="fa-solid fa-sliders"></i> Kelola Akun & Proyek
            </button>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Modul</th><th>Aktivitas</th></tr></thead>
              <tbody>
                ${recentLogs.length > 0 ? recentLogs.map(lg => `
                  <tr>
                    <td class="text-xs font-mono">${escapeHtml(lg.timestamp.slice(0, 16).replace('T', ' '))}</td>
                    <td><strong>${escapeHtml(lg.actorName)}</strong> <span class="text-xs text-muted">(${escapeHtml(lg.actorRole)})</span></td>
                    <td><span class="badge badge-neutral">${escapeHtml(lg.module)}</span></td>
                    <td>${escapeHtml(lg.action)}: ${escapeHtml(lg.detail)}</td>
                  </tr>
                `).join('') : '<tr><td colspan="4" class="text-muted text-center">Belum ada log aktivitas tercatat.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
  }

  function renderDashboardQuickActions(role) {
    const listEl = document.getElementById('dashQuickActionsList');
    if (!listEl) return;

    const actions = [];
    if (role === 'hse') {
      actions.push(
        { cls: 'action-red', icon: 'fa-triangle-exclamation', title: 'Catat Temuan K3 Baru', desc: 'Laporkan unsafe action / unsafe condition', fn: 'app.openModalTemuan()' },
        { cls: 'action-blue', icon: 'fa-clipboard-check', title: 'Mulai Inspeksi Lapangan', desc: 'Isi checklist APD, perancah, listrik, dll.', fn: 'app.openModalInspeksi()' },
        { cls: 'action-amber', icon: 'fa-shield-halved', title: 'Analisis Risiko (HIRADC)', desc: 'Identifikasi bahaya dan matriks 5x5', fn: 'app.openModalRisiko()' },
        { cls: 'action-emerald', icon: 'fa-file-pdf', title: 'Rekapitulasi & Ekspor Laporan', desc: 'Unduh CSV atau cetak dokumen resmi PDF', fn: "app.navigateTo('laporan')" }
      );
    } else if (role === 'pelaksana') {
      actions.push(
        { cls: 'action-red', icon: 'fa-triangle-exclamation', title: 'Lapor Kondisi Tidak Aman', desc: 'Kirim laporan bahaya lapangan ke tim HSE', fn: 'app.openModalTemuan()' },
        { cls: 'action-blue', icon: 'fa-wrench', title: 'Daftar Tindak Lanjut Temuan', desc: 'Perbarui progres & ajukan verifikasi HSE', fn: "app.navigateTo('temuan')" },
        { cls: 'action-amber', icon: 'fa-clipboard-list', title: 'Lihat Inspeksi Lapangan', desc: 'Tinjau hasil checklist area pekerjaan', fn: "app.navigateTo('inspeksi')" }
      );
    } else if (role === 'owner' || role === 'pm') {
      actions.push(
        { cls: 'action-emerald', icon: 'fa-file-pdf', title: role === 'pm' ? 'Evaluasi & Setujui Laporan K3' : 'Lihat & Cetak Laporan Resmi', desc: 'Tinjau rekapitulasi, ekspor CSV, dan PDF', fn: "app.navigateTo('laporan')" },
        { cls: 'action-red', icon: 'fa-magnifying-glass-chart', title: 'Pantau Temuan K3 Proyek', desc: 'Cek temuan Open, risiko tinggi & Overdue', fn: "app.navigateTo('temuan')" },
        { cls: 'action-amber', icon: 'fa-triangle-exclamation', title: 'Tinjau Matriks Risiko HIRADC', desc: 'Monitor aktivitas berbahaya 5×5', fn: "app.navigateTo('risiko')" },
        { cls: 'action-blue', icon: 'fa-clipboard-check', title: 'Lihat Riwayat Inspeksi K3', desc: 'Monitor kegiatan inspeksi tim HSE', fn: "app.navigateTo('inspeksi')" }
      );
    } else if (role === 'admin') {
      actions.push(
        { cls: 'action-blue', icon: 'fa-users-gear', title: 'Kelola Akun & Role Pengguna', desc: 'Tambah akun, ubah role, aktif/nonaktifkan', fn: "app.navigateTo('pengaturan')" },
        { cls: 'action-amber', icon: 'fa-folder-plus', title: 'Daftarkan Proyek Baru', desc: 'Tambah proyek konstruksi terisolasi', fn: 'app.openModalNewProject()' },
        { cls: 'action-emerald', icon: 'fa-database', title: 'Cadangkan & Pulihkan Data', desc: 'Backup JSON di menu Pengaturan Proyek', fn: "app.navigateTo('pengaturan')" }
      );
    }

    listEl.innerHTML = actions.map(a => `
      <button type="button" class="quick-action-item ${a.cls}" onclick="${a.fn}">
        <div class="qa-icon"><i class="fa-solid ${a.icon}"></i></div>
        <div class="qa-text">
          <strong>${escapeHtml(a.title)}</strong>
          <span>${escapeHtml(a.desc)}</span>
        </div>
        <i class="fa-solid fa-chevron-right qa-arrow"></i>
      </button>
    `).join('');
  }

  function renderRecentFindingsTable() {
    const tbody = document.getElementById('dashRecentFindingsTbody');
    if (!tbody) return;

    const curFindings = getProjectFindings();
    const recent = [...curFindings].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 5);

    if (recent.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-table-row">
            <div class="empty-state-box">
              <i class="fa-regular fa-folder-open"></i>
              <p>Belum ada data temuan K3 pada proyek aktif ini.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = recent.map(item => {
      const riskClass = getRiskBadgeClass(item.risiko);
      const statusClass = getStatusBadgeClass(item.status);
      const ov = getFindingOverdueInfo(item);

      return `
        <tr>
          <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
          <td>${formatDateIndo(item.tanggal)}</td>
          <td>${escapeHtml(item.area)}</td>
          <td><span class="badge badge-neutral">${escapeHtml(item.kategori)}</span></td>
          <td style="max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(item.deskripsi)}">
            ${escapeHtml(item.deskripsi)}
          </td>
          <td><span class="risk-badge ${riskClass}">${escapeHtml(item.risiko)}</span></td>
          <td>
            <span class="status-badge ${statusClass}">${escapeHtml(item.status)}</span>
            ${ov.isOverdue ? `<br><span class="badge-overdue" style="margin-top:3px;">Overdue +${ov.daysLate}h</span>` : ''}
          </td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="app.showDetailTemuan('${item.id}')" title="Lihat Detail">
              <i class="fa-solid fa-eye"></i> Detail
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function updateDashboardCharts() {
    if (typeof Chart === 'undefined') return;

    const curFindings = getProjectFindings();
    const curInspections = getProjectInspections();

    // Chart 1: Category Breakdown
    const catCanvas = document.getElementById('chartCategory');
    if (catCanvas) {
      const categories = [
        'Penggunaan APD',
        'Housekeeping',
        'Perancah dan akses kerja',
        'Instalasi listrik',
        'Alat dan mesin',
        'Pengendalian area kerja',
        'Rambu dan pengamanan lokasi'
      ];

      const counts = categories.map(cat => curFindings.filter(f => f.kategori === cat).length);

      if (state.charts.category) {
        state.charts.category.destroy();
      }

      state.charts.category = new Chart(catCanvas, {
        type: 'doughnut',
        data: {
          labels: ['APD', 'Housekeeping', 'Perancah & Akses', 'Instalasi Listrik', 'Alat & Mesin', 'Pengendalian Area', 'Rambu & Barikade'],
          datasets: [{
            data: counts,
            backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#64748b'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { boxWidth: 12, font: { size: 11, family: 'Inter' }, padding: 10 }
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  const val = context.parsed || 0;
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                  return ` ${context.label}: ${val} temuan (${pct}%)`;
                }
              }
            }
          },
          cutout: '62%'
        }
      });
    }

    // Chart 2: Monthly Trends
    const monthlyCanvas = document.getElementById('chartMonthly');
    if (monthlyCanvas) {
      const months = ['Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt'];
      // Scale with project count
      const baseIns = Math.max(1, Math.round(curInspections.length / 2));
      const baseFnd = Math.max(1, Math.round(curFindings.length / 2));

      const insCounts = [baseIns, baseIns + 1, baseIns + 2, baseIns + 1, baseIns + 2, curInspections.length];
      const findCounts = [baseFnd, baseFnd + 1, baseFnd, baseFnd + 1, baseFnd, curFindings.length];

      if (state.charts.monthly) {
        state.charts.monthly.destroy();
      }

      state.charts.monthly = new Chart(monthlyCanvas, {
        type: 'bar',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Inspeksi K3',
              data: insCounts,
              backgroundColor: 'rgba(37, 99, 235, 0.85)',
              borderRadius: 6,
              barThickness: 16
            },
            {
              label: 'Temuan K3',
              data: findCounts,
              backgroundColor: 'rgba(239, 68, 68, 0.85)',
              borderRadius: 6,
              barThickness: 16
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12, family: 'Inter' } } }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 2 },
              grid: { color: 'rgba(226, 232, 240, 0.6)' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  // ==========================================================================
  // 2. MODUL INSPEKSI K3
  // ==========================================================================
  function renderTableInspeksi() {
    const tbody = document.getElementById('tableInspeksiTbody');
    const infoEl = document.getElementById('inspeksiCountInfo');
    if (!tbody) return;

    const curInspections = getProjectInspections();
    const curFindings = getProjectFindings();
    const canEdit = hasPermission('edit_inspection');
    const canDelete = hasPermission('delete_inspection');
    const searchTerm = (document.getElementById('filterInspeksiSearch')?.value || '').toLowerCase();
    const filterCat = document.getElementById('filterInspeksiCategory')?.value || '';
    const filterStat = document.getElementById('filterInspeksiStatus')?.value || '';

    let filtered = curInspections.filter(item => {
      const matchSearch = item.no.toLowerCase().includes(searchTerm) ||
        item.area.toLowerCase().includes(searchTerm) ||
        item.petugas.toLowerCase().includes(searchTerm);
      const matchCat = !filterCat || item.kategori === filterCat;
      const matchStat = !filterStat || item.status === filterStat;
      return matchSearch && matchCat && matchStat;
    });

    if (infoEl) {
      infoEl.textContent = `Menampilkan ${filtered.length} dari ${curInspections.length} inspeksi pada proyek aktif ini`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-table-row">
            <div class="empty-state-box">
              <i class="fa-regular fa-clipboard"></i>
              <p>Tidak ada data inspeksi yang sesuai pada proyek ini.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => {
      const unsafeCount = (item.checklist || []).filter(c => c.status === 'Tidak Aman').length;
      const amanCount = (item.checklist || []).filter(c => c.status === 'Aman').length;
      const linkedCount = curFindings.filter(f => f.refInspeksi === item.no).length;

      let badgeChecklist = `<span class="badge badge-success"><i class="fa-solid fa-check"></i> ${amanCount} Aman</span>`;
      if (unsafeCount > 0) {
        badgeChecklist += ` <span class="badge badge-danger"><i class="fa-solid fa-triangle-exclamation"></i> ${unsafeCount} Tidak Aman</span>`;
      }
      if (linkedCount > 0) {
        badgeChecklist += ` <span class="badge badge-info"><i class="fa-solid fa-link"></i> ${linkedCount} Temuan</span>`;
      }

      let statusBadge = item.status === 'Selesai'
        ? '<span class="status-badge status-closed">Selesai</span>'
        : (item.status === 'Perlu Tindak Lanjut'
          ? '<span class="status-badge status-open">Perlu Tindak Lanjut</span>'
          : '<span class="status-badge status-progress">Draft</span>');

      return `
        <tr>
          <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
          <td>${formatDateIndo(item.tanggal)}</td>
          <td>
            <strong>${escapeHtml(item.area)}</strong><br>
            <span class="text-xs text-muted"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(item.projectLocation || getActiveProject().city)}</span>
          </td>
          <td><span class="badge badge-neutral">${escapeHtml(item.kategori)}</span></td>
          <td>${escapeHtml(item.petugas)}</td>
          <td>${badgeChecklist}</td>
          <td>${statusBadge}</td>
          <td class="text-center">
            <div class="table-actions">
              <button class="btn-table-action" onclick="app.showDetailInspeksi('${item.id}')" title="Lihat Detail Checklist">
                <i class="fa-solid fa-eye"></i>
              </button>
              ${canEdit ? `
                <button class="btn-table-action" onclick="app.openEditInspeksi('${item.id}')" title="Edit Inspeksi">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>` : ''}
              ${canDelete ? `
                <button class="btn-table-action delete" onclick="app.confirmDeleteInspeksi('${item.id}')" title="Hapus Inspeksi">
                  <i class="fa-solid fa-trash-can"></i>
                </button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openModalInspeksi(editId = null) {
    if (editId && !hasPermission('edit_inspection')) {
      showToast('Akses ditolak: hanya HSE Inspector yang dapat mengubah data inspeksi.', 'warning');
      return;
    }
    if (!editId && !hasPermission('create_inspection')) {
      showToast('Akses ditolak: hanya HSE Inspector yang dapat membuat inspeksi K3 baru.', 'warning');
      return;
    }

    const modal = document.getElementById('modalInspeksi');
    const form = document.getElementById('formInspeksi');
    const title = document.getElementById('modalInspeksiTitle');
    const container = document.getElementById('inspeksiChecklistContainer');
    if (!modal || !form || !container) return;

    form.reset();

    const activeProj = getActiveProject();
    const curUser = getCurrentUser();
    let record = null;
    if (editId) {
      record = state.inspections.find(i => i.id === editId);
    }

    if (record) {
      title.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Data Inspeksi K3';
      document.getElementById('inspeksiId').value = record.id;
      document.getElementById('inspeksiNo').value = record.no;
      document.getElementById('inspeksiTanggal').value = record.tanggal;
      document.getElementById('inspeksiArea').value = record.area;
      document.getElementById('inspeksiKategori').value = record.kategori;
      document.getElementById('inspeksiPetugas').value = record.petugas;
      document.getElementById('inspeksiStatus').value = record.status;
      document.getElementById('inspeksiCatatan').value = record.catatan || '';
    } else {
      title.innerHTML = `<i class="fa-solid fa-clipboard-check"></i> Tambah Inspeksi K3 Baru — [${escapeHtml(activeProj.projectName)}]`;
      document.getElementById('inspeksiId').value = '';
      document.getElementById('inspeksiNo').value = generateNextId('INS', state.inspections);
      document.getElementById('inspeksiTanggal').value = getTodayIsoDate();
      document.getElementById('inspeksiArea').value = '';
      document.getElementById('inspeksiKategori').value = '';
      document.getElementById('inspeksiPetugas').value = (curUser ? curUser.name : null) || activeProj.hseOfficer || 'Zahra Faizatun Najma';
      document.getElementById('inspeksiStatus').value = 'Selesai';
      document.getElementById('inspeksiCatatan').value = '';
    }

    const currentChecklist = record && record.checklist && record.checklist.length > 0
      ? JSON.parse(JSON.stringify(record.checklist))
      : JSON.parse(JSON.stringify(STANDARD_CHECKLIST_TEMPLATE));

    state.activeModalChecklist = currentChecklist;

    container.innerHTML = currentChecklist.map((item, idx) => {
      const isUnsafe = item.status === 'Tidak Aman';
      return `
        <div class="chk-item-card ${isUnsafe ? 'is-unsafe' : ''}" id="chkCard_${item.id}">
          <div class="chk-item-top">
            <span class="chk-item-title">${idx + 1}. ${escapeHtml(item.name)}</span>
            <div class="chk-options-group">
              <label class="chk-option-label opt-aman">
                <input type="radio" name="chk_status_${item.id}" value="Aman" ${item.status === 'Aman' ? 'checked' : ''} onchange="app.handleChecklistChange('${item.id}')"> Aman
              </label>
              <label class="chk-option-label opt-tidak-aman">
                <input type="radio" name="chk_status_${item.id}" value="Tidak Aman" ${item.status === 'Tidak Aman' ? 'checked' : ''} onchange="app.handleChecklistChange('${item.id}')"> Tidak Aman
              </label>
              <label class="chk-option-label opt-na">
                <input type="radio" name="chk_status_${item.id}" value="N/A" ${item.status === 'N/A' ? 'checked' : ''} onchange="app.handleChecklistChange('${item.id}')"> N/A
              </label>
            </div>
          </div>
          <div class="chk-item-note-row">
            <input type="text" class="form-input" id="chkNote_${item.id}" placeholder="Catatan kondisi lapangan / spesifikasi temuan..." value="${escapeHtml(item.note || '')}">
            ${isUnsafe && hasPermission('create_finding') ? `
              <button type="button" class="btn-link-finding" onclick="app.quickCreateFindingFromChecklist('${item.id}', '${escapeHtml(item.name)}')">
                <i class="fa-solid fa-plus"></i> Buat Temuan
              </button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    modal.classList.add('active');
  }

  function handleChecklistChange(itemId) {
    const card = document.getElementById(`chkCard_${itemId}`);
    const selectedRadio = document.querySelector(`input[name="chk_status_${itemId}"]:checked`);
    if (!card || !selectedRadio) return;

    if (selectedRadio.value === 'Tidak Aman') {
      card.classList.add('is-unsafe');
      const noteRow = card.querySelector('.chk-item-note-row');
      if (noteRow && !noteRow.querySelector('.btn-link-finding') && hasPermission('create_finding')) {
        const itemTitle = card.querySelector('.chk-item-title').textContent.replace(/^\d+\.\s*/, '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-link-finding';
        btn.innerHTML = '<i class="fa-solid fa-plus"></i> Buat Temuan';
        btn.onclick = () => quickCreateFindingFromChecklist(itemId, itemTitle);
        noteRow.appendChild(btn);
      }
    } else {
      card.classList.remove('is-unsafe');
      const btn = card.querySelector('.btn-link-finding');
      if (btn) btn.remove();
    }
  }

  function quickCreateFindingFromChecklist(chkId, chkName) {
    const inspNo = document.getElementById('inspeksiNo').value;
    const inspArea = document.getElementById('inspeksiArea').value;
    const inspKategori = document.getElementById('inspeksiKategori').value || 'Pengendalian area kerja';
    const noteVal = document.getElementById(`chkNote_${chkId}`)?.value || '';

    closeModal('modalInspeksi');
    openModalTemuan();

    document.getElementById('temuanArea').value = inspArea;
    document.getElementById('temuanKategori').value = inspKategori;
    document.getElementById('temuanDeskripsi').value = `Temuan dari checklist [${chkName}]: ${noteVal}`;
    document.getElementById('temuanRisiko').value = 'Tinggi';
    document.getElementById('temuanRefInspeksi').value = inspNo;

    showToast('Form temuan otomatis diisi dari checklist tidak aman!', 'info');
  }

  function saveInspeksi(e) {
    e.preventDefault();
    const id = document.getElementById('inspeksiId').value;

    if (id && !hasPermission('edit_inspection')) {
      showToast('Akses ditolak untuk mengubah data inspeksi!', 'error');
      return;
    }
    if (!id && !hasPermission('create_inspection')) {
      showToast('Akses ditolak untuk membuat inspeksi baru!', 'error');
      return;
    }

    let no = document.getElementById('inspeksiNo').value.trim();
    const tanggal = document.getElementById('inspeksiTanggal').value;
    const area = document.getElementById('inspeksiArea').value.trim();
    const kategori = document.getElementById('inspeksiKategori').value;
    const petugas = document.getElementById('inspeksiPetugas').value.trim();
    const status = document.getElementById('inspeksiStatus').value;
    const catatan = document.getElementById('inspeksiCatatan').value.trim();

    if (!tanggal || !area || !kategori || !petugas) {
      showToast('Harap lengkapi semua bidang wajib bertanda *!', 'warning');
      return;
    }

    const templateSource = (state.activeModalChecklist && state.activeModalChecklist.length > 0)
      ? state.activeModalChecklist
      : STANDARD_CHECKLIST_TEMPLATE;

    const checklist = templateSource.map(t => {
      const selected = document.querySelector(`input[name="chk_status_${t.id}"]:checked`);
      const noteInput = document.getElementById(`chkNote_${t.id}`);
      return {
        id: t.id,
        name: t.name,
        status: selected ? selected.value : (t.status || 'Aman'),
        note: noteInput ? noteInput.value.trim() : ''
      };
    });

    const activeProj = getActiveProject();
    const curUser = getCurrentUser();

    if (id) {
      const index = state.inspections.findIndex(i => i.id === id);
      if (index !== -1) {
        state.inspections[index] = {
          ...state.inspections[index],
          tanggal,
          area,
          kategori,
          petugas,
          status,
          catatan,
          checklist,
          updatedBy: curUser ? curUser.name : petugas,
          updatedAt: new Date().toISOString()
        };
        logActivity('Inspeksi K3', 'Edit Inspeksi', `${no} - ${area}`);
        showToast(`Inspeksi ${no} berhasil diperbarui!`, 'success');
      }
    } else {
      // Ensure non-duplicate auto ID at save time
      if (!no || state.inspections.some(i => i.no === no)) {
        no = generateNextId('INS', state.inspections);
      }
      const newRecord = {
        id: 'ins_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        projectId: activeProj.id,
        projectName: activeProj.projectName,
        projectLocation: `${activeProj.city}, ${activeProj.province}`,
        no,
        tanggal,
        area,
        kategori,
        petugas,
        status,
        catatan,
        checklist,
        createdBy: curUser ? curUser.name : petugas,
        createdByRole: curUser ? curUser.role : 'hse',
        createdAt: new Date().toISOString()
      };
      state.inspections.unshift(newRecord);
      logActivity('Inspeksi K3', 'Tambah Inspeksi', `${no} - ${area} (${status})`);
      showToast(`Inspeksi baru ${no} disimpan pada proyek "${activeProj.projectName}"!`, 'success');
    }

    saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
    closeModal('modalInspeksi');
    renderAllViews();
  }

  function showDetailInspeksi(id) {
    const item = state.inspections.find(i => i.id === id);
    if (!item) return;

    const content = document.getElementById('detailInspeksiContent');
    if (!content) return;

    const linkedFindings = getProjectFindings().filter(f => f.refInspeksi === item.no);

    let checklistRows = (item.checklist || []).map((c, i) => {
      let badge = c.status === 'Aman'
        ? '<span class="badge badge-success">Aman</span>'
        : (c.status === 'Tidak Aman'
          ? '<span class="badge badge-danger">Tidak Aman</span>'
          : '<span class="badge badge-neutral">N/A</span>');

      return `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td>${badge}</td>
          <td>${escapeHtml(c.note || '-')}</td>
        </tr>
      `;
    }).join('');

    const linkedHtml = linkedFindings.length > 0
      ? `<div class="table-responsive"><table class="detail-chk-table">
          <thead><tr><th>No. Temuan</th><th>Deskripsi</th><th>Risiko</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${linkedFindings.map(f => `
              <tr>
                <td><strong class="font-mono">${escapeHtml(f.no)}</strong></td>
                <td>${escapeHtml(f.deskripsi)}</td>
                <td><span class="risk-badge ${getRiskBadgeClass(f.risiko)}">${escapeHtml(f.risiko)}</span></td>
                <td><span class="status-badge ${getStatusBadgeClass(f.status)}">${escapeHtml(f.status)}</span></td>
                <td><button class="btn btn-outline btn-sm" onclick="app.closeModal('modalDetailInspeksi'); app.showDetailTemuan('${f.id}')">Lihat</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>`
      : `<div class="detail-box text-muted">Belum ada temuan K3 yang ditautkan dengan inspeksi ${escapeHtml(item.no)}.</div>`;

    content.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item">
          <label>Proyek Terkait</label>
          <strong>${escapeHtml(item.projectName || getActiveProject().projectName)}</strong>
        </div>
        <div class="detail-item">
          <label>Lokasi Proyek</label>
          <strong>${escapeHtml(item.projectLocation || getActiveProject().city)}</strong>
        </div>
        <div class="detail-item">
          <label>Nomor Dokumen Inspeksi</label>
          <strong class="font-mono">${escapeHtml(item.no)}</strong>
        </div>
        <div class="detail-item">
          <label>Tanggal Pelaksanaan</label>
          <strong>${formatDateIndo(item.tanggal)}</strong>
        </div>
        <div class="detail-item">
          <label>Area / Lokasi Kerja Spesifik</label>
          <strong>${escapeHtml(item.area)}</strong>
        </div>
        <div class="detail-item">
          <label>Kategori Inspeksi</label>
          <span class="badge badge-neutral">${escapeHtml(item.kategori)}</span>
        </div>
        <div class="detail-item">
          <label>Nama Petugas HSE</label>
          <strong>${escapeHtml(item.petugas)}</strong>
        </div>
        <div class="detail-item">
          <label>Status Inspeksi</label>
          <strong>${escapeHtml(item.status)}</strong>
        </div>
      </div>

      <div class="detail-block">
        <label>Hasil Evaluasi Checklist Lapangan</label>
        <div class="table-responsive">
          <table class="detail-chk-table">
            <thead>
              <tr>
                <th style="width: 40px;">No</th>
                <th>Item Aspek Keselamatan</th>
                <th style="width: 120px;">Kondisi</th>
                <th>Catatan Kondisi Lapangan</th>
              </tr>
            </thead>
            <tbody>
              ${checklistRows}
            </tbody>
          </table>
        </div>
      </div>

      <div class="detail-block">
        <label>Catatan & Rekomendasi Umum Petugas HSE</label>
        <div class="detail-box">
          ${escapeHtml(item.catatan || 'Tidak ada catatan tambahan.')}
        </div>
      </div>

      <div class="detail-block">
        <label>Temuan K3 Terhubung (${linkedFindings.length})</label>
        ${linkedHtml}
      </div>
    `;

    openModal('modalDetailInspeksi');
  }

  function confirmDeleteInspeksi(id) {
    if (!hasPermission('delete_inspection')) {
      showToast('Akses ditolak: Anda tidak memiliki izin menghapus inspeksi!', 'error');
      return;
    }
    const item = state.inspections.find(i => i.id === id);
    if (!item) return;

    openConfirmDialog(
      'Hapus Data Inspeksi K3',
      `Apakah Anda yakin ingin menghapus inspeksi <strong>${item.no}</strong> di area "${item.area}"?`,
      () => {
        state.inspections = state.inspections.filter(i => i.id !== id);
        saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
        logActivity('Inspeksi K3', 'Hapus Inspeksi', `${item.no} - ${item.area}`);
        showToast(`Inspeksi ${item.no} telah dihapus!`, 'success');
        renderAllViews();
      }
    );
  }

  // ==========================================================================
  // 3. MODUL PENILAIAN RISIKO (HIRADC 5x5)
  // ==========================================================================
  function calculateRiskScore(l, s) {
    const score = Number(l) * Number(s);
    let level = 'Rendah';
    let badgeClass = 'risk-rendah';

    if (score >= 17) {
      level = 'Ekstrem';
      badgeClass = 'risk-ekstrem';
    } else if (score >= 10) {
      level = 'Tinggi';
      badgeClass = 'risk-tinggi';
    } else if (score >= 5) {
      level = 'Sedang';
      badgeClass = 'risk-sedang';
    } else {
      level = 'Rendah';
      badgeClass = 'risk-rendah';
    }

    return { score, level, badgeClass };
  }

  function updateMatrixCalculatorDisplay() {
    const l = Number(document.getElementById('risikoLikelihood')?.value || 3);
    const s = Number(document.getElementById('risikoSeverity')?.value || 3);
    const { score, level } = calculateRiskScore(l, s);

    const scoreNum = document.getElementById('calcScoreNum');
    const scoreLabel = document.getElementById('calcScoreLabel');
    const scoreBadge = document.getElementById('risikoScoreBadge');

    if (scoreNum) scoreNum.textContent = score;
    if (scoreLabel) scoreLabel.textContent = level;

    if (scoreBadge) {
      scoreBadge.className = 'calc-score-display';
      if (level === 'Ekstrem') {
        scoreBadge.style.backgroundColor = '#fee2e2';
        scoreBadge.style.borderColor = '#fca5a5';
        scoreBadge.style.color = '#991b1b';
      } else if (level === 'Tinggi') {
        scoreBadge.style.backgroundColor = '#ffedd5';
        scoreBadge.style.borderColor = '#fed7aa';
        scoreBadge.style.color = '#9a3412';
      } else if (level === 'Sedang') {
        scoreBadge.style.backgroundColor = '#fef3c7';
        scoreBadge.style.borderColor = '#fde68a';
        scoreBadge.style.color = '#92400e';
      } else {
        scoreBadge.style.backgroundColor = '#d1fae5';
        scoreBadge.style.borderColor = '#a7f3d0';
        scoreBadge.style.color = '#065f46';
      }
    }

    document.querySelectorAll('.mini-matrix-cell').forEach(cell => {
      const cellL = Number(cell.dataset.l);
      const cellS = Number(cell.dataset.s);
      if (cellL === l && cellS === s) {
        cell.classList.add('selected');
      } else {
        cell.classList.remove('selected');
      }
    });
  }

  function renderMiniMatrixGrid() {
    const grid = document.getElementById('miniMatrix5x5');
    if (!grid) return;

    let cellsHtml = '';
    for (let l = 5; l >= 1; l--) {
      for (let s = 1; s <= 5; s++) {
        const { score, level } = calculateRiskScore(l, s);
        let colorClass = 'cell-low';
        if (level === 'Ekstrem') colorClass = 'cell-ext';
        else if (level === 'Tinggi') colorClass = 'cell-high';
        else if (level === 'Sedang') colorClass = 'cell-med';

        cellsHtml += `
          <div class="mini-matrix-cell ${colorClass}" data-l="${l}" data-s="${s}" title="Likelihood ${l} × Severity ${s} = ${score} (${level})">
            ${score}
          </div>
        `;
      }
    }
    grid.innerHTML = cellsHtml;

    grid.querySelectorAll('.mini-matrix-cell').forEach(cell => {
      cell.addEventListener('click', function () {
        const l = this.dataset.l;
        const s = this.dataset.s;
        const lSelect = document.getElementById('risikoLikelihood');
        const sSelect = document.getElementById('risikoSeverity');
        if (lSelect) lSelect.value = l;
        if (sSelect) sSelect.value = s;
        updateMatrixCalculatorDisplay();
      });
    });
  }

  function renderTableRisiko() {
    const tbody = document.getElementById('tableRisikoTbody');
    const infoEl = document.getElementById('tableRisikoFooter');
    if (!tbody) return;

    const curRisks = getProjectRisks();
    const canEdit = hasPermission('edit_risk');
    const canDelete = hasPermission('delete_risk');
    const searchTerm = (document.getElementById('filterRisikoSearch')?.value || '').toLowerCase();
    const filterLevel = document.getElementById('filterRisikoLevel')?.value || '';

    let filtered = curRisks.filter(item => {
      const matchSearch = item.no.toLowerCase().includes(searchTerm) ||
        item.aktivitas.toLowerCase().includes(searchTerm) ||
        item.bahaya.toLowerCase().includes(searchTerm) ||
        item.dampak.toLowerCase().includes(searchTerm);
      const matchLevel = !filterLevel || item.level === filterLevel;
      return matchSearch && matchLevel;
    });

    if (infoEl) {
      infoEl.innerHTML = `<span class="text-muted">Menampilkan ${filtered.length} dari ${curRisks.length} penilaian risiko HIRADC pada proyek aktif ini</span>`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="empty-table-row">
            <div class="empty-state-box">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <p>Tidak ada data penilaian risiko yang cocok pada proyek ini.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => {
      const riskClass = getRiskBadgeClass(item.level);

      return `
        <tr>
          <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
          <td><strong>${escapeHtml(item.aktivitas)}</strong></td>
          <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.bahaya)}">
            ${escapeHtml(item.bahaya)}
          </td>
          <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.dampak)}">
            ${escapeHtml(item.dampak)}
          </td>
          <td><span class="font-mono">${item.likelihood} × ${item.severity}</span></td>
          <td><span class="risk-badge ${riskClass}">Skor ${item.score}: ${item.level}</span></td>
          <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.rekomendasi)}">
            ${escapeHtml(item.rekomendasi)}
          </td>
          <td>
            <div style="font-size: 11.5px;">
              <strong>${escapeHtml(item.pic)}</strong><br>
              <span class="text-muted"><i class="fa-regular fa-calendar"></i> ${formatDateIndo(item.target)}</span>
            </div>
          </td>
          <td class="text-center">
            <div class="table-actions">
              <button class="btn-table-action" onclick="app.showDetailRisiko('${item.id}')" title="Lihat Detail HIRADC">
                <i class="fa-solid fa-eye"></i>
              </button>
              ${canEdit ? `
                <button class="btn-table-action" onclick="app.openEditRisiko('${item.id}')" title="Edit Penilaian Risiko">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>` : ''}
              ${canDelete ? `
                <button class="btn-table-action delete" onclick="app.confirmDeleteRisiko('${item.id}')" title="Hapus Data">
                  <i class="fa-solid fa-trash-can"></i>
                </button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openModalRisiko(editId = null) {
    if (editId && !hasPermission('edit_risk')) {
      showToast('Akses ditolak: hanya HSE Inspector yang dapat mengubah penilaian HIRADC!', 'warning');
      return;
    }
    if (!editId && !hasPermission('create_risk')) {
      showToast('Akses ditolak: hanya HSE Inspector yang dapat menambah penilaian HIRADC!', 'warning');
      return;
    }

    const modal = document.getElementById('modalRisiko');
    const form = document.getElementById('formRisiko');
    const title = document.getElementById('modalRisikoTitle');
    if (!modal || !form) return;

    form.reset();
    renderMiniMatrixGrid();

    const activeProj = getActiveProject();
    let record = null;
    if (editId) {
      record = state.risks.find(r => r.id === editId);
    }

    if (record) {
      title.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Penilaian Risiko HIRADC';
      document.getElementById('risikoId').value = record.id;
      document.getElementById('risikoNo').value = record.no;
      document.getElementById('risikoAktivitas').value = record.aktivitas;
      document.getElementById('risikoBahaya').value = record.bahaya;
      document.getElementById('risikoDampak').value = record.dampak;
      document.getElementById('risikoPengendalianAda').value = record.pengendalianAda || '';
      document.getElementById('risikoLikelihood').value = record.likelihood;
      document.getElementById('risikoSeverity').value = record.severity;
      document.getElementById('risikoPengendalianTambahan').value = record.rekomendasi;
      document.getElementById('risikoPic').value = record.pic;
      document.getElementById('risikoTarget').value = record.target;
    } else {
      title.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Tambah Penilaian Risiko — [${escapeHtml(activeProj.projectName)}]`;
      document.getElementById('risikoId').value = '';
      document.getElementById('risikoNo').value = generateNextId('RA', state.risks);
      document.getElementById('risikoAktivitas').value = '';
      document.getElementById('risikoBahaya').value = '';
      document.getElementById('risikoDampak').value = '';
      document.getElementById('risikoPengendalianAda').value = '';
      document.getElementById('risikoLikelihood').value = 3;
      document.getElementById('risikoSeverity').value = 4;
      document.getElementById('risikoPengendalianTambahan').value = '';
      document.getElementById('risikoPic').value = 'Site Engineer / Pelaksana';
      document.getElementById('risikoTarget').value = getTodayIsoDate();
    }

    updateMatrixCalculatorDisplay();
    modal.classList.add('active');
  }

  function saveRisiko(e) {
    e.preventDefault();
    const id = document.getElementById('risikoId').value;
    if (id && !hasPermission('edit_risk')) {
      showToast('Akses ditolak!', 'error');
      return;
    }
    if (!id && !hasPermission('create_risk')) {
      showToast('Akses ditolak!', 'error');
      return;
    }

    let no = document.getElementById('risikoNo').value.trim();
    const aktivitas = document.getElementById('risikoAktivitas').value.trim();
    const bahaya = document.getElementById('risikoBahaya').value.trim();
    const dampak = document.getElementById('risikoDampak').value.trim();
    const pengendalianAda = document.getElementById('risikoPengendalianAda').value.trim();
    const likelihood = Number(document.getElementById('risikoLikelihood').value);
    const severity = Number(document.getElementById('risikoSeverity').value);
    const rekomendasi = document.getElementById('risikoPengendalianTambahan').value.trim();
    const pic = document.getElementById('risikoPic').value.trim();
    const target = document.getElementById('risikoTarget').value;

    if (!aktivitas || !bahaya || !dampak || !rekomendasi || !pic || !target) {
      showToast('Harap lengkapi semua bidang wajib bertanda *!', 'warning');
      return;
    }

    const { score, level } = calculateRiskScore(likelihood, severity);
    const activeProj = getActiveProject();

    if (id) {
      const idx = state.risks.findIndex(r => r.id === id);
      if (idx !== -1) {
        state.risks[idx] = {
          ...state.risks[idx],
          aktivitas,
          bahaya,
          dampak,
          pengendalianAda,
          likelihood,
          severity,
          score,
          level,
          rekomendasi,
          pic,
          target
        };
        logActivity('HIRADC 5×5', 'Edit Risiko', `${no} (${level})`);
        showToast(`Penilaian risiko ${no} berhasil diperbarui!`, 'success');
      }
    } else {
      if (!no || state.risks.some(r => r.no === no)) {
        no = generateNextId('RA', state.risks);
      }
      const newRec = {
        id: 'ra_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        projectId: activeProj.id,
        projectName: activeProj.projectName,
        projectLocation: `${activeProj.city}, ${activeProj.province}`,
        no,
        aktivitas,
        bahaya,
        dampak,
        pengendalianAda,
        likelihood,
        severity,
        score,
        level,
        rekomendasi,
        pic,
        target
      };
      state.risks.unshift(newRec);
      logActivity('HIRADC 5×5', 'Tambah Risiko', `${no} - ${aktivitas} (Skor ${score})`);
      showToast(`Penilaian risiko ${no} berhasil disimpan pada proyek "${activeProj.projectName}"!`, 'success');
    }

    saveToStorage(STORAGE_KEYS.RISKS, state.risks);
    closeModal('modalRisiko');
    renderAllViews();
  }

  function showDetailRisiko(id) {
    const item = state.risks.find(r => r.id === id);
    if (!item) return;

    const content = document.getElementById('detailRisikoContent');
    if (!content) return;

    const riskClass = getRiskBadgeClass(item.level);

    content.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item">
          <label>Proyek Terkait</label>
          <strong>${escapeHtml(item.projectName || getActiveProject().projectName)}</strong>
        </div>
        <div class="detail-item">
          <label>Lokasi Proyek</label>
          <strong>${escapeHtml(item.projectLocation || getActiveProject().city)}</strong>
        </div>
        <div class="detail-item">
          <label>Nomor ID HIRADC</label>
          <strong class="font-mono">${escapeHtml(item.no)}</strong>
        </div>
        <div class="detail-item">
          <label>Tingkat Risiko</label>
          <span class="risk-badge ${riskClass}">Skor ${item.score}: ${item.level}</span>
        </div>
        <div class="detail-item">
          <label>Penanggung Jawab (PIC)</label>
          <strong>${escapeHtml(item.pic)}</strong>
        </div>
        <div class="detail-item">
          <label>Batas Target Penyelesaian</label>
          <strong>${formatDateIndo(item.target)}</strong>
        </div>
      </div>

      <div class="detail-block">
        <label>Aktivitas Pekerjaan Konstruksi</label>
        <div class="detail-box"><strong>${escapeHtml(item.aktivitas)}</strong></div>
      </div>

      <div class="detail-block">
        <label>Identifikasi Potensi Bahaya (Hazard)</label>
        <div class="detail-box">${escapeHtml(item.bahaya)}</div>
      </div>

      <div class="detail-block">
        <label>Konsekuensi / Dampak Kerugian (Impact)</label>
        <div class="detail-box">${escapeHtml(item.dampak)}</div>
      </div>

      <div class="detail-grid mt-3">
        <div class="detail-item">
          <label>Pengendalian Saat Ini (Existing Controls)</label>
          <div>${escapeHtml(item.pengendalianAda || 'Belum ada pengendalian khusus')}</div>
        </div>
        <div class="detail-item">
          <label>Perhitungan Matriks (L × S)</label>
          <div class="font-mono">Likelihood: ${item.likelihood} | Severity: ${item.severity} = <strong>Skor ${item.score}</strong></div>
        </div>
      </div>

      <div class="detail-block mt-3">
        <label>Rekomendasi Pengendalian Tambahan (Hirarki Pengendalian)</label>
        <div class="detail-box" style="border-left: 4px solid var(--primary-blue);">
          ${escapeHtml(item.rekomendasi)}
        </div>
      </div>
    `;

    openModal('modalDetailRisiko');
  }

  function confirmDeleteRisiko(id) {
    if (!hasPermission('delete_risk')) {
      showToast('Akses ditolak: Anda tidak memiliki izin menghapus penilaian risiko!', 'error');
      return;
    }
    const item = state.risks.find(r => r.id === id);
    if (!item) return;

    openConfirmDialog(
      'Hapus Penilaian Risiko',
      `Apakah Anda yakin ingin menghapus penilaian risiko <strong>${item.no}</strong> ("${item.aktivitas}")?`,
      () => {
        state.risks = state.risks.filter(r => r.id !== id);
        saveToStorage(STORAGE_KEYS.RISKS, state.risks);
        logActivity('HIRADC 5×5', 'Hapus Risiko', `${item.no} - ${item.aktivitas}`);
        showToast(`Penilaian risiko ${item.no} telah dihapus!`, 'success');
        renderAllViews();
      }
    );
  }

  // ==========================================================================
  // 4. MODUL TEMUAN K3 (FINDINGS + OVERDUE + AUDIT TRAIL + VERIFIKASI HSE)
  // ==========================================================================
  function renderTableTemuan() {
    const tbody = document.getElementById('tableTemuanTbody');
    const infoEl = document.getElementById('temuanCountInfo');
    if (!tbody) return;

    const curFindings = getProjectFindings();
    const canEdit = hasPermission('edit_finding');
    const canDelete = hasPermission('delete_finding');
    const canFollowUp = hasPermission('followup_finding');
    const canVerify = hasPermission('verify_finding');

    const searchTerm = (document.getElementById('filterTemuanSearch')?.value || '').toLowerCase();
    const filterCat = document.getElementById('filterTemuanCategory')?.value || '';
    const filterRisk = document.getElementById('filterTemuanRisk')?.value || '';
    const filterStat = document.getElementById('filterTemuanStatus')?.value || '';

    let filtered = curFindings.filter(item => {
      const matchSearch = item.no.toLowerCase().includes(searchTerm) ||
        item.area.toLowerCase().includes(searchTerm) ||
        item.deskripsi.toLowerCase().includes(searchTerm) ||
        (item.pic || '').toLowerCase().includes(searchTerm);
      const matchCat = !filterCat || item.kategori === filterCat;
      const matchRisk = !filterRisk || item.risiko === filterRisk;
      let matchStat = true;
      if (filterStat === 'OVERDUE') {
        matchStat = getFindingOverdueInfo(item).isOverdue;
      } else if (filterStat) {
        matchStat = item.status === filterStat;
      }
      return matchSearch && matchCat && matchRisk && matchStat;
    });

    if (infoEl) {
      const overdueTotal = curFindings.filter(f => getFindingOverdueInfo(f).isOverdue).length;
      infoEl.textContent = `Menampilkan ${filtered.length} dari ${curFindings.length} temuan K3 (${overdueTotal} Overdue)`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10" class="empty-table-row">
            <div class="empty-state-box">
              <i class="fa-solid fa-magnifying-glass-chart"></i>
              <p>Tidak ada data temuan K3 yang sesuai kriteria filter pada proyek ini.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => {
      const riskClass = getRiskBadgeClass(item.risiko);
      const statusClass = getStatusBadgeClass(item.status);
      const ov = getFindingOverdueInfo(item);
      const role = getCurrentRole();

      const statusBtn = canVerify
        ? `<button class="status-badge ${statusClass}" style="cursor: pointer; border: 1px dashed currentColor;" onclick="app.toggleFindingStatus('${item.id}')" title="Klik untuk mengubah status cepat (HSE)">
             ${escapeHtml(item.status)}
           </button>`
        : `<span class="status-badge ${statusClass}">${escapeHtml(item.status)}</span>`;

      const showFollowUpBtn = canFollowUp && item.status !== 'Closed' && !(role === 'pelaksana' && item.status === 'Menunggu Verifikasi');
      const showVerifyBtn = canVerify && (item.status === 'Menunggu Verifikasi' || item.status === 'In Progress');

      return `
        <tr>
          <td>
            <strong class="font-mono">${escapeHtml(item.no)}</strong>
            ${item.refInspeksi ? `<br><span class="text-xs text-muted"><i class="fa-solid fa-link"></i> ${escapeHtml(item.refInspeksi)}</span>` : ''}
          </td>
          <td>${formatDateIndo(item.tanggal)}</td>
          <td>
            <strong>${escapeHtml(item.area)}</strong><br>
            <span class="text-xs text-muted"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(item.projectLocation || getActiveProject().city)}</span>
          </td>
          <td><span class="badge badge-neutral">${escapeHtml(item.kategori)}</span></td>
          <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.deskripsi)}">
            ${escapeHtml(item.deskripsi)}
          </td>
          <td><span class="risk-badge ${riskClass}">${escapeHtml(item.risiko)}</span></td>
          <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.tindakan)}">
            ${escapeHtml(item.tindakan)}
          </td>
          <td>
            <div style="font-size: 11.5px;">
              <strong>${escapeHtml(item.pic)}</strong><br>
              <span class="${ov.isOverdue ? 'text-danger font-semibold' : 'text-muted'}"><i class="fa-regular fa-calendar"></i> ${formatDateIndo(item.target)}</span>
              ${ov.isOverdue ? `<br><span class="badge-overdue">OVERDUE +${ov.daysLate}h</span>` : ''}
            </div>
          </td>
          <td>${statusBtn}</td>
          <td class="text-center">
            <div class="table-actions">
              <button class="btn-table-action" onclick="app.showDetailTemuan('${item.id}')" title="Lihat Detail & Riwayat">
                <i class="fa-solid fa-eye"></i>
              </button>
              ${showFollowUpBtn ? `
                <button class="btn-table-action action-followup" onclick="app.openModalTindakLanjut('${item.id}')" title="Tindak Lanjut & Bukti Perbaikan">
                  <i class="fa-solid fa-wrench"></i>
                </button>` : ''}
              ${showVerifyBtn ? `
                <button class="btn-table-action action-verify" onclick="app.openModalTindakLanjut('${item.id}')" title="Verifikasi Penyelesaian HSE">
                  <i class="fa-solid fa-check-double"></i>
                </button>` : ''}
              ${canEdit ? `
                <button class="btn-table-action" onclick="app.openEditTemuan('${item.id}')" title="Edit Temuan (HSE)">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>` : ''}
              ${canDelete ? `
                <button class="btn-table-action delete" onclick="app.confirmDeleteTemuan('${item.id}')" title="Hapus Temuan (HSE)">
                  <i class="fa-solid fa-trash-can"></i>
                </button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function populateInspectionReferenceDropdown(selectedRef = '') {
    const sel = document.getElementById('temuanRefInspeksi');
    if (!sel) return;

    const curInspections = getProjectInspections();
    let options = '<option value="">-- Tidak Terhubung / Mandiri --</option>';
    curInspections.forEach(ins => {
      const isSel = ins.no === selectedRef ? 'selected' : '';
      options += `<option value="${escapeHtml(ins.no)}" ${isSel}>${escapeHtml(ins.no)} - ${escapeHtml(ins.area)}</option>`;
    });
    sel.innerHTML = options;
  }

  function openModalTemuan(editId = null) {
    if (editId && !hasPermission('edit_finding')) {
      showToast('Akses ditolak: hanya HSE Inspector yang dapat mengedit form temuan!', 'warning');
      return;
    }
    if (!editId && !hasPermission('create_finding')) {
      showToast('Akses ditolak: Anda tidak memiliki izin mencatat temuan baru!', 'warning');
      return;
    }

    const modal = document.getElementById('modalTemuan');
    const form = document.getElementById('formTemuan');
    const title = document.getElementById('modalTemuanTitle');
    if (!modal || !form) return;

    form.reset();

    const activeProj = getActiveProject();
    const role = getCurrentRole();
    let record = null;
    if (editId) {
      record = state.findings.find(f => f.id === editId);
    }

    populateInspectionReferenceDropdown(record ? record.refInspeksi : '');

    const statusSelect = document.getElementById('temuanStatus');

    if (record) {
      title.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Temuan K3 Lapangan';
      document.getElementById('temuanId').value = record.id;
      document.getElementById('temuanNo').value = record.no;
      document.getElementById('temuanTanggal').value = record.tanggal;
      document.getElementById('temuanArea').value = record.area;
      document.getElementById('temuanKategori').value = record.kategori;
      document.getElementById('temuanJenis').value = record.jenis || 'Kondisi Tidak Aman (Unsafe Condition)';
      document.getElementById('temuanRisiko').value = record.risiko;
      document.getElementById('temuanDeskripsi').value = record.deskripsi;
      document.getElementById('temuanTindakan').value = record.tindakan;
      document.getElementById('temuanPic').value = record.pic;
      document.getElementById('temuanTarget').value = record.target;
      document.getElementById('temuanStatus').value = record.status;
      document.getElementById('temuanRefInspeksi').value = record.refInspeksi || '';
      document.getElementById('temuanCatatanSelesai').value = record.catatanSelesai || '';
      if (statusSelect) statusSelect.disabled = !hasPermission('verify_finding');
    } else {
      const labelTitle = role === 'pelaksana' ? 'Lapor Kondisi Tidak Aman' : 'Catat Temuan K3';
      title.innerHTML = `<i class="fa-solid fa-magnifying-glass-chart"></i> ${labelTitle} — [${escapeHtml(activeProj.projectName)}]`;
      document.getElementById('temuanId').value = '';
      document.getElementById('temuanNo').value = generateNextId('FND', state.findings);
      document.getElementById('temuanTanggal').value = getTodayIsoDate();
      document.getElementById('temuanArea').value = '';
      document.getElementById('temuanKategori').value = '';
      document.getElementById('temuanJenis').value = 'Kondisi Tidak Aman (Unsafe Condition)';
      document.getElementById('temuanRisiko').value = 'Tinggi';
      document.getElementById('temuanDeskripsi').value = '';
      document.getElementById('temuanTindakan').value = '';
      document.getElementById('temuanPic').value = role === 'pelaksana' ? (getCurrentUser()?.name || 'Mandor & Pelaksana Lapangan') : 'Mandor & Pelaksana Lapangan';
      document.getElementById('temuanTarget').value = getTodayIsoDate();
      document.getElementById('temuanStatus').value = 'Open';
      document.getElementById('temuanCatatanSelesai').value = '';
      // Pelaksana reports initial unsafe condition as Open only
      if (statusSelect) statusSelect.disabled = (role === 'pelaksana');
    }

    modal.classList.add('active');
  }

  function saveTemuan(e) {
    e.preventDefault();
    const id = document.getElementById('temuanId').value;
    if (id && !hasPermission('edit_finding')) {
      showToast('Akses ditolak: Anda tidak diizinkan mengedit temuan ini!', 'error');
      return;
    }
    if (!id && !hasPermission('create_finding')) {
      showToast('Akses ditolak: Anda tidak diizinkan mencatat temuan baru!', 'error');
      return;
    }

    let no = document.getElementById('temuanNo').value.trim();
    const tanggal = document.getElementById('temuanTanggal').value;
    const area = document.getElementById('temuanArea').value.trim();
    const kategori = document.getElementById('temuanKategori').value;
    const jenis = document.getElementById('temuanJenis').value;
    const risiko = document.getElementById('temuanRisiko').value;
    const deskripsi = document.getElementById('temuanDeskripsi').value.trim();
    const tindakan = document.getElementById('temuanTindakan').value.trim();
    const pic = document.getElementById('temuanPic').value.trim();
    const target = document.getElementById('temuanTarget').value;
    const statusRaw = document.getElementById('temuanStatus').value;
    const status = (getCurrentRole() === 'pelaksana' && !id) ? 'Open' : statusRaw;
    const refInspeksi = document.getElementById('temuanRefInspeksi').value;
    const catatanSelesai = document.getElementById('temuanCatatanSelesai').value.trim();

    if (!tanggal || !area || !kategori || !deskripsi || !tindakan || !pic || !target) {
      showToast('Harap lengkapi semua bidang wajib bertanda *!', 'warning');
      return;
    }

    const activeProj = getActiveProject();
    const curUser = getCurrentUser();

    if (id) {
      const idx = state.findings.findIndex(f => f.id === id);
      if (idx !== -1) {
        const prev = state.findings[idx];
        const historyList = Array.isArray(prev.history) ? [...prev.history] : [];
        if (prev.status !== status || prev.pic !== pic) {
          historyList.unshift(createHistoryEntry(
            'Pembaruan Temuan / PIC',
            prev.status,
            status,
            pic,
            catatanSelesai || 'Data temuan diperbarui oleh HSE'
          ));
        }
        state.findings[idx] = {
          ...prev,
          tanggal,
          area,
          kategori,
          jenis,
          risiko,
          deskripsi,
          tindakan,
          pic,
          target,
          status,
          refInspeksi,
          catatanSelesai,
          verifiedBy: status === 'Closed' ? (prev.verifiedBy || (curUser ? curUser.name : 'HSE Inspector')) : prev.verifiedBy,
          verifiedAt: status === 'Closed' ? (prev.verifiedAt || new Date().toISOString()) : prev.verifiedAt,
          history: historyList
        };
        logActivity('Temuan K3', 'Edit Temuan', `${no} (${prev.status} -> ${status})`);
        showToast(`Temuan K3 ${no} berhasil diperbarui!`, 'success');
      }
    } else {
      if (!no || state.findings.some(f => f.no === no)) {
        no = generateNextId('FND', state.findings);
      }
      const newRec = {
        id: 'fnd_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        projectId: activeProj.id,
        projectName: activeProj.projectName,
        projectLocation: `${activeProj.city}, ${activeProj.province}`,
        no,
        tanggal,
        area,
        kategori,
        jenis,
        risiko,
        deskripsi,
        tindakan,
        pic,
        target,
        status,
        refInspeksi,
        catatanSelesai,
        reportedBy: curUser ? curUser.name : 'Petugas Proyek',
        reportedByRole: curUser ? curUser.role : 'hse',
        history: [
          createHistoryEntry(
            'Temuan Dicatat',
            '-',
            status,
            pic,
            refInspeksi ? `Terkait inspeksi ${refInspeksi}` : 'Laporan temuan baru'
          )
        ]
      };
      state.findings.unshift(newRec);
      logActivity('Temuan K3', 'Catat Temuan Baru', `${no} - ${area} (${risiko})`);
      showToast(`Temuan K3 baru ${no} dicatat pada proyek "${activeProj.projectName}"!`, 'success');
    }

    saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
    closeModal('modalTemuan');
    renderAllViews();
  }

  function openModalTindakLanjut(findingId) {
    if (!hasPermission('followup_finding') && !hasPermission('verify_finding')) {
      showToast('Akses ditolak: Anda tidak memiliki izin menindaklanjuti atau memverifikasi temuan!', 'warning');
      return;
    }

    const item = state.findings.find(f => f.id === findingId);
    if (!item) return;

    const modal = document.getElementById('modalTindakLanjut');
    const summary = document.getElementById('tlTemuanSummary');
    const statusSel = document.getElementById('tlStatusSelect');
    const verifyGrp = document.getElementById('tlVerifyGroup');
    const verifyNote = document.getElementById('tlVerifyNote');
    const fotoPreviewBox = document.getElementById('tlFotoPreviewBox');
    const fotoPreviewImg = document.getElementById('tlFotoPreviewImg');
    const fotoBase64Input = document.getElementById('tlFotoBase64');
    const fotoInput = document.getElementById('tlFotoInput');

    if (!modal || !statusSel) return;

    const isHSE = hasPermission('verify_finding');
    const ov = getFindingOverdueInfo(item);

    document.getElementById('tlTemuanId').value = item.id;
    document.getElementById('tlCatatan').value = item.catatanSelesai || '';
    if (fotoInput) fotoInput.value = '';
    if (fotoBase64Input) fotoBase64Input.value = item.evidencePhoto || '';
    if (fotoPreviewBox && fotoPreviewImg) {
      if (item.evidencePhoto) {
        fotoPreviewImg.src = item.evidencePhoto;
        fotoPreviewBox.style.display = 'block';
      } else {
        fotoPreviewImg.src = '';
        fotoPreviewBox.style.display = 'none';
      }
    }

    if (summary) {
      summary.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <strong class="font-mono">${escapeHtml(item.no)} — ${escapeHtml(item.area)}</strong>
          <span class="status-badge ${getStatusBadgeClass(item.status)}">${escapeHtml(item.status)}</span>
        </div>
        <div class="text-sm">${escapeHtml(item.deskripsi)}</div>
        <div class="text-xs text-muted mt-3">
          <strong>PIC:</strong> ${escapeHtml(item.pic)} • <strong>Target:</strong> ${formatDateIndo(item.target)}
          ${ov.isOverdue ? ` <span class="badge-overdue">OVERDUE +${ov.daysLate}h</span>` : ''}
        </div>
      `;
    }

    if (isHSE) {
      document.getElementById('modalTindakLanjutTitle').innerHTML = '<i class="fa-solid fa-check-double text-success"></i> Verifikasi & Tindak Lanjut HSE';
      statusSel.innerHTML = `
        <option value="In Progress">In Progress (Kembalikan ke Pelaksana)</option>
        <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
        <option value="Closed">Closed (Verifikasi Selesai & Tutup Temuan)</option>
      `;
      statusSel.value = item.status === 'Menunggu Verifikasi' ? 'Closed' : (item.status === 'Open' ? 'In Progress' : item.status);
      if (verifyGrp) verifyGrp.style.display = 'block';
      if (verifyNote) verifyNote.value = item.verificationNote || '';
    } else {
      document.getElementById('modalTindakLanjutTitle').innerHTML = '<i class="fa-solid fa-wrench text-primary"></i> Pembaruan Tindak Lanjut Pelaksana';
      statusSel.innerHTML = `
        <option value="In Progress">In Progress (Sedang Dikerjakan di Lapangan)</option>
        <option value="Menunggu Verifikasi">Ajukan Verifikasi HSE (Perbaikan Selesai)</option>
      `;
      statusSel.value = item.status === 'Open' ? 'In Progress' : 'Menunggu Verifikasi';
      if (verifyGrp) verifyGrp.style.display = 'none';
    }

    modal.classList.add('active');
  }

  function saveTindakLanjut(e) {
    e.preventDefault();
    const id = document.getElementById('tlTemuanId').value;
    const newStatus = document.getElementById('tlStatusSelect').value;
    const catatan = document.getElementById('tlCatatan').value.trim();
    const evidencePhoto = document.getElementById('tlFotoBase64').value || '';
    const verifyNote = document.getElementById('tlVerifyNote')?.value.trim() || '';

    if (!catatan) {
      showToast('Harap isi catatan tindakan korektif / penyelesaian!', 'warning');
      return;
    }

    const idx = state.findings.findIndex(f => f.id === id);
    if (idx === -1) return;

    const prev = state.findings[idx];
    const isHSE = hasPermission('verify_finding');

    // Guard against Pelaksana trying to close directly
    if (!isHSE && newStatus === 'Closed') {
      showToast('Pelaksana tidak diperbolehkan menutup (Closed) temuan tanpa verifikasi HSE!', 'error');
      return;
    }

    const curUser = getCurrentUser();
    const historyList = Array.isArray(prev.history) ? [...prev.history] : [];
    const actionLabel = newStatus === 'Closed'
      ? 'Verifikasi Selesai (HSE)'
      : (newStatus === 'Menunggu Verifikasi' ? 'Ajukan Verifikasi HSE' : 'Update Progres Tindak Lanjut');

    historyList.unshift(createHistoryEntry(
      actionLabel,
      prev.status,
      newStatus,
      prev.pic,
      verifyNote ? `${catatan} | Verifikasi HSE: ${verifyNote}` : catatan
    ));

    state.findings[idx] = {
      ...prev,
      status: newStatus,
      catatanSelesai: catatan,
      evidencePhoto,
      verificationNote: isHSE ? verifyNote : prev.verificationNote,
      verifiedBy: newStatus === 'Closed' ? (curUser ? curUser.name : 'HSE Inspector') : prev.verifiedBy,
      verifiedAt: newStatus === 'Closed' ? new Date().toISOString() : prev.verifiedAt,
      history: historyList
    };

    saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
    logActivity('Temuan K3', actionLabel, `${prev.no}: ${prev.status} -> ${newStatus}`);
    closeModal('modalTindakLanjut');
    renderAllViews();
    showToast(`Temuan ${prev.no} diperbarui menjadi "${newStatus}"!`, 'success');
  }

  function handleEvidencePhotoUpload(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Harap pilih berkas gambar (JPG/PNG/WebP)!', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement('canvas');
        const maxDim = 640;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.65);

        const hidden = document.getElementById('tlFotoBase64');
        const box = document.getElementById('tlFotoPreviewBox');
        const preview = document.getElementById('tlFotoPreviewImg');
        if (hidden) hidden.value = compressed;
        if (preview) preview.src = compressed;
        if (box) box.style.display = 'block';
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function toggleFindingStatus(id) {
    if (!hasPermission('verify_finding')) {
      showToast('Hanya HSE Inspector yang dapat memverifikasi / menutup status secara langsung. Gunakan tombol Tindak Lanjut.', 'warning');
      return;
    }
    const item = state.findings.find(f => f.id === id);
    if (!item) return;

    const oldStatus = item.status;
    const curUser = getCurrentUser();
    if (item.status === 'Open') {
      item.status = 'In Progress';
    } else if (item.status === 'In Progress' || item.status === 'Menunggu Verifikasi') {
      item.status = 'Closed';
      if (!item.catatanSelesai) {
        item.catatanSelesai = `Telah diselesaikan dan diverifikasi oleh HSE pada ${getTodayIsoDate()}`;
      }
      item.verifiedBy = curUser ? curUser.name : 'HSE Inspector';
      item.verifiedAt = new Date().toISOString();
    } else {
      item.status = 'Open';
    }

    if (!Array.isArray(item.history)) item.history = [];
    item.history.unshift(createHistoryEntry('Perubahan Status Cepat (HSE)', oldStatus, item.status, item.pic, 'Status diubah via tombol cepat tabel'));

    saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
    logActivity('Temuan K3', 'Ubah Status', `${item.no}: ${oldStatus} -> ${item.status}`);
    showToast(`Status temuan ${item.no} diubah menjadi "${item.status}"`, 'info');
    renderAllViews();
  }

  function showDetailTemuan(id) {
    const item = state.findings.find(f => f.id === id);
    if (!item) return;

    const content = document.getElementById('detailTemuanContent');
    if (!content) return;

    const riskClass = getRiskBadgeClass(item.risiko);
    const statusClass = getStatusBadgeClass(item.status);
    const ov = getFindingOverdueInfo(item);
    const historyList = Array.isArray(item.history) ? item.history : [];

    content.innerHTML = `
      ${ov.isOverdue ? `
        <div class="academic-alert" style="border-left-color: var(--accent-k3-red); background-color: var(--accent-k3-red-subtle); border-color: var(--accent-k3-red-border);">
          <div class="alert-icon" style="background-color: #fee2e2; color: var(--accent-k3-red);"><i class="fa-solid fa-clock"></i></div>
          <div class="alert-text">
            <strong style="color:#991b1b;">PERINGATAN KETERLAMBATAN (OVERDUE +${ov.daysLate} HARI)</strong>
            <p style="color:#b91c1c;">Temuan ini telah melewati target penyelesaian (${formatDateIndo(item.target)}) dan belum berstatus Closed.</p>
          </div>
        </div>
      ` : ''}

      <div class="detail-grid">
        <div class="detail-item">
          <label>Proyek Terkait</label>
          <strong>${escapeHtml(item.projectName || getActiveProject().projectName)}</strong>
        </div>
        <div class="detail-item">
          <label>Lokasi Proyek</label>
          <strong>${escapeHtml(item.projectLocation || getActiveProject().city)}</strong>
        </div>
        <div class="detail-item">
          <label>Nomor Temuan</label>
          <strong class="font-mono">${escapeHtml(item.no)}</strong>
        </div>
        <div class="detail-item">
          <label>Tanggal Ditemukan</label>
          <strong>${formatDateIndo(item.tanggal)}</strong>
        </div>
        <div class="detail-item">
          <label>Area / Lokasi Kerja</label>
          <strong>${escapeHtml(item.area)}</strong>
        </div>
        <div class="detail-item">
          <label>Kategori Bahaya</label>
          <span class="badge badge-neutral">${escapeHtml(item.kategori)}</span>
        </div>
        <div class="detail-item">
          <label>Jenis Temuan</label>
          <strong>${escapeHtml(item.jenis || 'Kondisi Tidak Aman')}</strong>
        </div>
        <div class="detail-item">
          <label>Tingkat Risiko</label>
          <span class="risk-badge ${riskClass}">${escapeHtml(item.risiko)}</span>
        </div>
        <div class="detail-item">
          <label>Status Saat Ini</label>
          <span class="status-badge ${statusClass}">${escapeHtml(item.status)}</span>
        </div>
        <div class="detail-item">
          <label>Terkait Dokumen Inspeksi</label>
          <strong>${escapeHtml(item.refInspeksi || 'Pencatatan Temuan Mandiri')}</strong>
        </div>
      </div>

      <div class="detail-block">
        <label>Uraian Deskripsi Temuan Lapangan</label>
        <div class="detail-box">${escapeHtml(item.deskripsi)}</div>
      </div>

      <div class="detail-block">
        <label>Rekomendasi Tindakan Korektif (Corrective Action)</label>
        <div class="detail-box" style="border-left: 4px solid var(--info-blue);">
          ${escapeHtml(item.tindakan)}
        </div>
      </div>

      <div class="detail-grid mt-3">
        <div class="detail-item">
          <label>Penanggung Jawab Perbaikan (PIC)</label>
          <strong>${escapeHtml(item.pic)}</strong>
        </div>
        <div class="detail-item">
          <label>Target Tanggal Selesai</label>
          <strong class="${ov.isOverdue ? 'text-danger' : ''}">${formatDateIndo(item.target)}</strong>
        </div>
      </div>

      ${item.catatanSelesai ? `
        <div class="detail-block mt-3">
          <label>Catatan Tindak Lanjut & Penyelesaian</label>
          <div class="detail-box" style="border-left: 4px solid var(--safety-green); background-color: var(--safety-green-subtle);">
            ${escapeHtml(item.catatanSelesai)}
            ${item.verifiedBy ? `<div class="text-xs text-muted mt-3"><strong>Diverifikasi oleh HSE:</strong> ${escapeHtml(item.verifiedBy)} (${escapeHtml((item.verifiedAt || '').slice(0, 10))})</div>` : ''}
            ${item.verificationNote ? `<div class="text-xs mt-3"><strong>Catatan Verifikasi:</strong> ${escapeHtml(item.verificationNote)}</div>` : ''}
          </div>
        </div>
      ` : ''}

      ${item.evidencePhoto ? `
        <div class="detail-block mt-3">
          <label>Dokumentasi Foto Bukti Penyelesaian</label>
          <div class="evidence-preview-box">
            <img src="${item.evidencePhoto}" alt="Foto Bukti Tindak Lanjut">
          </div>
        </div>
      ` : ''}

      <div class="detail-block mt-3">
        <label>Riwayat Perubahan Status & Penanggung Jawab (${historyList.length} Catatan)</label>
        ${historyList.length > 0 ? `
          <div class="audit-timeline">
            ${historyList.map(h => `
              <div class="audit-event">
                <div class="audit-event-head">
                  <strong>${escapeHtml(h.action)}</strong>
                  <span class="badge badge-neutral">${escapeHtml(h.fromStatus)} → ${escapeHtml(h.toStatus)}</span>
                </div>
                <div class="audit-event-meta">
                  Oleh: <strong>${escapeHtml(h.actorName)}</strong> (${escapeHtml(h.actorRole)}) • PIC: ${escapeHtml(h.pic)} • ${escapeHtml((h.timestamp || '').slice(0, 16).replace('T', ' '))}
                </div>
                ${h.note ? `<div style="margin-top:4px;">${escapeHtml(h.note)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        ` : '<div class="detail-box text-muted">Belum ada riwayat perubahan tercatat.</div>'}
      </div>
    `;

    openModal('modalDetailTemuan');
  }

  function confirmDeleteTemuan(id) {
    if (!hasPermission('delete_finding')) {
      showToast('Akses ditolak: hanya HSE Inspector yang berwenang menghapus temuan!', 'error');
      return;
    }
    const item = state.findings.find(f => f.id === id);
    if (!item) return;

    openConfirmDialog(
      'Hapus Temuan K3',
      `Apakah Anda yakin ingin menghapus data temuan <strong>${item.no}</strong> di area "${item.area}"?`,
      () => {
        state.findings = state.findings.filter(f => f.id !== id);
        saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
        logActivity('Temuan K3', 'Hapus Temuan', `${item.no} - ${item.area}`);
        showToast(`Temuan ${item.no} telah dihapus!`, 'success');
        renderAllViews();
      }
    );
  }

  // ==========================================================================
  // 5. MODUL LAPORAN & REKAPITULASI (ISOLATED TO ACTIVE PROJECT)
  // ==========================================================================
  function renderReportView() {
    const curFindings = getProjectFindings();
    const curInspections = getProjectInspections();

    const startDate = document.getElementById('reportStartDate')?.value || '';
    const endDate = document.getElementById('reportEndDate')?.value || '';
    const filterStatus = document.getElementById('reportFilterStatus')?.value || '';

    const filteredFindings = curFindings.filter(item => {
      let matchDate = true;
      if (startDate && item.tanggal < startDate) matchDate = false;
      if (endDate && item.tanggal > endDate) matchDate = false;
      let matchStatus = true;
      if (filterStatus && item.status !== filterStatus) matchStatus = false;
      return matchDate && matchStatus;
    });

    const filteredInspections = curInspections.filter(item => {
      let matchDate = true;
      if (startDate && item.tanggal < startDate) matchDate = false;
      if (endDate && item.tanggal > endDate) matchDate = false;
      return matchDate;
    });

    const totalIns = filteredInspections.length;
    const totalFind = filteredFindings.length;
    const closedFind = filteredFindings.filter(f => f.status === 'Closed').length;
    const resRate = totalFind > 0 ? Math.round((closedFind / totalFind) * 100) : 100;
    const highExtCount = filteredFindings.filter(f => f.risiko === 'Tinggi' || f.risiko === 'Ekstrem').length;

    const repIns = document.getElementById('repTotalInspeksi');
    const repFind = document.getElementById('repTotalTemuan');
    const repRate = document.getElementById('repResolutionRate');
    const repClosed = document.getElementById('repClosedCount');
    const repHighExt = document.getElementById('repHighExtremeCount');

    if (repIns) repIns.textContent = totalIns;
    if (repFind) repFind.textContent = totalFind;
    if (repRate) repRate.textContent = `${resRate}%`;
    if (repClosed) repClosed.textContent = `${closedFind} temuan terselesaikan`;
    if (repHighExt) repHighExt.textContent = highExtCount;

    renderReportCategoryBars(filteredFindings);
    renderReportRiskBars(filteredFindings);
    renderReportOpenFindings(filteredFindings);
    renderPmApprovalSection();
  }

  function renderPmApprovalSection() {
    const activeProj = getActiveProject();
    const noteObj = state.pmNotes[activeProj.id] || {
      status: 'Menunggu Review',
      note: 'Belum ada catatan evaluasi dari Project Manager.',
      updatedBy: '',
      updatedAt: ''
    };

    const badge = document.getElementById('pmApprovalBadge');
    const statusText = document.getElementById('pmApprovalStatusText');
    const noteDisplay = document.getElementById('pmApprovalNoteDisplay');
    const metaDisplay = document.getElementById('pmApprovalMetaDisplay');
    const sel = document.getElementById('pmApprovalStatusSelect');
    const inp = document.getElementById('pmApprovalNoteInput');

    if (badge) {
      badge.className = noteObj.status === 'Disetujui'
        ? 'badge badge-success'
        : (noteObj.status === 'Perlu Revisi' ? 'badge badge-danger' : 'badge badge-warning');
      badge.textContent = noteObj.status;
    }
    if (statusText) statusText.textContent = noteObj.status;
    if (noteDisplay) noteDisplay.textContent = noteObj.note || 'Belum ada catatan evaluasi.';
    if (metaDisplay) {
      metaDisplay.textContent = noteObj.updatedBy
        ? `Diperbarui oleh ${noteObj.updatedBy} pada ${noteObj.updatedAt.slice(0, 16).replace('T', ' ')}`
        : '';
    }
    if (sel) sel.value = noteObj.status || 'Menunggu Review';
    if (inp) inp.value = noteObj.updatedBy ? (noteObj.note || '') : '';
  }

  function handleSavePmApproval(e) {
    e.preventDefault();
    if (!hasPermission('pm_approve_report')) {
      showToast('Hanya Project Manager yang berwenang memberikan persetujuan laporan!', 'error');
      return;
    }
    const activeProj = getActiveProject();
    const curUser = getCurrentUser();
    const status = document.getElementById('pmApprovalStatusSelect')?.value || 'Menunggu Review';
    const note = document.getElementById('pmApprovalNoteInput')?.value.trim() || '';

    state.pmNotes[activeProj.id] = {
      status,
      note: note || `Laporan ditetapkan "${status}" oleh Project Manager.`,
      updatedBy: curUser ? curUser.name : activeProj.projectManager,
      updatedAt: new Date().toISOString()
    };

    saveToStorage(STORAGE_KEYS.PM_NOTES, state.pmNotes);
    logActivity('Laporan K3', 'Persetujuan PM', `${activeProj.projectName}: ${status}`);
    renderReportView();
    renderDashboard();
    showToast(`Persetujuan Project Manager (${status}) berhasil disimpan!`, 'success');
  }

  function renderReportCategoryBars(findings) {
    const container = document.getElementById('repCategoryBreakdown');
    if (!container) return;

    const categories = [
      { name: 'Penggunaan APD', color: '#3b82f6' },
      { name: 'Housekeeping', color: '#10b981' },
      { name: 'Perancah dan akses kerja', color: '#f59e0b' },
      { name: 'Instalasi listrik', color: '#ef4444' },
      { name: 'Alat dan mesin', color: '#8b5cf6' },
      { name: 'Pengendalian area kerja', color: '#06b6d4' },
      { name: 'Rambu dan pengamanan lokasi', color: '#64748b' }
    ];

    const total = findings.length;

    container.innerHTML = categories.map(cat => {
      const count = findings.filter(f => f.kategori === cat.name).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;

      return `
        <div class="breakdown-row">
          <div class="breakdown-labels">
            <span>${escapeHtml(cat.name)}</span>
            <strong>${count} (${pct}%)</strong>
          </div>
          <div class="breakdown-bar-wrap">
            <div class="breakdown-bar-fill" style="width: ${pct}%; background-color: ${cat.color};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderReportRiskBars(findings) {
    const container = document.getElementById('repRiskBreakdown');
    if (!container) return;

    const risks = [
      { name: 'Rendah', color: '#10b981' },
      { name: 'Sedang', color: '#f59e0b' },
      { name: 'Tinggi', color: '#ea580c' },
      { name: 'Ekstrem', color: '#dc2626' }
    ];

    const total = findings.length;

    container.innerHTML = risks.map(r => {
      const count = findings.filter(f => f.risiko === r.name).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;

      return `
        <div class="breakdown-row">
          <div class="breakdown-labels">
            <span class="risk-badge ${getRiskBadgeClass(r.name)}">${escapeHtml(r.name)}</span>
            <strong>${count} temuan (${pct}%)</strong>
          </div>
          <div class="breakdown-bar-wrap">
            <div class="breakdown-bar-fill" style="width: ${pct}%; background-color: ${r.color};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderReportOpenFindings(findings) {
    const tbody = document.getElementById('repOpenFindingsTbody');
    if (!tbody) return;

    const openItems = findings.filter(f => f.status !== 'Closed');

    if (openItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10" class="empty-table-row">
            <div class="empty-state-box">
              <i class="fa-solid fa-circle-check text-success"></i>
              <p>Hebat! Tidak ada temuan yang terbuka pada periode ini. Semua temuan K3 telah diselesaikan.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = openItems.map(item => {
      const riskClass = getRiskBadgeClass(item.risiko);
      const statusClass = getStatusBadgeClass(item.status);
      const ov = getFindingOverdueInfo(item);

      return `
        <tr>
          <td><strong class="font-mono">${escapeHtml(item.no)}</strong></td>
          <td>${formatDateIndo(item.tanggal)}</td>
          <td><strong>${escapeHtml(item.area)}</strong></td>
          <td><span class="badge badge-neutral">${escapeHtml(item.kategori)}</span></td>
          <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.deskripsi)}">
            ${escapeHtml(item.deskripsi)}
          </td>
          <td><span class="risk-badge ${riskClass}">${escapeHtml(item.risiko)}</span></td>
          <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.tindakan)}">
            ${escapeHtml(item.tindakan)}
          </td>
          <td>${escapeHtml(item.pic)}</td>
          <td>
            <strong class="text-danger">${formatDateIndo(item.target)}</strong>
            ${ov.isOverdue ? `<br><span class="badge-overdue">Overdue +${ov.daysLate}h</span>` : ''}
          </td>
          <td><span class="status-badge ${statusClass}">${escapeHtml(item.status)}</span></td>
        </tr>
      `;
    }).join('');
  }

  // --- CSV EXPORT FUNCTIONS ---
  function exportToCsv(filename, headers, rows) {
    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      let str = String(val).replaceAll('"', '""');
      return `"${str}"`;
    };

    let csvContent = '\uFEFF';
    csvContent += headers.map(escapeCsv).join(';') + '\r\n';

    rows.forEach(row => {
      csvContent += row.map(escapeCsv).join(';') + '\r\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Berkas ${filename} berhasil diunduh!`, 'success');
  }

  function exportInspeksiCsv() {
    const curIns = getProjectInspections();
    const activeProj = getActiveProject();
    const headers = ['Nomor Inspeksi', 'Nama Proyek', 'Lokasi Proyek', 'Tanggal', 'Area Kerja', 'Kategori', 'Petugas HSE', 'Status', 'Catatan & Rekomendasi'];
    const rows = curIns.map(i => [
      i.no,
      i.projectName || activeProj.projectName,
      i.projectLocation || `${activeProj.city}, ${activeProj.province}`,
      i.tanggal,
      i.area,
      i.kategori,
      i.petugas,
      i.status,
      i.catatan || ''
    ]);
    exportToCsv(`SAFEWORK_HSE_Inspeksi_${activeProj.projectType}_${getTodayIsoDate()}.csv`, headers, rows);
  }

  function exportRisikoCsv() {
    const curRisks = getProjectRisks();
    const activeProj = getActiveProject();
    const headers = ['Nomor ID', 'Nama Proyek', 'Lokasi Proyek', 'Aktivitas Pekerjaan', 'Potensi Bahaya', 'Konsekuensi/Dampak', 'Pengendalian Ada', 'Likelihood (L)', 'Severity (S)', 'Skor Risiko', 'Tingkat Risiko', 'Rekomendasi Pengendalian', 'PIC', 'Target Penyelesaian'];
    const rows = curRisks.map(r => [
      r.no,
      r.projectName || activeProj.projectName,
      r.projectLocation || `${activeProj.city}, ${activeProj.province}`,
      r.aktivitas,
      r.bahaya,
      r.dampak,
      r.pengendalianAda || '',
      r.likelihood,
      r.severity,
      r.score,
      r.level,
      r.rekomendasi,
      r.pic,
      r.target
    ]);
    exportToCsv(`SAFEWORK_HSE_HIRADC_${activeProj.projectType}_${getTodayIsoDate()}.csv`, headers, rows);
  }

  function exportTemuanCsv() {
    const curFindings = getProjectFindings();
    const activeProj = getActiveProject();
    const headers = ['Nomor Temuan', 'Nama Proyek', 'Lokasi Proyek', 'Tanggal', 'Area Lokasi', 'Kategori', 'Jenis Temuan', 'Tingkat Risiko', 'Deskripsi Bahaya', 'Rekomendasi Korektif', 'PIC', 'Target Selesai', 'Status', 'Ref Inspeksi', 'Catatan Penyelesaian'];
    const rows = curFindings.map(f => [
      f.no,
      f.projectName || activeProj.projectName,
      f.projectLocation || `${activeProj.city}, ${activeProj.province}`,
      f.tanggal,
      f.area,
      f.kategori,
      f.jenis || '',
      f.risiko,
      f.deskripsi,
      f.tindakan,
      f.pic,
      f.target,
      f.status,
      f.refInspeksi || '',
      f.catatanSelesai || ''
    ]);
    exportToCsv(`SAFEWORK_HSE_Temuan_${activeProj.projectType}_${getTodayIsoDate()}.csv`, headers, rows);
  }

  function exportAllCsv() {
    exportInspeksiCsv();
    setTimeout(exportRisikoCsv, 400);
    setTimeout(exportTemuanCsv, 800);
  }

  // ==========================================================================
  // 6. BACKUP & RESTORE JSON
  // ==========================================================================
  function backupJson() {
    const backupData = {
      app: 'SAFEWORK HSE',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
      activeProjectId: state.activeProjectId,
      projects: state.projects,
      inspections: state.inspections,
      risks: state.risks,
      findings: state.findings,
      users: state.users,
      pmNotes: state.pmNotes,
      activityLogs: state.activityLogs
    };

    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SAFEWORK_HSE_All_Projects_Backup_${getTodayIsoDate()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    logActivity('Sistem', 'Backup JSON', 'Unduh cadangan penuh seluruh proyek & pengguna');
    showToast('Cadangan seluruh proyek, akun & data berhasil diunduh!', 'success');
  }

  function restoreJsonFile(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed.inspections && parsed.risks && parsed.findings) {
          if (parsed.projects && Array.isArray(parsed.projects)) {
            state.projects = parsed.projects;
            state.activeProjectId = parsed.activeProjectId || state.projects[0].id;
          } else if (parsed.settings) {
            state.projects = [{
              ...DEFAULT_PROJECTS[0],
              ...parsed.settings
            }];
            state.activeProjectId = state.projects[0].id;
          }

          state.inspections = parsed.inspections;
          state.risks = parsed.risks;
          state.findings = parsed.findings;
          if (Array.isArray(parsed.users) && parsed.users.length > 0) {
            state.users = parsed.users;
            saveToStorage(STORAGE_KEYS.USERS, state.users);
          }
          if (parsed.pmNotes) {
            state.pmNotes = parsed.pmNotes;
            saveToStorage(STORAGE_KEYS.PM_NOTES, state.pmNotes);
          }
          if (Array.isArray(parsed.activityLogs)) {
            state.activityLogs = parsed.activityLogs;
            saveToStorage(STORAGE_KEYS.ACTIVITY_LOG, state.activityLogs);
          }

          saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
          saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);
          saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
          saveToStorage(STORAGE_KEYS.RISKS, state.risks);
          saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);

          applySettingsToUI();
          renderAllViews();
          showToast('Data berhasil dipulihkan dari berkas cadangan JSON!', 'success');
        } else {
          showToast('Format berkas cadangan tidak valid!', 'error');
        }
      } catch (err) {
        console.error('Error parse JSON:', err);
        showToast('Gagal memproses berkas JSON! Pastikan format berkas benar.', 'error');
      }
    };
    reader.readAsText(file);
  }

  function resetToDemoData() {
    if (!hasPermission('reset_demo')) {
      showToast('Akses ditolak: hanya HSE atau Admin yang dapat mereset data demo!', 'error');
      return;
    }
    openConfirmDialog(
      'Reset ke Data Demo Awal',
      'Apakah Anda yakin ingin memulihkan seluruh proyek bawaan (Proyek Gedung Mandiri Tower & Proyek Jembatan Akses Bandara YIA) beserta seluruh data contoh dan akun pengguna?',
      () => {
        state.projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
        state.activeProjectId = DEFAULT_PROJECTS[0].id;
        state.inspections = JSON.parse(JSON.stringify(DEFAULT_INSPECTIONS));
        state.risks = JSON.parse(JSON.stringify(DEFAULT_RISKS));
        state.findings = JSON.parse(JSON.stringify(DEFAULT_FINDINGS)).map(f => ({
          ...f,
          history: [createHistoryEntry('Temuan Dicatat', '-', f.status, f.pic, 'Data awal simulasi proyek')]
        }));
        state.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
        state.pmNotes = {};

        saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
        saveToStorage(STORAGE_KEYS.ACTIVE_PROJECT_ID, state.activeProjectId);
        saveToStorage(STORAGE_KEYS.INSPECTIONS, state.inspections);
        saveToStorage(STORAGE_KEYS.RISKS, state.risks);
        saveToStorage(STORAGE_KEYS.FINDINGS, state.findings);
        saveToStorage(STORAGE_KEYS.USERS, state.users);
        saveToStorage(STORAGE_KEYS.PM_NOTES, state.pmNotes);

        logActivity('Sistem', 'Reset Data Demo', 'Seluruh data proyek dan akun dipulihkan ke kondisi awal');
        applySettingsToUI();
        renderAllViews();
        showToast('Data demo proyek & akun pengguna berhasil dipulihkan!', 'success');
      }
    );
  }

  // ==========================================================================
  // 7. MODUL MANAJEMEN PENGGUNA & ROLE (KHUSUS ADMIN)
  // ==========================================================================
  function renderUsersTable() {
    const tbody = document.getElementById('tableUsersTbody');
    if (!tbody) return;

    const curUser = getCurrentUser();
    tbody.innerHTML = state.users.map(u => {
      const meta = getRoleMeta(u.role);
      const isSelf = curUser && curUser.id === u.id;
      const isActive = u.active !== false;

      return `
        <tr>
          <td>
            <strong>${escapeHtml(u.name)}</strong>
            ${isSelf ? ' <span class="badge badge-info">Anda</span>' : ''}
          </td>
          <td class="font-mono text-sm">${escapeHtml(u.email)}</td>
          <td><span class="role-badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span></td>
          <td>${escapeHtml(u.areaScope || '-')}</td>
          <td>
            ${isActive
              ? '<span class="status-badge status-closed">Aktif</span>'
              : '<span class="status-badge status-open">Nonaktif</span>'}
          </td>
          <td class="text-center">
            <div class="table-actions">
              <button class="btn-table-action" onclick="app.editUser('${u.id}')" title="Edit Akun & Role">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              ${!isSelf ? `
                <button class="btn-table-action action-followup" onclick="app.toggleUserActive('${u.id}')" title="${isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}">
                  <i class="fa-solid ${isActive ? 'fa-user-slash' : 'fa-user-check'}"></i>
                </button>
                <button class="btn-table-action delete" onclick="app.deleteUser('${u.id}')" title="Hapus Akun">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openModalUser(editId = null) {
    if (!hasPermission('manage_users')) {
      showToast('Akses ditolak: hanya Admin Sistem yang dapat mengelola akun pengguna!', 'error');
      return;
    }
    const modal = document.getElementById('modalUser');
    const form = document.getElementById('formUser');
    const title = document.getElementById('modalUserTitle');
    if (!modal || !form) return;

    form.reset();
    let rec = null;
    if (editId) rec = state.users.find(u => u.id === editId);

    if (rec) {
      title.innerHTML = '<i class="fa-solid fa-user-pen"></i> Edit Akun Pengguna & Role';
      document.getElementById('userId').value = rec.id;
      document.getElementById('userName').value = rec.name;
      document.getElementById('userEmail').value = rec.email;
      document.getElementById('userRole').value = rec.role;
      document.getElementById('userPassword').value = rec.password || '123';
      document.getElementById('userAreaScope').value = rec.areaScope || '';
      document.getElementById('userActive').value = rec.active === false ? 'false' : 'true';
    } else {
      title.innerHTML = '<i class="fa-solid fa-user-plus"></i> Tambah Pengguna Baru';
      document.getElementById('userId').value = '';
      document.getElementById('userName').value = '';
      document.getElementById('userEmail').value = '';
      document.getElementById('userRole').value = 'pelaksana';
      document.getElementById('userPassword').value = '123';
      document.getElementById('userAreaScope').value = '';
      document.getElementById('userActive').value = 'true';
    }

    modal.classList.add('active');
  }

  function saveUser(e) {
    e.preventDefault();
    if (!hasPermission('manage_users')) {
      showToast('Akses ditolak!', 'error');
      return;
    }

    const id = document.getElementById('userId').value;
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role = document.getElementById('userRole').value;
    const password = document.getElementById('userPassword').value.trim() || '123';
    const areaScope = document.getElementById('userAreaScope').value.trim();
    const active = document.getElementById('userActive').value === 'true';

    if (!name || !email || !role) {
      showToast('Harap isi nama, email/username, dan role!', 'warning');
      return;
    }

    const dupEmail = state.users.some(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== id);
    if (dupEmail) {
      showToast('Email / username sudah terdaftar untuk akun lain!', 'warning');
      return;
    }

    if (id) {
      const idx = state.users.findIndex(u => u.id === id);
      if (idx !== -1) {
        state.users[idx] = {
          ...state.users[idx],
          name,
          email,
          role,
          password,
          areaScope,
          active
        };
        logActivity('Manajemen Akun', 'Edit Akun', `${name} (${getRoleMeta(role).label})`);
        showToast(`Akun "${name}" berhasil diperbarui!`, 'success');
      }
    } else {
      const newUser = {
        id: 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        name,
        email,
        password,
        role,
        areaScope,
        active,
        createdAt: getTodayIsoDate()
      };
      state.users.push(newUser);
      logActivity('Manajemen Akun', 'Tambah Akun', `${name} (${getRoleMeta(role).label})`);
      showToast(`Akun baru "${name}" berhasil ditambahkan!`, 'success');
    }

    saveToStorage(STORAGE_KEYS.USERS, state.users);
    closeModal('modalUser');
    renderAllViews();
    applySettingsToUI();
  }

  function toggleUserActive(userId) {
    if (!hasPermission('manage_users')) {
      showToast('Akses ditolak!', 'error');
      return;
    }
    const u = state.users.find(usr => usr.id === userId);
    if (!u) return;
    if (u.id === state.currentUserId) {
      showToast('Anda tidak dapat menonaktifkan akun yang sedang dipakai login!', 'warning');
      return;
    }

    u.active = (u.active === false);
    saveToStorage(STORAGE_KEYS.USERS, state.users);
    logActivity('Manajemen Akun', u.active ? 'Aktifkan Akun' : 'Nonaktifkan Akun', u.name);
    renderAllViews();
    showToast(`Akun "${u.name}" sekarang berstatus ${u.active ? 'Aktif' : 'Nonaktif'}.`, 'info');
  }

  function deleteUser(userId) {
    if (!hasPermission('manage_users')) {
      showToast('Akses ditolak!', 'error');
      return;
    }
    const u = state.users.find(usr => usr.id === userId);
    if (!u) return;
    if (u.id === state.currentUserId) {
      showToast('Tidak dapat menghapus akun yang sedang aktif digunakan!', 'warning');
      return;
    }

    openConfirmDialog(
      'Hapus Akun Pengguna',
      `Apakah Anda yakin ingin menghapus akun <strong>${escapeHtml(u.name)}</strong> (${escapeHtml(u.email)})?`,
      () => {
        state.users = state.users.filter(usr => usr.id !== userId);
        saveToStorage(STORAGE_KEYS.USERS, state.users);
        logActivity('Manajemen Akun', 'Hapus Akun', `${u.name} (${u.email})`);
        renderAllViews();
        showToast(`Akun "${u.name}" telah dihapus!`, 'success');
      }
    );
  }

  // ==========================================================================
  // CONFIRMATION DIALOG HELPER
  // ==========================================================================
  function openConfirmDialog(title, message, onConfirm) {
    const modal = document.getElementById('modalConfirm');
    const titleEl = document.getElementById('confirmModalTitle');
    const msgEl = document.getElementById('confirmModalMessage');
    const okBtn = document.getElementById('btnOkConfirm');

    if (!modal || !titleEl || !msgEl || !okBtn) return;

    titleEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-danger"></i> ${title}`;
    msgEl.innerHTML = message;
    state.pendingAction = onConfirm;

    modal.classList.add('active');
  }

  // ==========================================================================
  // TOAST NOTIFICATIONS
  // ==========================================================================
  function showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const iconMap = {
      success: 'fa-solid fa-circle-check',
      error: 'fa-solid fa-circle-xmark',
      warning: 'fa-solid fa-triangle-exclamation',
      info: 'fa-solid fa-circle-info'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="${iconMap[type] || iconMap.info}"></i>
      <span>${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideOutToast 0.3s forwards';
      setTimeout(() => {
        if (toast.parentElement) toast.parentElement.removeChild(toast);
      }, 300);
    }, duration);
  }

  // ==========================================================================
  // UTILITY HELPERS
  // ==========================================================================
  function getTodayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateIndo(dateStr) {
    if (!dateStr) return '-';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const d = parseInt(parts[2], 10);
        const m = months[parseInt(parts[1], 10) - 1];
        const y = parts[0];
        return `${d} ${m} ${y}`;
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  }

  function generateNextId(prefix, list) {
    const year = new Date().getFullYear();
    let maxNum = 0;
    const regex = new RegExp(`^${prefix}-\\d{4}-(\\d+)$`);
    const existingNos = new Set();

    list.forEach(item => {
      if (item.no) existingNos.add(item.no);
      const match = (item.no || '').match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });

    let seq = maxNum + 1;
    let candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
    while (existingNos.has(candidate)) {
      seq++;
      candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
    }
    return candidate;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function getRiskBadgeClass(level) {
    switch (level) {
      case 'Ekstrem': return 'risk-ekstrem';
      case 'Tinggi': return 'risk-tinggi';
      case 'Sedang': return 'risk-sedang';
      default: return 'risk-rendah';
    }
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case 'Closed': return 'status-closed';
      case 'Menunggu Verifikasi': return 'status-verify';
      case 'In Progress': return 'status-progress';
      default: return 'status-open';
    }
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  }

  // ==========================================================================
  // EVENT LISTENERS REGISTRATION
  // ==========================================================================
  function setupEventListeners() {
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && hash !== state.currentPage) {
        navigateTo(hash);
      }
    });

    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const page = this.dataset.page;
        if (page) navigateTo(page);
      });
    });

    const btnToggle = document.getElementById('btnToggleMenu');
    const btnClose = document.getElementById('btnCloseSidebar');
    const overlay = document.getElementById('sidebarOverlay');

    if (btnToggle) btnToggle.addEventListener('click', openMobileSidebar);
    if (btnClose) btnClose.addEventListener('click', closeMobileSidebar);
    if (overlay) overlay.addEventListener('click', closeMobileSidebar);

    // Sidebar project pill click
    const sidePill = document.getElementById('sidebarProjectPill');
    if (sidePill) {
      sidePill.addEventListener('click', openProjectSwitchModal);
    }

    // Header Project Quick Switcher
    const headerProjSelect = document.getElementById('headerProjectSelector');
    if (headerProjSelect) {
      headerProjSelect.addEventListener('change', function () {
        switchProject(this.value);
      });
    }

    const btnHeaderNewProj = document.getElementById('btnHeaderNewProject');
    if (btnHeaderNewProj) {
      btnHeaderNewProj.addEventListener('click', openModalNewProject);
    }

    const btnDashSwitch = document.getElementById('btnDashSwitchProject');
    if (btnDashSwitch) {
      btnDashSwitch.addEventListener('click', openProjectSwitchModal);
    }

    const btnQuick = document.getElementById('btnQuickAddFinding');
    if (btnQuick) {
      btnQuick.addEventListener('click', () => {
        openModalTemuan();
      });
    }

    // Modal Close Buttons
    document.querySelectorAll('.btn-modal-close, .modal-footer .btn-secondary').forEach(btn => {
      btn.addEventListener('click', function () {
        const modal = this.closest('.modal-overlay');
        if (modal) modal.classList.remove('active');
      });
    });

    const btnCloseSwitchBtn = document.getElementById('btnCloseModalSwitchBtn');
    if (btnCloseSwitchBtn) {
      btnCloseSwitchBtn.addEventListener('click', () => closeModal('modalSwitchProject'));
    }

    // Confirm Dialog OK
    const btnOkConfirm = document.getElementById('btnOkConfirm');
    if (btnOkConfirm) {
      btnOkConfirm.addEventListener('click', () => {
        if (typeof state.pendingAction === 'function') {
          state.pendingAction();
          state.pendingAction = null;
        }
        closeModal('modalConfirm');
      });
    }

    // --- PROJECT SETTINGS FORM (REQUIREMENT 1, 2, 7) ---
    const formSettings = document.getElementById('formSettings');
    if (formSettings) formSettings.addEventListener('submit', handleSaveProjectSettings);

    const btnResetSettings = document.getElementById('btnResetSettings');
    if (btnResetSettings) btnResetSettings.addEventListener('click', applySettingsToUI);

    const btnOpenNewProj = document.getElementById('btnOpenModalNewProject');
    if (btnOpenNewProj) btnOpenNewProj.addEventListener('click', openModalNewProject);

    const btnSwitchAddNew = document.getElementById('btnSwitchAddNew');
    if (btnSwitchAddNew) {
      btnSwitchAddNew.addEventListener('click', () => {
        closeModal('modalSwitchProject');
        openModalNewProject();
      });
    }

    const formNewProject = document.getElementById('formNewProject');
    if (formNewProject) formNewProject.addEventListener('submit', handleSaveNewProject);

    const btnCancelNewProject = document.getElementById('btnCancelNewProject');
    if (btnCancelNewProject) {
      btnCancelNewProject.addEventListener('click', () => closeModal('modalNewProject'));
    }

    // --- INSPEKSI MODULE EVENTS ---
    const btnOpenInspeksi = document.getElementById('btnOpenModalInspeksi');
    if (btnOpenInspeksi) btnOpenInspeksi.addEventListener('click', () => openModalInspeksi());

    const formInspeksi = document.getElementById('formInspeksi');
    if (formInspeksi) formInspeksi.addEventListener('submit', saveInspeksi);

    const filterInsSearch = document.getElementById('filterInspeksiSearch');
    const filterInsCat = document.getElementById('filterInspeksiCategory');
    const filterInsStat = document.getElementById('filterInspeksiStatus');

    if (filterInsSearch) filterInsSearch.addEventListener('input', renderTableInspeksi);
    if (filterInsCat) filterInsCat.addEventListener('change', renderTableInspeksi);
    if (filterInsStat) filterInsStat.addEventListener('change', renderTableInspeksi);

    // --- RISIKO MODULE EVENTS ---
    const btnOpenRisiko = document.getElementById('btnOpenModalRisiko');
    if (btnOpenRisiko) btnOpenRisiko.addEventListener('click', () => openModalRisiko());

    const formRisiko = document.getElementById('formRisiko');
    if (formRisiko) formRisiko.addEventListener('submit', saveRisiko);

    const filterRisikoSearch = document.getElementById('filterRisikoSearch');
    const filterRisikoLevel = document.getElementById('filterRisikoLevel');

    if (filterRisikoSearch) filterRisikoSearch.addEventListener('input', renderTableRisiko);
    if (filterRisikoLevel) filterRisikoLevel.addEventListener('change', renderTableRisiko);

    const lSelect = document.getElementById('risikoLikelihood');
    const sSelect = document.getElementById('risikoSeverity');
    if (lSelect) lSelect.addEventListener('change', updateMatrixCalculatorDisplay);
    if (sSelect) sSelect.addEventListener('change', updateMatrixCalculatorDisplay);

    const btnMatrixGuide = document.getElementById('btnShowMatrixModal');
    if (btnMatrixGuide) {
      btnMatrixGuide.addEventListener('click', () => openModal('modalMatrixGuide'));
    }

    // --- TEMUAN MODULE EVENTS ---
    const btnOpenTemuan = document.getElementById('btnOpenModalTemuan');
    if (btnOpenTemuan) btnOpenTemuan.addEventListener('click', () => openModalTemuan());

    const formTemuan = document.getElementById('formTemuan');
    if (formTemuan) formTemuan.addEventListener('submit', saveTemuan);

    const filterTemSearch = document.getElementById('filterTemuanSearch');
    const filterTemCat = document.getElementById('filterTemuanCategory');
    const filterTemRisk = document.getElementById('filterTemuanRisk');
    const filterTemStat = document.getElementById('filterTemuanStatus');

    if (filterTemSearch) filterTemSearch.addEventListener('input', renderTableTemuan);
    if (filterTemCat) filterTemCat.addEventListener('change', renderTableTemuan);
    if (filterTemRisk) filterTemRisk.addEventListener('change', renderTableTemuan);
    if (filterTemStat) filterTemStat.addEventListener('change', renderTableTemuan);

    // --- LAPORAN MODULE EVENTS ---
    const btnApplyFilter = document.getElementById('btnApplyReportFilter');
    const btnResetFilter = document.getElementById('btnResetReportFilter');

    if (btnApplyFilter) btnApplyFilter.addEventListener('click', renderReportView);
    if (btnResetFilter) {
      btnResetFilter.addEventListener('click', () => {
        const s = document.getElementById('reportStartDate');
        const e = document.getElementById('reportEndDate');
        const st = document.getElementById('reportFilterStatus');
        if (s) s.value = '';
        if (e) e.value = '';
        if (st) st.value = '';
        renderReportView();
      });
    }

    const btnPrint = document.getElementById('btnPrintReport');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // CSV Dropdown Menu
    const btnExportToggle = document.getElementById('btnExportMenuToggle');
    const exportDropdown = document.getElementById('dropdownCsvMenu');

    if (btnExportToggle && exportDropdown) {
      btnExportToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        exportDropdown.classList.toggle('show');
      });

      document.addEventListener('click', () => {
        exportDropdown.classList.remove('show');
      });
    }

    const btnExpIns = document.getElementById('btnExportInspeksiCsv');
    const btnExpRis = document.getElementById('btnExportRisikoCsv');
    const btnExpTem = document.getElementById('btnExportTemuanCsv');
    const btnExpAll = document.getElementById('btnExportAllCsv');

    if (btnExpIns) btnExpIns.addEventListener('click', exportInspeksiCsv);
    if (btnExpRis) btnExpRis.addEventListener('click', exportRisikoCsv);
    if (btnExpTem) btnExpTem.addEventListener('click', exportTemuanCsv);
    if (btnExpAll) btnExpAll.addEventListener('click', exportAllCsv);

    const btnResetDemoLaporan = document.getElementById('btnResetDataDemo');
    if (btnResetDemoLaporan) btnResetDemoLaporan.addEventListener('click', resetToDemoData);

    // Backup & Restore
    const btnBackup = document.getElementById('btnBackupJson');
    if (btnBackup) btnBackup.addEventListener('click', backupJson);

    const btnTriggerRestore = document.getElementById('btnTriggerRestore');
    const inputRestore = document.getElementById('inputRestoreJson');

    if (btnTriggerRestore && inputRestore) {
      btnTriggerRestore.addEventListener('click', () => inputRestore.click());
      inputRestore.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          restoreJsonFile(e.target.files[0]);
          e.target.value = '';
        }
      });
    }

    const btnResetDemoSettings = document.getElementById('btnResetDemoSettings');
    if (btnResetDemoSettings) btnResetDemoSettings.addEventListener('click', resetToDemoData);

    // --- AUTH / LOGIN / LOGOUT EVENTS ---
    const formLogin = document.getElementById('formLogin');
    if (formLogin) formLogin.addEventListener('submit', handleLoginSubmit);

    const btnHeadLogout = document.getElementById('btnHeaderLogout');
    if (btnHeadLogout) btnHeadLogout.addEventListener('click', logoutUser);

    const btnSideLogout = document.getElementById('btnSidebarLogout');
    if (btnSideLogout) btnSideLogout.addEventListener('click', logoutUser);

    // --- TINDAK LANJUT & BUKTI FOTO EVENTS ---
    const formTindakLanjut = document.getElementById('formTindakLanjut');
    if (formTindakLanjut) formTindakLanjut.addEventListener('submit', saveTindakLanjut);

    const tlFotoInput = document.getElementById('tlFotoInput');
    if (tlFotoInput) {
      tlFotoInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          handleEvidencePhotoUpload(e.target.files[0]);
        }
      });
    }

    const btnRemoveTlFoto = document.getElementById('btnRemoveTlFoto');
    if (btnRemoveTlFoto) {
      btnRemoveTlFoto.addEventListener('click', () => {
        const hidden = document.getElementById('tlFotoBase64');
        const box = document.getElementById('tlFotoPreviewBox');
        const preview = document.getElementById('tlFotoPreviewImg');
        const input = document.getElementById('tlFotoInput');
        if (hidden) hidden.value = '';
        if (preview) preview.src = '';
        if (box) box.style.display = 'none';
        if (input) input.value = '';
      });
    }

    // --- PM REPORT APPROVAL EVENTS ---
    const formPmApproval = document.getElementById('formPmApproval');
    if (formPmApproval) formPmApproval.addEventListener('submit', handleSavePmApproval);

    // --- ADMIN USER MANAGEMENT EVENTS ---
    const btnOpenModalUser = document.getElementById('btnOpenModalUser');
    if (btnOpenModalUser) btnOpenModalUser.addEventListener('click', () => openModalUser());

    const formUser = document.getElementById('formUser');
    if (formUser) formUser.addEventListener('submit', saveUser);
  }

  // --- EXPOSE TO GLOBAL APP SCOPE ---
  window.app = {
    navigateTo,
    enterApplication,
    loginAsUser,
    logoutUser,
    switchProject,
    openProjectSwitchModal,
    openModalNewProject,
    deleteProject,
    openModalInspeksi,
    showDetailInspeksi,
    openEditInspeksi: (id) => openModalInspeksi(id),
    confirmDeleteInspeksi,
    handleChecklistChange,
    quickCreateFindingFromChecklist,
    openModalRisiko,
    showDetailRisiko,
    openEditRisiko: (id) => openModalRisiko(id),
    confirmDeleteRisiko,
    openModalTemuan,
    showDetailTemuan,
    openEditTemuan: (id) => openModalTemuan(id),
    openModalTindakLanjut,
    confirmDeleteTemuan,
    toggleFindingStatus,
    openModalUser,
    editUser: (id) => openModalUser(id),
    toggleUserActive,
    deleteUser,
    showToast,
    closeModal
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

})();
