export interface LinkItem {
  ID: number;
  title: string;
  url: string;
  category: "social" | "custom" | "contact";
  platform: string; // "instagram", "phone", "web", etc
  is_active: boolean;
}

export interface UserProfile {
  business_name: string;
  bio: string;
  photo_url: string;
  username: string;
  is_published: boolean;
  links: LinkItem[];
}
