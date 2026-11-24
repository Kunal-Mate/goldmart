import { Karat } from '../pricing';
import { UserRole } from '../rbac';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string | null;
          phone: string | null;
          email: string | null;
          city: string | null;
          vendor_id: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name?: string | null;
          phone?: string | null;
          email?: string | null;
          city?: string | null;
          vendor_id?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string | null;
          phone?: string | null;
          email?: string | null;
          city?: string | null;
          vendor_id?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      vendors: {
        Row: {
          id: string;
          owner_id: string;
          business_name: string;
          gstin: string | null;
          pan: string | null;
          bis_license_number: string | null;
          email: string | null;
          phone: string | null;
          city: string | null;
          rating: number;
          total_sales_inr: number;
          review_note: string | null;
          bank_account_name: string | null;
          bank_account_number: string | null;
          bank_ifsc: string | null;
          status: 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'suspended';
          commission_rate_override: number | null;
          store_address: Json | null;
          created_at: string;
          updated_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          vendor_id: string;
          category_id: string | null;
          title: string;
          slug: string;
          metal_type: 'gold' | 'silver';
          silver_purity: '999' | '925' | null;
          karat: Karat;
          colour: 'yellow' | 'rose' | 'white';
          net_weight_g: number;
          stone_weight_g: number;
          stone_charge: number;
          wastage_percent: number;
          making_rule_type: 'percent' | 'per_gram';
          making_rule_value: number;
          huid: string | null;
          is_demo: boolean;
          is_deal_of_day: boolean;
          is_best_seller: boolean;
          status: 'draft' | 'pending_approval' | 'active' | 'archived';
          description: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      gold_rates: {
        Row: {
          id: string;
          karat: Karat;
          rate_per_g: number;
          source: string;
          fetched_at: string;
          is_override: boolean;
          override_reason: string | null;
          created_by: string | null;
        };
      };
      silver_rates: {
        Row: {
          id: string;
          purity: '999' | '925';
          rate_per_g: number;
          source: string;
          fetched_at: string;
          is_override: boolean;
          override_reason: string | null;
          created_by: string | null;
        };
      };
      price_rules: {
        Row: {
          id: string;
          key: string;
          value: Json;
          description: string | null;
          valid_from: string;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      dynamic_pricing_parameters: {
        Row: {
          id: string;
          slug_id: string | null;
          name: string;
          description: string | null;
          calculation_type: 'flat' | 'percent_gold' | 'percent_making' | 'per_gram';
          value: number;
          applies_to_karat: string;
          is_active: boolean;
          is_mandatory: boolean;
          created_by_name: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_name: string | null;
          customer_email: string | null;
          customer_city: string | null;
          vendor_name: string | null;
          product_title: string | null;
          karat: string | null;
          huid: string | null;
          status: string;
          lifecycle_stage: string;
          settlement_status: string;
          purity_status: string;
          agent_name: string | null;
          total_amount: number;
          commission_amount: number;
          breakup_snapshot: Json;
          declared_weight_g: number;
          actual_weight_g: number | null;
          refund_weight_variance: number | null;
          refund_status: string | null;
          return_reason: string | null;
          shipping_address: Json;
          payment_status: string;
          created_at: string;
          updated_at: string;
        };
      };
      rfq_inquiries: {
        Row: {
          id: string;
          inquiry_code: string;
          buyer_id: string | null;
          buyer_name: string;
          buyer_phone: string;
          buyer_city: string;
          product_id: string | null;
          product_title: string;
          vendor_id: string | null;
          vendor_name: string;
          karat: string;
          desired_weight_g: number;
          quantity: number;
          budget_inr: number;
          notes: string | null;
          status: 'open' | 'quoted' | 'closed';
          quoted_amount_inr: number | null;
          vendor_reply: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      rooms: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          theme: string;
          layout: Json;
          occasion_date: string | null;
          share_token: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      room_items: {
        Row: {
          id: string;
          room_id: string;
          product_id: string;
          note: string | null;
          canvas_x: number;
          canvas_y: number;
          sort_order: number;
          created_at: string;
        };
      };
      audit_log: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          target_table: string;
          target_id: string | null;
          before: Json | null;
          after: Json | null;
          created_at: string;
        };
      };
    };
  };
}
