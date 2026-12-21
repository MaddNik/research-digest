/**
 * Today's date (YYYY-MM-DD) as the shell read it once with `todayIso()`. Pages read it with `useToday()`
 * and pass it on (ListSection `today`, `pageItems`); nothing below the shell reads the clock.
 */
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

export const TodayContext = createContext<string>('');

export const useToday = (): string => useContext(TodayContext);
