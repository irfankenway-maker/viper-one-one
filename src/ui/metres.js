// A distance to a target as the pilot reads it: whole metres in steps of ten (a last digit that runs is only noise), no unit
export const metres = (d) => String(Math.round(d / 10) * 10);
