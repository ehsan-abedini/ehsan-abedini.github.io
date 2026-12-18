import type { ClassifiedWard } from '../types';

/** Exact input-coordinate equality, never rounded/display or pixel equality. */
export function publicationGroups(wards: ClassifiedWard[]) {
  const groups: { bor: number; bto: number; members: { code: string; ward: ClassifiedWard }[] }[] = [];
  wards.forEach((ward, index) => {
    const member = { code: `U${String(index + 1).padStart(2, '0')}`, ward };
    const group = groups.find(g => g.bor === ward.bor && g.bto === ward.bto);
    if (group) group.members.push(member);
    else groups.push({ bor: ward.bor, bto: ward.bto, members: [member] });
  });
  return groups;
}

/** Ordered gutter labels: point coordinates themselves are never displaced. */
export function publicationLabelY(targets: number[], top: number, bottom: number, minimumGap = 24) {
  if (!targets.length) return [];
  const step = targets.length === 1 ? 0 : Math.min(minimumGap, (bottom - top) / (targets.length - 1));
  const positions = targets.map((target, i) => Math.max(target, top + i * step));
  for (let i = 1; i < positions.length; i++) positions[i] = Math.max(positions[i], positions[i - 1] + step);
  if (positions[positions.length - 1] > bottom) {
    positions[positions.length - 1] = bottom;
    for (let i = positions.length - 2; i >= 0; i--) positions[i] = Math.min(positions[i], positions[i + 1] - step);
  }
  return positions.map(value => Math.max(top, Math.min(bottom, value)));
}
