import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { mockDb } from '../lib/mockDb';

export const useSupabaseQuery = () => {
  const { isMockMode } = useAuth();

  // 1. SELECT Query Handler
  const selectRecords = async <T>(
    table: string,
    filters?: { column: string; value: any }[]
  ): Promise<{ data: T[]; error: string | null }> => {
    try {
      if (isMockMode) {
        let { data, error } = await mockDb.select<T>(table);
        if (error) throw new Error(error);

        // Apply basic mock filtering
        if (filters && filters.length > 0) {
          data = data.filter((record: any) =>
            filters.every((filter) => record[filter.column] === filter.value)
          );
        }

        return { data, error: null };
      } else {
        let query = supabase.from(table).select('*');

        if (filters && filters.length > 0) {
          filters.forEach((filter) => {
            query = query.eq(filter.column, filter.value);
          });
        }

        const { data, error } = await query;
        if (error) throw error;

        return { data: data as T[], error: null };
      }
    } catch (err: any) {
      console.error(`[DB Select Error - ${table.toUpperCase()}]:`, err.message);
      return { data: [], error: err.message };
    }
  };

  // 2. INSERT Mutation Handler
  const insertRecord = async <T extends { id?: string }>(
    table: string,
    payload: any
  ): Promise<{ data: T | null; error: string | null }> => {
    try {
      if (isMockMode) {
        const { data, error } = await mockDb.insert<T>(table, payload);
        if (error) throw new Error(error);
        return { data, error: null };
      } else {
        const { data, error } = await supabase
          .from(table)
          .insert(payload)
          .select()
          .single();

        if (error) throw error;
        return { data: data as T, error: null };
      }
    } catch (err: any) {
      console.error(`[DB Insert Error - ${table.toUpperCase()}]:`, err.message);
      return { data: null, error: err.message };
    }
  };

  // 3. UPDATE Mutation Handler
  const updateRecord = async <T extends { id?: string }>(
    table: string,
    id: string,
    payload: any
  ): Promise<{ data: T | null; error: string | null }> => {
    try {
      if (isMockMode) {
        const { data, error } = await mockDb.update<T>(table, id, payload);
        if (error) throw new Error(error);
        return { data, error: null };
      } else {
        const { data, error } = await supabase
          .from(table)
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        return { data: data as T, error: null };
      }
    } catch (err: any) {
      console.error(`[DB Update Error - ${table.toUpperCase()}]:`, err.message);
      return { data: null, error: err.message };
    }
  };

  // 4. DELETE Mutation Handler
  const deleteRecord = async (
    table: string,
    id: string
  ): Promise<{ success: boolean; error: string | null }> => {
    try {
      if (isMockMode) {
        const { success, error } = await mockDb.delete(table, id);
        if (error) throw new Error(error);
        return { success, error: null };
      } else {
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (error) throw error;
        return { success: true, error: null };
      }
    } catch (err: any) {
      console.error(`[DB Delete Error - ${table.toUpperCase()}]:`, err.message);
      return { success: false, error: err.message };
    }
  };

  const logSystemAction = (description: string) => {
    try {
      const logsRaw = localStorage.getItem('eldercare_audit_logs') || '[]';
      const logs = JSON.parse(logsRaw);
      const newLog = {
        id: 'audit_' + Math.random().toString(36).substring(2, 9),
        description,
        timestamp: new Date().toISOString()
      };
      logs.unshift(newLog);
      localStorage.setItem('eldercare_audit_logs', JSON.stringify(logs.slice(0, 50)));
    } catch (e) {
      console.error('Audit logging failed:', e);
    }
  };

  return {
    selectRecords,
    insertRecord,
    updateRecord,
    deleteRecord,
    logSystemAction,
  };
};
export default useSupabaseQuery;
