export type Species = "cattle" | "goat" | "sheep" | "chicken" | "other";
export type AnimalStatus = "active" | "sold" | "deceased" | "culled";
export type Sex = "male" | "female" | "unknown";
export type HealthEventType = "vaccination" | "treatment" | "vet_visit" | "illness" | "death";
export type BreedingMethod = "natural" | "ai";
export type PregnancyStatus = "unconfirmed" | "confirmed" | "not_pregnant" | "birthed";
export type FeedLogType = "consumption" | "purchase";
export type TxnType = "expense" | "income";
export type ReminderType = "custom" | "vaccination" | "breeding" | "feed_restock" | "vet_visit";
export type BatchStatus = "active" | "sold" | "disbanded";
export type UnitSystem = "kg" | "lb";
export type Role = "owner" | "manager" | "worker";

interface Relationship {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
}

interface Table<Row, Insert, Update = Partial<Insert>, Rel extends Relationship[] = []> {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Rel;
}

type Rel<Name extends string, Columns extends string[], Referenced extends string> = {
  foreignKeyName: Name;
  columns: Columns;
  referencedRelation: Referenced;
  referencedColumns: string[];
};

type animalDamRel = Rel<"animals_dam_id_fkey", ["dam_id"], "animals">;
type animalSireRel = Rel<"animals_sire_id_fkey", ["sire_id"], "animals">;
type breedingDamRel = Rel<"breeding_events_dam_id_fkey", ["dam_id"], "animals">;
type breedingSireRel = Rel<"breeding_events_sire_id_fkey", ["sire_id"], "animals">;
type healthAnimalRel = Rel<"health_events_animal_id_fkey", ["animal_id"], "animals">;
type healthBatchRel = Rel<"health_events_batch_id_fkey", ["batch_id"], "batches">;
type feedLogItemRel = Rel<"feed_logs_feed_item_id_fkey", ["feed_item_id"], "feed_items">;
type feedLogAnimalRel = Rel<"feed_logs_animal_id_fkey", ["animal_id"], "animals">;
type financeAnimalRel = Rel<"financial_transactions_animal_id_fkey", ["animal_id"], "animals">;
type reminderAnimalRel = Rel<"reminders_animal_id_fkey", ["animal_id"], "animals">;
type birthDamRel = Rel<"births_dam_id_fkey", ["dam_id"], "animals">;
type animalPhotoAnimalRel = Rel<"animal_photos_animal_id_fkey", ["animal_id"], "animals">;
type weightLogAnimalRel = Rel<"weight_logs_animal_id_fkey", ["animal_id"], "animals">;

export interface Database {
  public: {
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Tables: {
      farms: Table<
        {
          id: string;
          name: string;
          owner_id: string;
          unit_system: UnitSystem;
          currency: string;
          created_at: string;
        },
        { id?: string; name?: string; owner_id: string; unit_system?: UnitSystem; currency?: string }
      >;
      profiles: Table<
        {
          id: string;
          farm_id: string | null;
          full_name: string | null;
          role: Role;
          created_at: string;
        },
        { id: string; farm_id?: string | null; full_name?: string | null; role?: Role }
      >;
      species_settings: Table<
        {
          id: string;
          farm_id: string;
          species: Species;
          gestation_days: number | null;
          incubation_days: number | null;
        },
        {
          id?: string;
          farm_id: string;
          species: Species;
          gestation_days?: number | null;
          incubation_days?: number | null;
        }
      >;
      animals: Table<
        {
          id: string;
          farm_id: string;
          tag_id: string;
          species: Species;
          breed: string | null;
          sex: Sex;
          dob: string | null;
          dob_estimated: boolean;
          status: AnimalStatus;
          location: string | null;
          dam_id: string | null;
          sire_id: string | null;
          purchase_price: number | null;
          sale_price: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          farm_id: string;
          tag_id: string;
          species: Species;
          breed?: string | null;
          sex?: Sex;
          dob?: string | null;
          dob_estimated?: boolean;
          status?: AnimalStatus;
          location?: string | null;
          dam_id?: string | null;
          sire_id?: string | null;
          purchase_price?: number | null;
          sale_price?: number | null;
          notes?: string | null;
        },
        Partial<{
          tag_id: string;
          species: Species;
          breed: string | null;
          sex: Sex;
          dob: string | null;
          dob_estimated: boolean;
          status: AnimalStatus;
          location: string | null;
          dam_id: string | null;
          sire_id: string | null;
          purchase_price: number | null;
          sale_price: number | null;
          notes: string | null;
        }>,
        [animalDamRel, animalSireRel]
      >;
      animal_photos: Table<
        { id: string; animal_id: string; storage_path: string; created_at: string },
        { id?: string; animal_id: string; storage_path: string },
        Partial<{ id: string; animal_id: string; storage_path: string }>,
        [animalPhotoAnimalRel]
      >;
      weight_logs: Table<
        { id: string; animal_id: string; date: string; weight_kg: number; notes: string | null; created_at: string },
        { id?: string; animal_id: string; date?: string; weight_kg: number; notes?: string | null },
        Partial<{ id: string; animal_id: string; date: string; weight_kg: number; notes: string | null }>,
        [weightLogAnimalRel]
      >;
      batches: Table<
        {
          id: string;
          farm_id: string;
          name: string;
          species: Species;
          count: number;
          location: string | null;
          status: BatchStatus;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          name: string;
          species?: Species;
          count?: number;
          location?: string | null;
          status?: BatchStatus;
          notes?: string | null;
        }
      >;
      health_events: Table<
        {
          id: string;
          farm_id: string;
          animal_id: string | null;
          batch_id: string | null;
          type: HealthEventType;
          date: string;
          vaccine_name: string | null;
          next_due_date: string | null;
          medication: string | null;
          dosage: string | null;
          administered_by: string | null;
          withdrawal_days: number | null;
          withdrawal_until: string | null;
          reason: string | null;
          diagnosis: string | null;
          cost: number | null;
          vet_contact: string | null;
          description: string | null;
          resolved: boolean;
          cause: string | null;
          photos: string[];
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          animal_id?: string | null;
          batch_id?: string | null;
          type: HealthEventType;
          date?: string;
          vaccine_name?: string | null;
          next_due_date?: string | null;
          medication?: string | null;
          dosage?: string | null;
          administered_by?: string | null;
          withdrawal_days?: number | null;
          withdrawal_until?: string | null;
          reason?: string | null;
          diagnosis?: string | null;
          cost?: number | null;
          vet_contact?: string | null;
          description?: string | null;
          resolved?: boolean;
          cause?: string | null;
          photos?: string[];
          notes?: string | null;
        },
        Partial<{
          animal_id: string | null;
          batch_id: string | null;
          type: HealthEventType;
          date: string;
          vaccine_name: string | null;
          next_due_date: string | null;
          medication: string | null;
          dosage: string | null;
          administered_by: string | null;
          withdrawal_days: number | null;
          withdrawal_until: string | null;
          reason: string | null;
          diagnosis: string | null;
          cost: number | null;
          vet_contact: string | null;
          description: string | null;
          resolved: boolean;
          cause: string | null;
          photos: string[];
          notes: string | null;
        }>,
        [healthAnimalRel, healthBatchRel]
      >;
      breeding_events: Table<
        {
          id: string;
          farm_id: string;
          dam_id: string;
          sire_id: string | null;
          batch_id: string | null;
          date_bred: string;
          method: BreedingMethod;
          expected_due_date: string | null;
          pregnancy_status: PregnancyStatus;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          dam_id: string;
          sire_id?: string | null;
          batch_id?: string | null;
          date_bred: string;
          method?: BreedingMethod;
          expected_due_date?: string | null;
          pregnancy_status?: PregnancyStatus;
          notes?: string | null;
        },
        Partial<{
          dam_id: string;
          sire_id: string | null;
          batch_id: string | null;
          date_bred: string;
          method: BreedingMethod;
          expected_due_date: string | null;
          pregnancy_status: PregnancyStatus;
          notes: string | null;
        }>,
        [breedingDamRel, breedingSireRel]
      >;
      births: Table<
        {
          id: string;
          breeding_event_id: string | null;
          dam_id: string;
          date: string;
          offspring_count: number;
          birth_weights: number[];
          complications: string | null;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          breeding_event_id?: string | null;
          dam_id: string;
          date?: string;
          offspring_count?: number;
          birth_weights?: number[];
          complications?: string | null;
          notes?: string | null;
        },
        Partial<{
          breeding_event_id: string | null;
          dam_id: string;
          date: string;
          offspring_count: number;
          birth_weights: number[];
          complications: string | null;
          notes: string | null;
        }>,
        [birthDamRel]
      >;
      feed_items: Table<
        {
          id: string;
          farm_id: string;
          name: string;
          type: string | null;
          quantity_on_hand: number;
          unit: string;
          low_stock_threshold: number | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          name: string;
          type?: string | null;
          quantity_on_hand?: number;
          unit?: string;
          low_stock_threshold?: number | null;
        }
      >;
      feed_logs: Table<
        {
          id: string;
          farm_id: string;
          feed_item_id: string;
          log_type: FeedLogType;
          quantity: number;
          date: string;
          animal_id: string | null;
          batch_id: string | null;
          group_name: string | null;
          cost: number | null;
          supplier: string | null;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          feed_item_id: string;
          log_type: FeedLogType;
          quantity: number;
          date?: string;
          animal_id?: string | null;
          batch_id?: string | null;
          group_name?: string | null;
          cost?: number | null;
          supplier?: string | null;
          notes?: string | null;
        },
        Partial<{
          feed_item_id: string;
          log_type: FeedLogType;
          quantity: number;
          date: string;
          animal_id: string | null;
          batch_id: string | null;
          group_name: string | null;
          cost: number | null;
          supplier: string | null;
          notes: string | null;
        }>,
        [feedLogItemRel, feedLogAnimalRel]
      >;
      equipment_items: Table<
        { id: string; farm_id: string; name: string; quantity: number; notes: string | null; created_at: string },
        { id?: string; farm_id: string; name: string; quantity?: number; notes?: string | null }
      >;
      financial_transactions: Table<
        {
          id: string;
          farm_id: string;
          txn_type: TxnType;
          category: string;
          amount: number;
          date: string;
          animal_id: string | null;
          description: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          txn_type: TxnType;
          category: string;
          amount: number;
          date?: string;
          animal_id?: string | null;
          description?: string | null;
        },
        Partial<{
          txn_type: TxnType;
          category: string;
          amount: number;
          date: string;
          animal_id: string | null;
          description: string | null;
        }>,
        [financeAnimalRel]
      >;
      reminders: Table<
        {
          id: string;
          farm_id: string;
          title: string;
          reminder_type: ReminderType;
          due_date: string;
          recurring: boolean;
          recurrence_interval_days: number | null;
          animal_id: string | null;
          batch_id: string | null;
          completed: boolean;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          farm_id: string;
          title: string;
          reminder_type?: ReminderType;
          due_date: string;
          recurring?: boolean;
          recurrence_interval_days?: number | null;
          animal_id?: string | null;
          batch_id?: string | null;
          completed?: boolean;
          notes?: string | null;
        },
        Partial<{
          title: string;
          reminder_type: ReminderType;
          due_date: string;
          recurring: boolean;
          recurrence_interval_days: number | null;
          animal_id: string | null;
          batch_id: string | null;
          completed: boolean;
          notes: string | null;
        }>,
        [reminderAnimalRel]
      >;
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
