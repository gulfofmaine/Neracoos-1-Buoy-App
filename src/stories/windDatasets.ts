/**
 * Build wind `DataTimeSeries` datasets from a platform fixture's wind readings,
 * in the shape the ERDDAP loaders would provide to `DisplayWindCard`.
 */
import { PlatformFeature, PlatformTimeSeries } from "Features/ERDDAP/types"
import { pickWindTimeSeries } from "Features/ERDDAP/utils/wind"
import { DataTimeSeries } from "Shared/timeSeries"

/**
 * @param platform Platform fixture to take wind time series from
 * @param since Optional earliest reading to include (the live app only loads the last 12 hours)
 */
export function windDatasets(platform: PlatformFeature, since?: Date): DataTimeSeries[] {
  const { timeSeries } = pickWindTimeSeries(platform)

  return timeSeries.map((ts) => ({
    name: ts.variable,
    // The fixture readings carry their own time series, which the type doesn't describe
    timeSeries: (ts as PlatformTimeSeries & { readings: { time: string; reading: number }[] }).readings
      .map((r) => ({ time: new Date(r.time), reading: r.reading }))
      .filter((r) => (since ? r.time >= since : true)),
    unit: ts.data_type.units,
    displayName: null,
    type: "Observation",
  }))
}
