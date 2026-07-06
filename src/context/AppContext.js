import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loadAppData, saveAppData } from '../storage/storage';
import { makeDefaultData, makeDefaultGlasses } from '../data/defaults';
import { makeId } from '../utils/ids';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [appData, setAppData] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadAppData()
      .then((data) => {
        if (alive) {
          setAppData(data);
          setReady(true);
        }
      })
      .catch(() => {
        if (alive) {
          setAppData(makeDefaultData());
          setReady(true);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  // Single mutation helper: update state safely and persist.
  const mutate = useCallback((updater) => {
    setAppData((prev) => {
      const base = prev ?? makeDefaultData();
      let next = base;
      try {
        next = updater(base) ?? base;
      } catch (e) {
        next = base;
      }
      saveAppData(next);
      return next;
    });
  }, []);

  const addEntry = useCallback(
    ({ date, time, amountMl, glass, source, label }) => {
      const now = new Date().toISOString();
      const amount = Math.max(1, Math.round(Number(amountMl) || 0));
      const glassVolume = Number(glass?.volumeMl);
      mutate((d) => ({
        ...d,
        entries: [
          ...(d.entries ?? []),
          {
            id: makeId('entry'),
            date: typeof date === 'string' ? date : '',
            time: typeof time === 'string' ? time : '00:00',
            amountMl: amount,
            glassId: typeof glass?.id === 'string' ? glass.id : '',
            glassNameSnapshot:
              typeof glass?.name === 'string' && glass.name
                ? glass.name
                : 'Custom amount',
            glassVolumeMlSnapshot:
              Number.isFinite(glassVolume) && glassVolume > 0
                ? Math.round(glassVolume)
                : amount,
            source: source === 'glass' ? 'glass' : 'custom',
            label: typeof label === 'string' ? label.trim() : '',
            createdAt: now,
            updatedAt: now,
          },
        ],
      }));
    },
    [mutate]
  );

  const updateEntry = useCallback(
    (entryId, patch) => {
      const now = new Date().toISOString();
      mutate((d) => ({
        ...d,
        entries: (d.entries ?? []).map((entry) =>
          entry?.id === entryId ? { ...entry, ...patch, updatedAt: now } : entry
        ),
      }));
    },
    [mutate]
  );

  const deleteEntry = useCallback(
    (entryId) => {
      mutate((d) => ({
        ...d,
        entries: (d.entries ?? []).filter((entry) => entry?.id !== entryId),
      }));
    },
    [mutate]
  );

  const resetDay = useCallback(
    (date) => {
      mutate((d) => ({
        ...d,
        entries: (d.entries ?? []).filter((entry) => entry?.date !== date),
      }));
    },
    [mutate]
  );

  const addGlass = useCallback(
    ({ name, volumeMl, favorite }) => {
      const now = new Date().toISOString();
      mutate((d) => ({
        ...d,
        glasses: [
          ...(d.glasses ?? []),
          {
            id: makeId('glass'),
            name: typeof name === 'string' && name.trim() ? name.trim() : 'Glass',
            volumeMl: Math.max(1, Math.round(Number(volumeMl) || 0)),
            colorKey: 'teal',
            favorite: favorite === true,
            custom: true,
            createdAt: now,
            updatedAt: now,
          },
        ],
      }));
    },
    [mutate]
  );

  const updateGlass = useCallback(
    (glassId, patch) => {
      const now = new Date().toISOString();
      mutate((d) => ({
        ...d,
        glasses: (d.glasses ?? []).map((glass) =>
          glass?.id === glassId ? { ...glass, ...patch, updatedAt: now } : glass
        ),
      }));
    },
    [mutate]
  );

  const deleteGlass = useCallback(
    (glassId) => {
      mutate((d) => ({
        ...d,
        glasses: (d.glasses ?? []).filter((glass) => glass?.id !== glassId),
      }));
    },
    [mutate]
  );

  const resetDefaultGlasses = useCallback(() => {
    mutate((d) => ({
      ...d,
      glasses: [
        ...makeDefaultGlasses(),
        ...(d.glasses ?? []).filter((glass) => glass?.custom === true),
      ],
    }));
  }, [mutate]);

  const updateSettings = useCallback(
    (patch) => {
      mutate((d) => ({
        ...d,
        settings: { ...(d.settings ?? {}), ...patch },
      }));
    },
    [mutate]
  );

  const updateReminders = useCallback(
    (patch) => {
      mutate((d) => ({
        ...d,
        settings: {
          ...(d.settings ?? {}),
          reminders: { ...(d.settings?.reminders ?? {}), ...patch },
        },
      }));
    },
    [mutate]
  );

  const deleteAllEntries = useCallback(() => {
    mutate((d) => ({ ...d, entries: [] }));
  }, [mutate]);

  const resetAllData = useCallback(() => {
    const fresh = makeDefaultData();
    setAppData(fresh);
    saveAppData(fresh);
  }, []);

  const value = useMemo(
    () => ({
      appData: appData ?? makeDefaultData(),
      ready,
      addEntry,
      updateEntry,
      deleteEntry,
      resetDay,
      addGlass,
      updateGlass,
      deleteGlass,
      resetDefaultGlasses,
      updateSettings,
      updateReminders,
      deleteAllEntries,
      resetAllData,
    }),
    [
      appData,
      ready,
      addEntry,
      updateEntry,
      deleteEntry,
      resetDay,
      addGlass,
      updateGlass,
      deleteGlass,
      resetDefaultGlasses,
      updateSettings,
      updateReminders,
      deleteAllEntries,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
