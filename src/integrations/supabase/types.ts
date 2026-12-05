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
      announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          is_active: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          is_active?: boolean
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_active?: boolean
          title?: string
        }
        Relationships: []
      }
      class_private: {
        Row: {
          class_id: string
          whatsapp_link: string
          zoom_link: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          whatsapp_link?: string
          zoom_link?: string
        }
        Update: {
          class_id?: string
          whatsapp_link?: string
          zoom_link?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_private_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: true
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_sessions: {
        Row: {
          class_id: string
          description: string
          id: string
          is_published: boolean
          level: number
          number: number
          scheduled_at: string
          task_prompt: string
          title: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          description?: string
          id?: string
          is_published?: boolean
          level?: number
          number: number
          scheduled_at?: string
          task_prompt?: string
          title: string
        }
        Update: {
          class_id?: string
          description?: string
          id?: string
          is_published?: boolean
          level?: number
          number?: number
          scheduled_at?: string
          task_prompt?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_wa: {
        Row: {
          class_id: string
          group_id: string
          reminder_enabled: boolean
          reminder_minutes: number
        }
        ComputedFields: never
        Insert: {
          class_id: string
          group_id?: string
          reminder_enabled?: boolean
          reminder_minutes?: number
        }
        Update: {
          class_id?: string
          group_id?: string
          reminder_enabled?: boolean
          reminder_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "class_wa_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: true
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          advantages: string
          allowed_packages: string[]
          available_months: number[]
          available_sessions: number[]
          created_at: string
          default_session_count: number
          description: string
          goals: string
          id: string
          is_active: boolean
          level_label: string
          level_number: number
          levels_label: string
          name: string
          package_prices: NonNullable<Json>
          package_sessions: number
          package_type: string
          package_weeks: number
          price: number
          price_normal: number
          price_per_session: number
          price_per_session_normal: number
          price_per_session_promo: number
          price_prefix: string
          price_promo: number
          quota: number
          schedule: string
          schedule_slots: NonNullable<Json>
          slug: string
          sort_order: number
          subject_id: string | null
          tagline: string
          target_gender: string
          teacher_id: string | null
        }
        ComputedFields: never
        Insert: {
          advantages?: string
          allowed_packages?: string[]
          available_months?: number[]
          available_sessions?: number[]
          created_at?: string
          default_session_count?: number
          description?: string
          goals?: string
          id?: string
          is_active?: boolean
          level_label?: string
          level_number?: number
          levels_label?: string
          name: string
          package_prices?: NonNullable<Json>
          package_sessions?: number
          package_type?: string
          package_weeks?: number
          price?: number
          price_normal?: number
          price_per_session?: number
          price_per_session_normal?: number
          price_per_session_promo?: number
          price_prefix?: string
          price_promo?: number
          quota?: number
          schedule?: string
          schedule_slots?: NonNullable<Json>
          slug: string
          sort_order?: number
          subject_id?: string | null
          tagline?: string
          target_gender?: string
          teacher_id?: string | null
        }
        Update: {
          advantages?: string
          allowed_packages?: string[]
          available_months?: number[]
          available_sessions?: number[]
          created_at?: string
          default_session_count?: number
          description?: string
          goals?: string
          id?: string
          is_active?: boolean
          level_label?: string
          level_number?: number
          levels_label?: string
          name?: string
          package_prices?: NonNullable<Json>
          package_sessions?: number
          package_type?: string
          package_weeks?: number
          price?: number
          price_normal?: number
          price_per_session?: number
          price_per_session_normal?: number
          price_per_session_promo?: number
          price_prefix?: string
          price_promo?: number
          quota?: number
          schedule?: string
          schedule_slots?: NonNullable<Json>
          slug?: string
          sort_order?: number
          subject_id?: string | null
          tagline?: string
          target_gender?: string
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "classes_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          amount: number
          class_id: string
          created_at: string
          expires_at: string | null
          id: string
          method: string
          note: string | null
          package_months: number
          package_type: string
          package_weeks: number
          paid_at: string | null
          proof_url: string | null
          referral_code: string | null
          referral_reward_amount: number
          referrer_id: string | null
          reward_used: number
          sender_name: string | null
          sessions_total: number
          sessions_used: number
          starts_at: string | null
          status: Database["public"]["Enums"]["payment_status"]
          use_referral_reward: boolean
          user_id: string
          voucher_code: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          class_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          method?: string
          note?: string | null
          package_months?: number
          package_type?: string
          package_weeks?: number
          paid_at?: string | null
          proof_url?: string | null
          referral_code?: string | null
          referral_reward_amount?: number
          referrer_id?: string | null
          reward_used?: number
          sender_name?: string | null
          sessions_total?: number
          sessions_used?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          use_referral_reward?: boolean
          user_id: string
          voucher_code?: string | null
        }
        Update: {
          amount?: number
          class_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          method?: string
          note?: string | null
          package_months?: number
          package_type?: string
          package_weeks?: number
          paid_at?: string | null
          proof_url?: string | null
          referral_code?: string | null
          referral_reward_amount?: number
          referrer_id?: string | null
          reward_used?: number
          sender_name?: string | null
          sessions_total?: number
          sessions_used?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          use_referral_reward?: boolean
          user_id?: string
          voucher_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          created_at: string
          device_type: string
          id: string
          page_path: string
          referrer_host: string | null
          visitor_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string
          id?: string
          page_path: string
          referrer_host?: string | null
          visitor_session_id: string
        }
        Update: {
          created_at?: string
          device_type?: string
          id?: string
          page_path?: string
          referrer_host?: string | null
          visitor_session_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          current_level: number | null
          full_name: string | null
          id: string
          phone: string | null
          test_notes: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          current_level?: number | null
          full_name?: string | null
          id: string
          phone?: string | null
          test_notes?: string | null
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          current_level?: number | null
          full_name?: string | null
          id?: string
          phone?: string | null
          test_notes?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_accounts: {
        Row: {
          code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          user_id: string
        }
        Update: {
          code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_rewards: {
        Row: {
          amount: number
          created_at: string
          source_enrollment_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          source_enrollment_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          source_enrollment_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_source_enrollment_id_fkey"
            columns: ["source_enrollment_id"]
            isOneToOne: true
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "referral_accounts"
            referencedColumns: ["user_id"]
          },
        ]
      }
      referral_settings: {
        Row: {
          discount_type: string
          discount_value: number
          enabled: boolean
          id: boolean
          reward_amount: number
          reward_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          discount_type?: string
          discount_value?: number
          enabled?: boolean
          id?: boolean
          reward_amount?: number
          reward_enabled?: boolean
        }
        Update: {
          discount_type?: string
          discount_value?: number
          enabled?: boolean
          id?: boolean
          reward_amount?: number
          reward_enabled?: boolean
        }
        Relationships: []
      }
      session_private: {
        Row: {
          class_id: string
          material_name: string
          material_path: string
          session_id: string
          updated_at: string
          zoom_link: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          material_name?: string
          material_path?: string
          session_id: string
          updated_at?: string
          zoom_link?: string
        }
        Update: {
          class_id?: string
          material_name?: string
          material_path?: string
          session_id?: string
          updated_at?: string
          zoom_link?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_private_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_private_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_recordings: {
        Row: {
          class_id: string
          created_at: string
          session_id: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          session_id: string
          video_url: string
        }
        Update: {
          class_id?: string
          created_at?: string
          session_id?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_recordings_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_recordings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_results: {
        Row: {
          class_id: string
          feedback: string
          grade: number | null
          graded_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          feedback?: string
          grade?: number | null
          graded_at?: string
          session_id: string
          user_id: string
        }
        Update: {
          class_id?: string
          feedback?: string
          grade?: number | null
          graded_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_results_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_results_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_submissions: {
        Row: {
          class_id: string
          created_at: string
          file_name: string
          file_path: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          file_name?: string
          file_path: string
          session_id: string
          user_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_submissions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_submissions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_text_answers: {
        Row: {
          answer_text: string
          created_at: string
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_text: string
          created_at?: string
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer_text?: string
          created_at?: string
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_text_answers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value?: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          bio: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          bio?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          bio?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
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
      vouchers: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          package_target: string
          target_counts: number[]
          used_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          package_target?: string
          target_counts?: number[]
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          package_target?: string
          target_counts?: number[]
          used_count?: number
        }
        Relationships: []
      }
      wa_outbox: {
        Row: {
          attempts: number
          claimed_at: string | null
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          last_error: string | null
          payload: NonNullable<Json>
          ref_id: string | null
          send_after: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          last_error?: string | null
          payload?: NonNullable<Json>
          ref_id?: string | null
          send_after?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          last_error?: string | null
          payload?: NonNullable<Json>
          ref_id?: string | null
          send_after?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      class_paid_students: {
        Args: { _class_id: string }
        Returns: {
          full_name: string
          user_id: string
        }[]
      }
      class_session_count: { Args: { _class_id: string }; Returns: number }
      enrollment_end: {
        Args: { _start: string; _type: string; _weeks: number }
        Returns: string
      }
      get_class_enrollment_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          class_id: string
          enrolled_count: number
        }[]
      }
      has_paid: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_teacher: { Args: { _class_id?: string }; Returns: boolean }
      package_base_price: {
        Args: { _class_id: string; _count: number; _package: string }
        Returns: number
      }
      public_teachers: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
          photo_path: string
        }[]
      }
      referral_balance: { Args: { _user_id: string }; Returns: number }
      session_allowed: {
        Args: { _session_id: string; _user_id: string }
        Returns: boolean
      }
      sessions_bought: {
        Args: { _class_id: string; _user_id: string }
        Returns: number
      }
      submit_proof: {
        Args: { _enrollment_id: string; _proof_url: string }
        Returns: undefined
      }
      validate_discount: {
        Args: { _class_id: string; _code: string; _use_reward?: boolean }
        Returns: {
          code: string
          discount: number
          final_amount: number
          kind: string
          referrer_id: string
          reward_amount: number
          reward_used: number
        }[]
      }
      validate_discount_base: {
        Args: {
          _base: number
          _class_id: string
          _code: string
          _use_reward: boolean
        }
        Returns: {
          code: string
          discount: number
          final_amount: number
          kind: string
          referrer_id: string
          reward_amount: number
          reward_used: number
        }[]
      }
      validate_discount_months: {
        Args: {
          _class_id: string
          _code: string
          _months: number
          _use_reward: boolean
        }
        Returns: {
          code: string
          discount: number
          final_amount: number
          kind: string
          referrer_id: string
          reward_amount: number
          reward_used: number
        }[]
      }
      validate_discount_pkg: {
        Args: {
          _class_id: string
          _code: string
          _count: number
          _package: string
          _use_reward: boolean
        }
        Returns: {
          code: string
          discount: number
          final_amount: number
          kind: string
          referrer_id: string
          reward_amount: number
          reward_used: number
        }[]
      }
      validate_voucher: {
        Args: { _code: string; _price: number }
        Returns: {
          discount: number
          final_amount: number
          voucher_code: string
        }[]
      }
      voucher_scope_ok: {
        Args: { _code: string; _count: number; _package: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "student"
      payment_status: "pending" | "paid" | "rejected"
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
      app_role: ["admin", "student"],
      payment_status: ["pending", "paid", "rejected"],
    },
  },
} as const
