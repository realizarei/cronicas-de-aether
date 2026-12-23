import { useStore } from 'zustand';
import { forDevice } from '@/core/text/forDevice';
import { touchStore } from '@/shared/stores/touchStore';

export const useTouch = () => useStore(touchStore, ({ active }) => active);

/** O texto com os controles do aparelho em que a pessoa está jogando. */
export function useDeviceText(text: string): string {
  return forDevice(text, useTouch());
}
