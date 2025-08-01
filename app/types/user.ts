// types.ts
export interface UserMetadata {
  full_name?: string;
  sticker?: string;
  share_progress?: boolean;
  subscription?: string;
  is_admin?: boolean;
}

export interface User {
  id: string;
    email: string;
      role?: string;
  user_metadata?: UserMetadata;
  // ...any other fields you use
}

export interface UserProgress {
  experience: number;
  streak: number;
  // You can add more fields later if needed.
}

export interface UserPreferences {
      interests: string[];
  // ...your preference fields
}
