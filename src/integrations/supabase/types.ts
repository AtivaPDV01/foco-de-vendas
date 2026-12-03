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
      agenda_lojas: {
        Row: {
          created_at: string
          loja: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          loja: string
        }
        Update: {
          created_at?: string
          loja?: string
        }
        Relationships: []
      }
      agenda_materiais: {
        Row: {
          anotacoes: string
          created_at: string
          id: string
          link: string | null
          loja: string | null
          tema: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          anotacoes?: string
          created_at?: string
          id?: string
          link?: string | null
          loja?: string | null
          tema?: string
          titulo: string
        }
        Update: {
          anotacoes?: string
          created_at?: string
          id?: string
          link?: string | null
          loja?: string | null
          tema?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_materiais_loja_fkey"
            columns: ["loja"]
            isOneToOne: false
            referencedRelation: "agenda_lojas"
            referencedColumns: ["loja"]
          },
        ]
      }
      agenda_material_arquivos: {
        Row: {
          caminho: string
          created_at: string
          id: string
          material_id: string
          nome: string
          tamanho: number
          tipo: string
          url: string
        }
        ComputedFields: never
        Insert: {
          caminho: string
          created_at?: string
          id?: string
          material_id: string
          nome: string
          tamanho: number
          tipo: string
          url: string
        }
        Update: {
          caminho?: string
          created_at?: string
          id?: string
          material_id?: string
          nome?: string
          tamanho?: number
          tipo?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_material_arquivos_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "agenda_materiais"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_pendencias: {
        Row: {
          concluida: boolean
          concluida_em: string | null
          created_at: string
          descricao: string
          id: string
          loja: string
          prioritaria: boolean
        }
        ComputedFields: never
        Insert: {
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          descricao: string
          id?: string
          loja: string
          prioritaria?: boolean
        }
        Update: {
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          descricao?: string
          id?: string
          loja?: string
          prioritaria?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "agenda_pendencias_loja_fkey"
            columns: ["loja"]
            isOneToOne: false
            referencedRelation: "agenda_lojas"
            referencedColumns: ["loja"]
          },
        ]
      }
      agenda_visitas: {
        Row: {
          alinhamento_vendedores: boolean
          anotacao: string
          created_at: string
          data: string
          exposicao_produtos: boolean
          hora: string | null
          id: string
          loja: string
          materiais_aplicados: boolean
          realizada: boolean
          realizada_em: string | null
        }
        ComputedFields: never
        Insert: {
          alinhamento_vendedores?: boolean
          anotacao?: string
          created_at?: string
          data: string
          exposicao_produtos?: boolean
          hora?: string | null
          id?: string
          loja: string
          materiais_aplicados?: boolean
          realizada?: boolean
          realizada_em?: string | null
        }
        Update: {
          alinhamento_vendedores?: boolean
          anotacao?: string
          created_at?: string
          data?: string
          exposicao_produtos?: boolean
          hora?: string | null
          id?: string
          loja?: string
          materiais_aplicados?: boolean
          realizada?: boolean
          realizada_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agenda_visitas_loja_fkey"
            columns: ["loja"]
            isOneToOne: false
            referencedRelation: "agenda_lojas"
            referencedColumns: ["loja"]
          },
        ]
      }
      campanha_produtos: {
        Row: {
          campanha_id: string
          created_at: string
          id: string
          id_produto_mercaflow: number | null
          imagem_url: string | null
          meta: number | null
          nome: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          campanha_id: string
          created_at?: string
          id?: string
          id_produto_mercaflow?: number | null
          imagem_url?: string | null
          meta?: number | null
          nome: string
          ordem?: number
        }
        Update: {
          campanha_id?: string
          created_at?: string
          id?: string
          id_produto_mercaflow?: number | null
          imagem_url?: string | null
          meta?: number | null
          nome?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "campanha_produtos_campanha_id_fkey"
            columns: ["campanha_id"]
            isOneToOne: false
            referencedRelation: "campanhas"
            referencedColumns: ["id"]
          },
        ]
      }
      campanhas: {
        Row: {
          created_at: string
          id: string
          mes: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mes: string
          nome: string
        }
        Update: {
          created_at?: string
          id?: string
          mes?: string
          nome?: string
        }
        Relationships: []
      }
      gerentes: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          loja: string
          primeiro_nome: string
          telefone: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          loja: string
          primeiro_nome: string
          telefone: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          loja?: string
          primeiro_nome?: string
          telefone?: string
        }
        Relationships: []
      }
      importacoes: {
        Row: {
          arquivo: string
          created_at: string
          id: string
          linhas: number
          unidades: number
        }
        ComputedFields: never
        Insert: {
          arquivo: string
          created_at?: string
          id?: string
          linhas?: number
          unidades?: number
        }
        Update: {
          arquivo?: string
          created_at?: string
          id?: string
          linhas?: number
          unidades?: number
        }
        Relationships: []
      }
      metas: {
        Row: {
          mes: string
          quantidade: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          mes: string
          quantidade: number
          updated_at?: string
        }
        Update: {
          mes?: string
          quantidade?: number
          updated_at?: string
        }
        Relationships: []
      }
      metas_diarias: {
        Row: {
          data: string
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          data: string
          quantidade: number
        }
        Update: {
          data?: string
          quantidade?: number
        }
        Relationships: []
      }
      metas_loja: {
        Row: {
          loja: string
          mes: string
          quantidade: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          loja: string
          mes: string
          quantidade: number
          updated_at?: string
        }
        Update: {
          loja?: string
          mes?: string
          quantidade?: number
          updated_at?: string
        }
        Relationships: []
      }
      ranking_snapshot: {
        Row: {
          data: string
          id: string
          posicao: number
          tipo: string
          unidades: number
        }
        ComputedFields: never
        Insert: {
          data: string
          id: string
          posicao: number
          tipo: string
          unidades: number
        }
        Update: {
          data?: string
          id?: string
          posicao?: number
          tipo?: string
          unidades?: number
        }
        Relationships: []
      }
      sincronizacoes: {
        Row: {
          campanhas: string[] | null
          concluido_em: string | null
          gatilho: string
          id: string
          iniciado_em: string
          linhas: number | null
          mensagem: string | null
          origem: string
          status: string
          unidades: number | null
        }
        ComputedFields: never
        Insert: {
          campanhas?: string[] | null
          concluido_em?: string | null
          gatilho: string
          id?: string
          iniciado_em?: string
          linhas?: number | null
          mensagem?: string | null
          origem?: string
          status?: string
          unidades?: number | null
        }
        Update: {
          campanhas?: string[] | null
          concluido_em?: string | null
          gatilho?: string
          id?: string
          iniciado_em?: string
          linhas?: number | null
          mensagem?: string | null
          origem?: string
          status?: string
          unidades?: number | null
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
      vendas: {
        Row: {
          created_at: string
          data: string
          id: string
          importacao_id: string | null
          loja: string
          quantidade: number
          quantidade_campanha: number
          vendedor: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          id?: string
          importacao_id?: string | null
          loja: string
          quantidade: number
          quantidade_campanha?: number
          vendedor: string
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          importacao_id?: string | null
          loja?: string
          quantidade?: number
          quantidade_campanha?: number
          vendedor?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendas_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      vendas_produto: {
        Row: {
          data: string
          id_produto: number
          loja: string
          produto: string
          quantidade: number
          vendedor: string
        }
        ComputedFields: never
        Insert: {
          data: string
          id_produto: number
          loja: string
          produto: string
          quantidade: number
          vendedor: string
        }
        Update: {
          data?: string
          id_produto?: number
          loja?: string
          produto?: string
          quantidade?: number
          vendedor?: string
        }
        Relationships: []
      }
      whatsapp_logs: {
        Row: {
          created_at: string
          erro: string | null
          gerente_id: string | null
          id: string
          loja: string | null
          mensagem: string
          status: string
          telefone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          erro?: string | null
          gerente_id?: string | null
          id?: string
          loja?: string | null
          mensagem: string
          status: string
          telefone: string
        }
        Update: {
          created_at?: string
          erro?: string | null
          gerente_id?: string | null
          id?: string
          loja?: string | null
          mensagem?: string
          status?: string
          telefone?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_logs_gerente_id_fkey"
            columns: ["gerente_id"]
            isOneToOne: false
            referencedRelation: "gerentes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aplicar_sincronizacao_mercaflow: {
        Args: { _linhas: Json; _periodos: Json }
        Returns: Json
      }
      aplicar_vendas_produto: {
        Args: { _linhas: Json; _periodos: Json }
        Returns: number
      }
      evolucao_loja: {
        Args: { _dias?: number; _loja: string; _visita: string }
        Returns: Json
      }
      extrato_vendedor: {
        Args: { _mes: string; _vendedor: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      meta_diaria_painel: { Args: { _data: string }; Returns: Json }
      painel_dia: { Args: { _data: string }; Returns: Json }
      painel_mes: { Args: { _mes: string }; Returns: Json }
      painel_produtos: { Args: { _loja?: string; _mes: string }; Returns: Json }
      snapshot_ranking: { Args: { _data: string }; Returns: number }
      ultima_sincronizacao: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
