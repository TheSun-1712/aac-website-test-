// src/hooks/useDatabase.js - Database hook to replace localStorage
import { useState, useEffect, useCallback, useRef } from 'react';

const API_BASE = '/api/data';
const EMPTY_INITIAL_DATA = [];

export const useDatabase = (tableName, initialData = EMPTY_INITIAL_DATA) => {
  const cacheKey = `aac_neon_v1_${tableName}`;
  const initialDataRef = useRef(initialData);
  initialDataRef.current = initialData;
  const hasInitial = Boolean(initialData && initialData.length > 0);
  const hasDataRef = useRef(hasInitial);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Always initialize identically on SSR and first client pass to prevent React hydration mismatches
  const [data, setData] = useState(() =>
    hasInitial ? initialData : EMPTY_INITIAL_DATA
  );
  const [loading, setLoading] = useState(() => !hasInitial);
  const [error, setError] = useState(null);

  // Hydrate from sessionStorage once per tableName/cacheKey (never re-run on unstable default [])
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasDataRef.current && initialDataRef.current && initialDataRef.current.length > 0) {
      return;
    }
    try {
      sessionStorage.removeItem(`aac_cache_${tableName}`);
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          hasDataRef.current = true;
          setData(parsed);
          setLoading(false);
        }
      }
    } catch (e) {}
  }, [tableName, cacheKey]);

  // Fetch data from database
  const fetchData = useCallback(async () => {
    try {
      if (!hasDataRef.current && mountedRef.current) setLoading(true);
      const response = await fetch(`${API_BASE}/${tableName}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch ${tableName}: ${response.statusText}`);
      }

      const result = await response.json();
      const items = result.data || [];
      if (!mountedRef.current) return;
      hasDataRef.current = items.length > 0;
      setData(items);
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(items));
        } catch (e) {}
      }
      setError(null);
    } catch (err) {
      console.error(`Error fetching ${tableName}:`, err);
      if (mountedRef.current) setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [tableName, cacheKey]);

  // Load data on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Add new item
  const addItem = async (item) => {
    try {
      const response = await fetch(`${API_BASE}/${tableName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });

      if (!response.ok) {
        throw new Error(`Failed to add ${tableName} item: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Update local state
      setData(prevData => [...prevData, result.data]);
      return result.data;
    } catch (err) {
      console.error(`Error adding ${tableName} item:`, err);
      throw err;
    }
  };

  // Update existing item
  const updateItem = async (id, updatedItem) => {
    try {
      const response = await fetch(`${API_BASE}/${tableName}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedItem),
      });

      if (!response.ok) {
        throw new Error(`Failed to update ${tableName} item: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Update local state
      setData(prevData => 
        prevData.map(item => 
          (item.id === id || item._id === id) ? result.data : item
        )
      );
      return result.data;
    } catch (err) {
      console.error(`Error updating ${tableName} item:`, err);
      throw err;
    }
  };

  // Delete item
  const deleteItem = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/${tableName}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete ${tableName} item: ${response.statusText}`);
      }

      // Update local state
      setData(prevData => 
        prevData.filter(item => item.id !== id && item._id !== id)
      );
      return true;
    } catch (err) {
      console.error(`Error deleting ${tableName} item:`, err);
      throw err;
    }
  };

  // Get item by ID
  const getItemById = useCallback(
    (id) => data.find((item) => item.id === id || item._id === id),
    [data]
  );

  // Refresh data
  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
    refresh,
  };
};