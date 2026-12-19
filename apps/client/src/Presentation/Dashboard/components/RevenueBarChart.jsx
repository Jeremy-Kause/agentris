import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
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

function renderBusiestLabel(props) {
  const { x, y, width, value } = props
  if (!value) return null
  return (
    <text
      x={Number(x) + Number(width) / 2}
      y={Number(y) - 6}
      textAnchor="middle"
      fill="var(--muted-foreground)"
      fontSize={12}
      fontWeight={600}
    >
      {value}
    </text>
  )
}

function RevenueBarChart({ data = [], onSelectPoint }) {
  return (
    <ChartContainer
      config={CHART_CONFIG}
      className="aspect-auto h-[240px] w-full sm:h-[280px]"
    >
      <BarChart
        accessibilityLayer
        data={data}
        barGap={2}
        margin={{ top: 22, right: 8, left: 0, bottom: 0 }}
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
          cursor={{ fill: 'var(--background)', opacity: 0.7 }}
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullDate ?? ''
              }
              formatter={(value, name, item) => (
                <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="size-2.5 shrink-0 rounded-[3px]"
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
        <Bar
          dataKey="pemasukan"
          fill="var(--color-pemasukan)"
          radius={[4, 4, 0, 0]}
          maxBarSize={20}
          className="cursor-pointer"
        >
          <LabelList dataKey="busiestLabel" content={renderBusiestLabel} />
        </Bar>
        <Bar
          dataKey="pengeluaran"
          fill="var(--color-pengeluaran)"
          radius={[4, 4, 0, 0]}
          maxBarSize={20}
          className="cursor-pointer"
        />
      </BarChart>
    </ChartContainer>
  )
}

export default RevenueBarChart
