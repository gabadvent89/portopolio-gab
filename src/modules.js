const commonFields = [
  { name: 'sort_order', label: 'Urutan tampil', type: 'number', placeholder: '0', help: 'Angka lebih kecil tampil lebih dahulu.' },
  { name: 'is_published', label: 'Tampilkan di website publik', type: 'checkbox', defaultValue: false, help: 'Nonaktifkan untuk menyimpan sebagai draft.' }
];

const withCommon = (fields) => [...fields, ...commonFields];

export const PROFILE_MODULE = {
  table: 'site_profile',
  singleton: true,
  label: 'Profil Website',
  description: 'Identitas utama, ringkasan, tautan kontak, foto profil, dan CV.',
  fields: [
    { name: 'full_name', label: 'Nama lengkap', type: 'text', placeholder: 'Nama yang ingin ditampilkan' },
    { name: 'headline', label: 'Headline / bidang profesional', type: 'text', placeholder: 'Contoh: Information Systems Student' },
    { name: 'tagline', label: 'Tagline singkat', type: 'text', placeholder: 'Kalimat singkat yang mewakili diri' },
    { name: 'about', label: 'Tentang saya', type: 'textarea', rows: 5, placeholder: 'Tulis ringkasan profil...' },
    { name: 'location', label: 'Lokasi', type: 'text', placeholder: 'Kota, negara' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'nama@email.com' },
    { name: 'phone', label: 'Nomor telepon', type: 'tel', placeholder: '+62...' },
    { name: 'whatsapp', label: 'Nomor WhatsApp', type: 'tel', placeholder: '628...' },
    { name: 'linkedin_url', label: 'LinkedIn URL', type: 'url', placeholder: 'https://linkedin.com/in/...' },
    { name: 'github_url', label: 'GitHub URL', type: 'url', placeholder: 'https://github.com/...' },
    { name: 'instagram_url', label: 'Instagram URL', type: 'url', placeholder: 'https://instagram.com/...' },
    { name: 'website_url', label: 'Website lain', type: 'url', placeholder: 'https://...' },
    { name: 'profile_image_path', label: 'Foto profil', type: 'file-image', help: 'JPG, PNG, atau WebP. Maksimal 8 MB.' },
    { name: 'resume_path', label: 'CV / Resume', type: 'file-pdf', help: 'PDF maksimal 10 MB.' },
    { name: 'marquee_text', label: 'Teks berjalan', type: 'textarea', rows: 2, placeholder: 'Kata kunci keahlian dipisahkan dengan titik atau bullet.' },
    { name: 'is_published', label: 'Tampilkan profil di website publik', type: 'checkbox', defaultValue: true }
  ]
};

export const MODULES = {
  education: {
    table: 'education', label: 'Pendidikan', singular: 'Pendidikan', icon: 'fa-graduation-cap',
    description: 'Riwayat sekolah, universitas, program studi, dan pendidikan nonformal.',
    primaryField: 'institution',
    fields: withCommon([
      { name: 'institution', label: 'Institusi pendidikan', type: 'text', required: true, placeholder: 'Nama sekolah / universitas' },
      { name: 'degree', label: 'Jenjang / gelar', type: 'text', placeholder: 'Contoh: S1, Diploma, SMA' },
      { name: 'field_of_study', label: 'Program studi / jurusan', type: 'text', placeholder: 'Nama jurusan' },
      { name: 'location', label: 'Lokasi', type: 'text', placeholder: 'Kota, negara' },
      { name: 'start_date', label: 'Tanggal mulai', type: 'date' },
      { name: 'end_date', label: 'Tanggal selesai', type: 'date' },
      { name: 'grade', label: 'IPK / nilai / predikat', type: 'text', placeholder: 'Opsional' },
      { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 4, placeholder: 'Fokus studi, mata kuliah relevan, atau keterangan lain.' }
    ])
  },
  experiences: {
    table: 'experiences', label: 'Pengalaman', singular: 'Pengalaman', icon: 'fa-briefcase',
    description: 'Pengalaman kerja, magang, freelance, proyek profesional, dan volunteer.',
    primaryField: 'position',
    fields: withCommon([
      { name: 'position', label: 'Posisi / jabatan', type: 'text', required: true, placeholder: 'Nama posisi' },
      { name: 'company', label: 'Perusahaan / instansi', type: 'text', required: true, placeholder: 'Nama organisasi atau perusahaan' },
      { name: 'employment_type', label: 'Jenis pengalaman', type: 'text', placeholder: 'Full-time, Internship, Freelance, Volunteer' },
      { name: 'location', label: 'Lokasi', type: 'text', placeholder: 'Kota atau Remote' },
      { name: 'start_date', label: 'Tanggal mulai', type: 'date' },
      { name: 'end_date', label: 'Tanggal selesai', type: 'date' },
      { name: 'is_current', label: 'Masih berlangsung', type: 'checkbox' },
      { name: 'description', label: 'Ringkasan pekerjaan', type: 'textarea', rows: 4, placeholder: 'Jelaskan tanggung jawab utama.' },
      { name: 'highlights', label: 'Pencapaian / tanggung jawab (satu poin per baris)', type: 'textarea', rows: 5, placeholder: 'Poin pertama\nPoin kedua\nPoin ketiga' },
      { name: 'image_path', label: 'Logo / foto pendukung', type: 'file-image' }
    ])
  },
  organizations: {
    table: 'organizations', label: 'Organisasi', singular: 'Organisasi', icon: 'fa-people-group',
    description: 'Organisasi, kepanitiaan, komunitas, dan kegiatan sukarela.',
    primaryField: 'organization',
    fields: withCommon([
      { name: 'organization', label: 'Nama organisasi', type: 'text', required: true, placeholder: 'Nama organisasi / komunitas' },
      { name: 'role', label: 'Jabatan / peran', type: 'text', placeholder: 'Jabatan atau posisi' },
      { name: 'location', label: 'Lokasi', type: 'text', placeholder: 'Kota, negara' },
      { name: 'start_date', label: 'Tanggal mulai', type: 'date' },
      { name: 'end_date', label: 'Tanggal selesai', type: 'date' },
      { name: 'is_current', label: 'Masih aktif', type: 'checkbox' },
      { name: 'description', label: 'Deskripsi kegiatan', type: 'textarea', rows: 4 },
      { name: 'highlights', label: 'Kontribusi / program (satu poin per baris)', type: 'textarea', rows: 5 },
      { name: 'image_path', label: 'Logo / foto organisasi', type: 'file-image' }
    ])
  },
  achievements: {
    table: 'achievements', label: 'Prestasi', singular: 'Prestasi', icon: 'fa-trophy',
    description: 'Penghargaan, kompetisi, pencapaian akademik, dan pengakuan lainnya.',
    primaryField: 'title',
    fields: withCommon([
      { name: 'title', label: 'Nama prestasi / penghargaan', type: 'text', required: true, placeholder: 'Nama pencapaian' },
      { name: 'issuer', label: 'Penyelenggara / pemberi penghargaan', type: 'text', placeholder: 'Nama institusi' },
      { name: 'category', label: 'Kategori', type: 'text', placeholder: 'Akademik, kompetisi, kepemimpinan, dll.' },
      { name: 'achievement_date', label: 'Tanggal / tahun', type: 'date' },
      { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 4 },
      { name: 'credential_url', label: 'Link verifikasi', type: 'url', placeholder: 'https://...' },
      { name: 'image_path', label: 'Foto / gambar bukti', type: 'file-image' },
      { name: 'file_path', label: 'Dokumen bukti (PDF)', type: 'file-pdf' }
    ])
  },
  certifications: {
    table: 'certifications', label: 'Sertifikasi', singular: 'Sertifikasi', icon: 'fa-certificate',
    description: 'Sertifikat pelatihan, kursus, lisensi, dan kredensial profesional.',
    primaryField: 'title',
    fields: withCommon([
      { name: 'title', label: 'Nama sertifikasi', type: 'text', required: true, placeholder: 'Nama sertifikat / pelatihan' },
      { name: 'issuer', label: 'Penerbit', type: 'text', placeholder: 'Institusi / platform' },
      { name: 'issue_date', label: 'Tanggal terbit', type: 'date' },
      { name: 'expiry_date', label: 'Tanggal kedaluwarsa', type: 'date' },
      { name: 'credential_id', label: 'ID kredensial', type: 'text', placeholder: 'Opsional' },
      { name: 'credential_url', label: 'Link verifikasi', type: 'url', placeholder: 'https://...' },
      { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 3 },
      { name: 'image_path', label: 'Preview sertifikat', type: 'file-image' },
      { name: 'file_path', label: 'File sertifikat (PDF)', type: 'file-pdf' }
    ])
  },
  projects: {
    table: 'projects', label: 'Proyek', singular: 'Proyek', icon: 'fa-code',
    description: 'Proyek akademik, aplikasi, desain, riset, karya, dan studi kasus.',
    primaryField: 'title',
    fields: withCommon([
      { name: 'title', label: 'Nama proyek', type: 'text', required: true, placeholder: 'Nama proyek' },
      { name: 'category', label: 'Kategori proyek', type: 'text', placeholder: 'Web Development, Data, Design, Research...' },
      { name: 'role', label: 'Peran', type: 'text', placeholder: 'Peran dalam proyek' },
      { name: 'start_date', label: 'Tanggal mulai', type: 'date' },
      { name: 'end_date', label: 'Tanggal selesai', type: 'date' },
      { name: 'description', label: 'Deskripsi proyek', type: 'textarea', rows: 5 },
      { name: 'tools', label: 'Tools / teknologi (satu per baris)', type: 'textarea', rows: 3 },
      { name: 'project_url', label: 'Link hasil proyek', type: 'url', placeholder: 'https://...' },
      { name: 'repository_url', label: 'Link repository', type: 'url', placeholder: 'https://github.com/...' },
      { name: 'image_path', label: 'Cover / gambar proyek', type: 'file-image' },
      { name: 'file_path', label: 'Dokumen pendukung (PDF)', type: 'file-pdf' }
    ])
  },
  skills: {
    table: 'skills', label: 'Keahlian', singular: 'Keahlian', icon: 'fa-wand-magic-sparkles',
    description: 'Hard skills, soft skills, bahasa, tools, dan kompetensi lainnya.',
    primaryField: 'name',
    fields: withCommon([
      { name: 'name', label: 'Nama keahlian', type: 'text', required: true, placeholder: 'Contoh: Data Analysis' },
      { name: 'category', label: 'Kategori', type: 'text', placeholder: 'Hard Skill, Soft Skill, Language, Tools' },
      { name: 'level', label: 'Tingkat kemampuan', type: 'text', placeholder: 'Basic, Intermediate, Advanced (opsional)' },
      { name: 'icon', label: 'Ikon Font Awesome', type: 'text', placeholder: 'Contoh: fa-chart-line (opsional)' },
      { name: 'description', label: 'Keterangan', type: 'textarea', rows: 3 }
    ])
  },
  publications: {
    table: 'publications', label: 'Publikasi', singular: 'Publikasi', icon: 'fa-book-open',
    description: 'Artikel ilmiah, jurnal, prosiding, makalah, dan karya tulis.',
    primaryField: 'title',
    fields: withCommon([
      { name: 'title', label: 'Judul publikasi', type: 'text', required: true, placeholder: 'Judul artikel / karya ilmiah' },
      { name: 'authors', label: 'Penulis', type: 'text', placeholder: 'Nama penulis, dipisahkan koma' },
      { name: 'publication_name', label: 'Jurnal / konferensi / penerbit', type: 'text' },
      { name: 'publication_type', label: 'Jenis publikasi', type: 'text', placeholder: 'Journal, Conference, Book Chapter, dll.' },
      { name: 'publication_date', label: 'Tanggal publikasi', type: 'date' },
      { name: 'doi_url', label: 'DOI URL', type: 'url', placeholder: 'https://doi.org/...' },
      { name: 'publication_url', label: 'Link publikasi', type: 'url', placeholder: 'https://...' },
      { name: 'abstract', label: 'Abstrak / ringkasan', type: 'textarea', rows: 5 },
      { name: 'file_path', label: 'File publikasi (PDF)', type: 'file-pdf' }
    ])
  },
  gallery: {
    table: 'gallery', label: 'Galeri', singular: 'Dokumentasi', icon: 'fa-images',
    description: 'Foto kegiatan, dokumentasi acara, behind the scenes, dan visual lainnya.',
    primaryField: 'title',
    fields: withCommon([
      { name: 'title', label: 'Judul foto', type: 'text', required: true, placeholder: 'Judul dokumentasi' },
      { name: 'caption', label: 'Keterangan', type: 'textarea', rows: 3 },
      { name: 'taken_at', label: 'Tanggal dokumentasi', type: 'date' },
      { name: 'image_path', label: 'Foto', type: 'file-image', required: true }
    ])
  }
};

export const MODULE_ORDER = [
  'education', 'experiences', 'organizations', 'achievements', 'certifications',
  'projects', 'skills', 'publications', 'gallery'
];
