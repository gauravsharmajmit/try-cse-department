export interface OverviewRecord {
  id: number;
  title: string;
  description: string | null;
  created_at: string;
}

export interface FacultyRecord {
  id: number;
  name: string;
  designation: string | null;
  qualification: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface GalleryRecord {
  id: number;
  title: string | null;
  image_url: string;
  created_at: string;
}
