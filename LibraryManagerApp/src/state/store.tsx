import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  ReactNode,
  Dispatch,
} from 'react';
import type { AuthData, Book, Author, Filter } from '../types';

/** Global app state via Context API + useReducer. Read slices through selector hooks. */

export interface AppState {
  auth: AuthData | null;
  books: Book[];
  authors: Author[];
  filter: Filter;
  hydrated: boolean;
}

const initialState: AppState = {
  auth: null,
  books: [],
  authors: [],
  filter: { status: 'all', query: '' },
  hydrated: false,
};

export type Action =
  | { type: 'HYDRATE'; payload: Partial<AppState> }
  | { type: 'SET_AUTH'; payload: AuthData }
  | { type: 'CLEAR_AUTH' }
  | { type: 'SET_BOOKS'; payload: Book[] }
  | { type: 'ADD_BOOK'; payload: Book }
  | { type: 'UPDATE_BOOK'; payload: Book }
  | { type: 'REMOVE_BOOK'; payload: string }
  | { type: 'SET_AUTHORS'; payload: Author[] }
  | { type: 'SET_FILTER'; payload: Partial<Filter> };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload, hydrated: true };
    case 'SET_AUTH':
      return { ...state, auth: action.payload };
    case 'CLEAR_AUTH':
      return { ...state, auth: null, books: [], authors: [] };
    case 'SET_BOOKS':
      return { ...state, books: action.payload };
    case 'ADD_BOOK':
      return { ...state, books: [action.payload, ...state.books] };
    case 'UPDATE_BOOK':
      return {
        ...state,
        books: state.books.map((b) =>
          String(b.id) === String(action.payload.id) ? { ...b, ...action.payload } : b
        ),
      };
    case 'REMOVE_BOOK':
      return { ...state, books: state.books.filter((b) => String(b.id) !== String(action.payload)) };
    case 'SET_AUTHORS':
      return { ...state, authors: action.payload };
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.payload } };
    default:
      return state;
  }
}

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateValue = useMemo(() => state, [state]);
  return (
    <StateContext.Provider value={stateValue}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState(): AppState {
  const ctx = useContext(StateContext);
  if (ctx === null) throw new Error('useAppState must be used within AppProvider');
  return ctx;
}

export function useAppDispatch(): Dispatch<Action> {
  const ctx = useContext(DispatchContext);
  if (ctx === null) throw new Error('useAppDispatch must be used within AppProvider');
  return ctx;
}

// Selector hooks
export const useAuthState = (): AuthData | null => useAppState().auth;
export const useBooks = (): Book[] => useAppState().books;
export const useAuthors = (): Author[] => useAppState().authors;
export const useFilter = (): Filter => useAppState().filter;
export const useHydrated = (): boolean => useAppState().hydrated;

export function useBookById(id: string): Book | null {
  const books = useBooks();
  return books.find((b) => String(b.id) === String(id)) ?? null;
}
