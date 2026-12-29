export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_invites: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          audience: string | null
          city: string
          created_at: string
          email: string | null
          id: string
          language: string
          message: string | null
          name: string
          phone: string
          preferred_dates: string | null
          service: string
          status: string
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          city: string
          created_at?: string
          email?: string | null
          id?: string
          language?: string
          message?: string | null
          name: string
          phone: string
          preferred_dates?: string | null
          service: string
          status?: string
        }
        Update: {
          audience?: string | null
          city?: string
          created_at?: string
          email?: string | null
          id?: string
          language?: string
          message?: string | null
          name?: string
          phone?: string
          preferred_dates?: string | null
          service?: string
          status?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          cover_tone: string
          created_at: string
          description: NonNullable<Json>
          external_url: string | null
          id: string
          position: number
          published: boolean
          section: string
          slug: string
          subtitle: NonNullable<Json>
          title: NonNullable<Json>
          updated_at: string
          videos: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cover_tone?: string
          created_at?: string
          description?: NonNullable<Json>
          external_url?: string | null
          id?: string
          position?: number
          published?: boolean
          section?: string
          slug: string
          subtitle?: NonNullable<Json>
          title?: NonNullable<Json>
          updated_at?: string
          videos?: NonNullable<Json>
        }
        Update: {
          cover_tone?: string
          created_at?: string
          description?: NonNullable<Json>
          external_url?: string | null
          id?: string
          position?: number
          published?: boolean
          section?: string
          slug?: string
          subtitle?: NonNullable<Json>
          title?: NonNullable<Json>
          updated_at?: string
          videos?: NonNullable<Json>
        }
        Relationships: []
      }
      chapters: {
        Row: {
          body: NonNullable<Json>
          book_id: string
          created_at: string
          group_label: NonNullable<Json>
          id: string
          position: number
          published: boolean
          slug: string
          summary: NonNullable<Json>
          title: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: NonNullable<Json>
          book_id: string
          created_at?: string
          group_label?: NonNullable<Json>
          id?: string
          position?: number
          published?: boolean
          slug: string
          summary?: NonNullable<Json>
          title?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          body?: NonNullable<Json>
          book_id?: string
          created_at?: string
          group_label?: NonNullable<Json>
          id?: string
          position?: number
          published?: boolean
          slug?: string
          summary?: NonNullable<Json>
          title?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapters_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      code_snippets: {
        Row: {
          content: string
          created_at: string
          id: string
          language: string
          source_name: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          language?: string
          source_name?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          language?: string
          source_name?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      day_notes: {
        Row: {
          art: string | null
          day: string
          details: NonNullable<Json>
          note: NonNullable<Json>
          tithi: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          art?: string | null
          day: string
          details?: NonNullable<Json>
          note?: NonNullable<Json>
          tithi?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          art?: string | null
          day?: string
          details?: NonNullable<Json>
          note?: NonNullable<Json>
          tithi?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          description: NonNullable<Json>
          ends_on: string | null
          id: string
          link: string | null
          location: string
          published: boolean
          starts_on: string
          time_text: string
          title: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: NonNullable<Json>
          ends_on?: string | null
          id?: string
          link?: string | null
          location?: string
          published?: boolean
          starts_on: string
          time_text?: string
          title?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          description?: NonNullable<Json>
          ends_on?: string | null
          id?: string
          link?: string | null
          location?: string
          published?: boolean
          starts_on?: string
          time_text?: string
          title?: NonNullable<Json>
        }
        Relationships: []
      }
      gallery_albums: {
        Row: {
          created_at: string
          id: string
          position: number
          published: boolean
          slug: string
          title: NonNullable<Json>
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          slug: string
          title?: NonNullable<Json>
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          slug?: string
          title?: NonNullable<Json>
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      gallery_photos: {
        Row: {
          album_id: string
          alt: NonNullable<Json>
          asset_key: string | null
          created_at: string
          height: number
          id: string
          position: number
          published: boolean
          updated_at: string
          url: string | null
          width: number
        }
        ComputedFields: never
        Insert: {
          album_id: string
          alt?: NonNullable<Json>
          asset_key?: string | null
          created_at?: string
          height?: number
          id?: string
          position?: number
          published?: boolean
          updated_at?: string
          url?: string | null
          width?: number
        }
        Update: {
          album_id?: string
          alt?: NonNullable<Json>
          asset_key?: string | null
          created_at?: string
          height?: number
          id?: string
          position?: number
          published?: boolean
          updated_at?: string
          url?: string | null
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "gallery_photos_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "gallery_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_learning_import_stage: {
        Row: {
          body: NonNullable<Json>
          book_id: string
          position: number
          slug: string
          summary: NonNullable<Json>
          title: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          book_id: string
          position: number
          slug: string
          summary: NonNullable<Json>
          title: NonNullable<Json>
        }
        Update: {
          body?: NonNullable<Json>
          book_id?: string
          position?: number
          slug?: string
          summary?: NonNullable<Json>
          title?: NonNullable<Json>
        }
        Relationships: []
      }
      kids_story_rewrite_stage: {
        Row: {
          body: NonNullable<Json>
          book_slug: string
          chapter_id: string
          chapter_slug: string
          summary: NonNullable<Json>
          title: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          book_slug: string
          chapter_id: string
          chapter_slug: string
          summary: NonNullable<Json>
          title: NonNullable<Json>
        }
        Update: {
          body?: NonNullable<Json>
          book_slug?: string
          chapter_id?: string
          chapter_slug?: string
          summary?: NonNullable<Json>
          title?: NonNullable<Json>
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          language: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          language?: string
          name?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          language?: string
          name?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_admin_role: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
