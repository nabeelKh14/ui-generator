export interface ChartMarker {
  type: "CHART";
  chartType: "line" | "bar" | "area";
  data: string;
  label: string;
  position: number;
}

export interface PieMarker {
  type: "PIE";
  data: string;
  label: string;
  position: number;
}

export interface ScatterMarker {
  type: "SCATTER";
  data: string;
  label: string;
  position: number;
}

export interface RangeMarker {
  type: "RANGE";
  data: string;
  label: string;
  caveat?: string;
  position: number;
}

export interface StatMarker {
  type: "STAT";
  value: string;
  label: string;
  change?: string;
  position: number;
}

export interface TimelineMarker {
  type: "TIMELINE";
  events: Array<{ date: string; label: string }>;
  position: number;
}

export interface CompareMarker {
  type: "COMPARE";
  optionA: string;
  optionB: string;
  data: string;
  position: number;
}

export interface MapMarker {
  type: "MAP";
  regions: string[];
  highlight: string;
  position: number;
}

export type VisualMarker = ChartMarker | PieMarker | ScatterMarker | RangeMarker | StatMarker | TimelineMarker | CompareMarker | MapMarker;

export function parseVisualMarkers(script: string): VisualMarker[] {
  const markers: VisualMarker[] = [];

  const chartRegex = /\[CHART\s+type="(\w+)"\s+data="([^"]+)"\s+label="([^"]+)"\]/g;
  let match;
  while ((match = chartRegex.exec(script)) !== null) {
    markers.push({
      type: "CHART",
      chartType: match[1] as "line" | "bar" | "area",
      data: match[2],
      label: match[3],
      position: match.index,
    });
  }

  const pieRegex = /\[PIE\s+data="([^"]+)"\s+label="([^"]+)"\]/g;
  while ((match = pieRegex.exec(script)) !== null) {
    markers.push({
      type: "PIE",
      data: match[1],
      label: match[2],
      position: match.index,
    });
  }

  const scatterRegex = /\[SCATTER\s+data="([^"]+)"\s+label="([^"]+)"\]/g;
  while ((match = scatterRegex.exec(script)) !== null) {
    markers.push({
      type: "SCATTER",
      data: match[1],
      label: match[2],
      position: match.index,
    });
  }

  const rangeRegex = /\[RANGE\s+data="([^"]+)"\s+label="([^"]+)"(?:\s+caveat="([^"]+)")?\]/g;
  while ((match = rangeRegex.exec(script)) !== null) {
    markers.push({
      type: "RANGE",
      data: match[1],
      label: match[2],
      caveat: match[3],
      position: match.index,
    });
  }

  const statRegex = /\[STAT\s+value="([^"]+)"\s+label="([^"]+)"(?:\s+change="([^"]+)")?\]/g;
  while ((match = statRegex.exec(script)) !== null) {
    markers.push({
      type: "STAT",
      value: match[1],
      label: match[2],
      change: match[3],
      position: match.index,
    });
  }

  const timelineRegex = /\[TIMELINE\s+events="([^"]+)"\]/g;
  while ((match = timelineRegex.exec(script)) !== null) {
    const events = match[1].split(",").map((e) => {
      const [date, ...labelParts] = e.split(":");
      return { date, label: labelParts.join(":") };
    });
    markers.push({
      type: "TIMELINE",
      events,
      position: match.index,
    });
  }

  const compareRegex = /\[COMPARE\s+A="([^"]+)"\s+B="([^"]+)"\s+data="([^"]+)"\]/g;
  while ((match = compareRegex.exec(script)) !== null) {
    markers.push({
      type: "COMPARE",
      optionA: match[1],
      optionB: match[2],
      data: match[3],
      position: match.index,
    });
  }

  const mapRegex = /\[MAP\s+regions="([^"]+)"\s+highlight="([^"]+)"\]/g;
  while ((match = mapRegex.exec(script)) !== null) {
    markers.push({
      type: "MAP",
      regions: match[1].split(","),
      highlight: match[2],
      position: match.index,
    });
  }

  return markers.sort((a, b) => a.position - b.position);
}

export function stripVisualMarkers(script: string): string {
  return script
    .replace(/\[CHART[^\]]+\]/g, "")
    .replace(/\[PIE[^\]]+\]/g, "")
    .replace(/\[SCATTER[^\]]+\]/g, "")
    .replace(/\[RANGE[^\]]+\]/g, "")
    .replace(/\[STAT[^\]]+\]/g, "")
    .replace(/\[TIMELINE[^\]]+\]/g, "")
    .replace(/\[COMPARE[^\]]+\]/g, "")
    .replace(/\[MAP[^\]]+\]/g, "")
    .replace(/\n\s*\n/g, "\n")
    .trim();
}
