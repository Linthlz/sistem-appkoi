import { 
  LayoutDashboard, Users, Newspaper, Award, 
  BookOpen, Briefcase, Settings, BookMarked
} from 'lucide-react';

export const menuItems = [
  { name: 'Dashboard', path: '', icon: LayoutDashboard, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
  { name: 'Manajemen User', path: 'users', icon: Users, roles: ['Admin', 'super-admin'] },
  { name: 'Berita & Acara', path: 'news', icon: Newspaper, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
  { name: 'Sertifikat', path: 'certificates', icon: Award, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
  { name: 'Kurikulum', path: 'curriculums', icon: BookOpen, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
  { name: 'Jurnal', path: 'journals', icon: BookMarked, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
  //{ name: 'Program', path: 'services', icon: Briefcase, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },//
  { name: 'Pengaturan', path: 'settings', icon: Settings, roles: ['Admin', 'Anggota', 'super-admin', 'univ-upt'] },
];