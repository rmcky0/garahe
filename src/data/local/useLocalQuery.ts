import { useLiveQuery } from 'dexie-react-hooks';

const EMPTY_DEPENDENCIES: unknown[] = [];

export function useLocalQuery<T>(
  query: () => T | Promise<T>,
  dependencies: unknown[] = EMPTY_DEPENDENCIES
): T | undefined {
  return useLiveQuery(query, dependencies);
}
