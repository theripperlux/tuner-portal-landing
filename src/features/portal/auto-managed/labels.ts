/** Display order of the vehicle types the backend prices. */
export const VEHICLE_ORDER = ["CAR", "MOTORCYCLE", "TRUCK-BUS", "AGRICULTURE", "CONSTRUCTION"];

/** Display order of the solution categories (DTC is the DTC-only job, priced apart). */
export const CATEGORY_ORDER = ["TUNING", "DEACTIVATION", "MISCLE"];

export function sortBy(order: string[], values: Iterable<string>): string[] {
  const rank = (v: string) => {
    const i = order.indexOf(v.toUpperCase());
    return i === -1 ? order.length : i;
  };
  return [...new Set(values)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

type Translator = { (key: string): string; has(key: string): boolean };

/** Translated vehicle / category name, the raw value when unknown. */
export function labelOf(t: Translator, group: "vehicles" | "categories", value: string): string {
  const key = `${group}.${value.toUpperCase()}`;
  return t.has(key) ? t(key) : value;
}
