import { getCurrentInstance } from "vue";

let _counter = 0;

export function useId(prefix = "wtw"): string {
  const instance = getCurrentInstance();
  const uid = instance ? instance.uid : ++_counter;
  return `${prefix}-${uid}`;
}
