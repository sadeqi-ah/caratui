"use client"

import { LineChart } from "@/registry/carat/ui/line-chart"

const balance = [
  1188, 1170, 1182, 1205, 1198, 1160, 1142, 1150, 1185, 1212, 1206, 1190, 1178,
  1196, 1230, 1252, 1244, 1226, 1232, 1262, 1258, 1241, 1270, 1284.5,
].map((value, i) => ({ label: `${i + 1} Dec`, value }))

const formatMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format

export default function LineChartExample() {
  return (
    <LineChart
      area
      label="Balance in December"
      className="w-full max-w-2xl"
      data={balance}
      formatValue={formatMoney}
    />
  )
}
