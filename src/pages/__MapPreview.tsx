import MindMapCanvas from "@/components/mindmap/MindMapCanvas";
const demo = { label: "Ratio Analysis", detail: "Overview", children: [
  { label: "Liquidity Ratios", detail: "Short term solvency", children: [{ label: "Current Ratio", detail: "CA / CL", children: [] }, { label: "Quick Ratio", detail: "Acid test", children: [] }] },
  { label: "Solvency Ratios", detail: "Long term", children: [{ label: "Debt Equity Ratio", detail: "Debt / Equity", children: [] }] },
  { label: "Profitability Ratios", detail: "Earnings", children: [{ label: "Net Profit Ratio", detail: "NP / Sales", children: [] }, { label: "Return on Investment", detail: "ROI", children: [] }] },
  { label: "Activity Ratios", detail: "Efficiency", children: [{ label: "Inventory Turnover", detail: "COGS / Avg stock", children: [] }] },
]};
export default function MapPreview() { return <div className="h-dvh"><MindMapCanvas root={demo} /></div>; }
