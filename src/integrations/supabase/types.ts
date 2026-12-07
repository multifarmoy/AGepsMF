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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_feature_state: {
        Row: {
          feature: string
          reason: string
          status: number
          updated_at: string
        }
        Insert: {
          feature: string
          reason: string
          status: number
          updated_at?: string
        }
        Update: {
          feature?: string
          reason?: string
          status?: number
          updated_at?: string
        }
        Relationships: []
      }
      ai_scan_events: {
        Row: {
          bucket: string
          created_at: string
          feature: string
          id: number
        }
        Insert: {
          bucket: string
          created_at?: string
          feature: string
          id?: never
        }
        Update: {
          bucket?: string
          created_at?: string
          feature?: string
          id?: never
        }
        Relationships: []
      }
      building_model_inventory: {
        Row: {
          address: string
          ads_oid: string | null
          bim_source_url: string | null
          ehr_code: string | null
          etak_id: string | null
          has_bim: boolean | null
          has_lod2: boolean | null
          id: string
          lod2_source_url: string | null
          verified_at: string | null
        }
        Insert: {
          address: string
          ads_oid?: string | null
          bim_source_url?: string | null
          ehr_code?: string | null
          etak_id?: string | null
          has_bim?: boolean | null
          has_lod2?: boolean | null
          id?: string
          lod2_source_url?: string | null
          verified_at?: string | null
        }
        Update: {
          address?: string
          ads_oid?: string | null
          bim_source_url?: string | null
          ehr_code?: string | null
          etak_id?: string | null
          has_bim?: boolean | null
          has_lod2?: boolean | null
          id?: string
          lod2_source_url?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      calculator_quote_requests: {
        Row: {
          calculation: Json
          calculation_summary: string
          created_at: string
          delivery_location: string
          email: string
          id: string
          name: string
          note: string
          notification_status: string
          phone: string
          product_slug: string | null
          source: string
          status: string
          status_updated_at: string
        }
        Insert: {
          calculation: Json
          calculation_summary: string
          created_at?: string
          delivery_location?: string
          email: string
          id: string
          name: string
          note?: string
          notification_status?: string
          phone?: string
          product_slug?: string | null
          source: string
          status?: string
          status_updated_at?: string
        }
        Update: {
          calculation?: Json
          calculation_summary?: string
          created_at?: string
          delivery_location?: string
          email?: string
          id?: string
          name?: string
          note?: string
          notification_status?: string
          phone?: string
          product_slug?: string | null
          source?: string
          status?: string
          status_updated_at?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          content: Json
          created_at: string
          created_by: string | null
          hero_image: string | null
          id: string
          published: boolean
          show_in_footer: boolean
          slug: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          content?: Json
          created_at?: string
          created_by?: string | null
          hero_image?: string | null
          id?: string
          published?: boolean
          show_in_footer?: boolean
          slug: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: Json
          created_at?: string
          created_by?: string | null
          hero_image?: string | null
          id?: string
          published?: boolean
          show_in_footer?: boolean
          slug?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          message: string
          name: string
          phone?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      content_overrides: {
        Row: {
          body: string
          description: string
          lang: string
          page_key: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          body?: string
          description?: string
          lang: string
          page_key: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string
          description?: string
          lang?: string
          page_key?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      integration_secrets: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      page_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          lang: string | null
          path: string
          referrer_host: string | null
          target: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          lang?: string | null
          path: string
          referrer_host?: string | null
          target?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          lang?: string | null
          path?: string
          referrer_host?: string | null
          target?: string | null
        }
        Relationships: []
      }
      price_list: {
        Row: {
          brand: string
          id: string
          note: string | null
          price_eur: number
          product: string
          thickness_mm: number | null
          unit: string
          updated_at: string
        }
        Insert: {
          brand: string
          id?: string
          note?: string | null
          price_eur: number
          product: string
          thickness_mm?: number | null
          unit?: string
          updated_at?: string
        }
        Update: {
          brand?: string
          id?: string
          note?: string | null
          price_eur?: number
          product?: string
          thickness_mm?: number | null
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      quick_posts: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          image_url: string | null
          link: string | null
          published: boolean
          slug: string
          tag: string
          title: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          published?: boolean
          slug: string
          tag?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          published?: boolean
          slug?: string
          tag?: string
          title?: string
        }
        Relationships: []
      }
      sales_access_emails: {
        Row: {
          email: string
        }
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "sales"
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
      app_role: ["sales"],
    },
  },
} as const
