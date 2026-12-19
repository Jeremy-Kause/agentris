import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { formatCompactRupiah, formatRupiah } from '@/utils/formatRupiah'

const CHART_CONFIG = {
  pemasukan: {
    label: 'Pemasukan',
    color: 'var(--dashboard-in)',
  },
  pengeluaran: {
    label: 'Pengeluaran',
    color: 'var(--dashboard-out-mark)',
  },
}

function makeEndDotRenderer(lastLiveIndex, color) {
  return function EndDot(props) {
    const { cx, cy, index, value } = props
    if (index !== lastLiveIndex || value === null || value === undefined) {
      return null
    }
    return (
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill={color}
        stroke="var(--card)"
        strokeWidth={2}
      />
    )
  }
}

function RevenueLineChart({ data = [], onSelectPoint }) {
  let lastLiveIndex = -1
  data.forEach((point, index) => {
    if (point.pemasukan !== null || point.pengeluaran !== null) {
      lastLiveIndex = index
    }
  })

  return (
    <ChartContainer
      config={CHART_CONFIG}
      className="aspect-auto h-[240px] w-full sm:h-[280px]"
    >
      <LineChart
        accessibilityLayer
        data={data}
        margin={{ top: 14, right: 12, left: 0, bottom: 0 }}
        onClick={(state) => {
          const payload = state?.activePayload?.[0]?.payload
          if (payload) onSelectPoint?.(payload)
        }}
      >
        <CartesianGrid vertical={false} stroke="var(--dashboard-divider)" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={{ stroke: 'var(--dashboard-axis)' }}
          tickMargin={8}
          minTickGap={24}
          tick={{ fill: 'var(--muted-foreground)', fontSize: 12.5 }}
        />
        <YAxis
          width={48}
          tickLine={false}
          axisLine={false}
          domain={[0, 'auto']}
          tickFormatter={formatCompactRupiah}
          tick={{ fill: 'var(--muted-foreground)', fontSize: 12.5 }}
        />
        <ChartTooltip
          cursor={{ stroke: 'var(--dashboard-axis)', strokeWidth: 1 }}
          content={
            <ChartTooltipContent
              indicator="line"
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullDate ?? ''
              }
              formatter={(value, name, item) => (
                <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-0.5 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-muted-foreground">
                      {CHART_CONFIG[name]?.label ?? name}
                    </span>
                  </div>
                  <span className="font-semibold text-foreground tabular-nums">
                    {value === null ? '—' : formatRupiah(value)}
                  </span>
                </div>
              )}
            />
          }
        />
        <Line
          dataKey="pemasukan"
          type="linear"
          stroke="var(--color-pemasukan)"
          strokeWidth={2}
          connectNulls={false}
          dot={makeEndDotRenderer(lastLiveIndex, 'var(--color-pemasukan)')}
          activeDot={{ r: 5, stroke: 'var(--card)', strokeWidth: 2 }}
        />
        <Line
          dataKey="pengeluaran"
          type="linear"
          stroke="var(--color-pengeluaran)"
          strokeWidth={2}
          connectNulls={false}
          dot={makeEndDotRenderer(lastLiveIndex, 'var(--color-pengeluaran)')}
          activeDot={{ r: 5, stroke: 'var(--card)', strokeWidth: 2 }}
        />
      </LineChart>
    </ChartContainer>
  )
}

export default RevenueLineChart
