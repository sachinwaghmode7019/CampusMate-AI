import { useCallback, useEffect, useState } from 'react';
import { getCollectionData, getCollegeSettings } from '../services/storageService';

/**
 * Loads one or more collections plus optional college settings,
 * automatically refreshing on local mutations.
 */
export function useCampusData(collectionNames = [], includeSettings = false) {
  const [data, setData] = useState({});
  const [settings, setSettings] = useState({ requiredAttendancePct: 75, collegeName: 'CampusMate Institute of Technology' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const key = collectionNames.join(',');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const names = key ? key.split(',') : [];
      const results = await Promise.all(names.map((name) => getCollectionData(name)));
      const mapped = {};
      names.forEach((name, idx) => {
        mapped[name] = results[idx];
      });
      setData(mapped);
      if (includeSettings) {
        const cfg = await getCollegeSettings();
        setSettings(cfg);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [key, includeSettings]);

  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener('campusmate:db-updated', handler);
    return () => window.removeEventListener('campusmate:db-updated', handler);
  }, [load]);

  return { data, settings, loading, error, refresh: load };
}
