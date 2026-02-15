"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface RevenueChartProps {
  data: {
    series: {
      x: number;
      y: number;
      sales_count: number;
      label: string;
    }[];
    interval: string;
    currency: string;
  } | null;
}

export function RevenueChart({ data }: RevenueChartProps) {
  const t = useTranslations("finance");
  const tCommon = useTranslations("common");
  // Handle empty or undefined data
  if (!data || !data.series || data.series.length === 0) {
    return (
      <Card className="bg-white p-4 border-none rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 
            className="font-semibold leading-[1.25] text-[#0d0d0d]" 
            style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '20px' }}
          >
            {t("statistic")}
          </h3>
        </div>
        <div className="h-[327px] flex items-center justify-center text-gray-500">
          {t("noRevenueData")}
        </div>
      </Card>
    );
  }

  const chartData = {
    labels: data.series.map((d) => d.label),
    datasets: [
      {
        label: tCommon("revenue"),
        data: data.series.map((d) => d.y),
        fill: true,
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, "rgba(255, 127, 36, 0.3)");
          gradient.addColorStop(1, "rgba(255, 127, 36, 0)");
          return gradient;
        },
        borderColor: "#FF7F24",
        borderWidth: 3,
        pointBackgroundColor: "#FF7F24",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#fff",
        titleColor: "#0d0d0d",
        bodyColor: "#0d0d0d",
        borderColor: "#FF7F24",
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        cornerRadius: 8,
        callbacks: {
          label: function (context: any) {
            const index = context.dataIndex;
            const value = context.parsed.y;
            const salesCount = data.series[index]?.sales_count || 0;
            return [
              `Revenue: ${data.currency} ${value.toLocaleString()}`,
              `Sales: ${salesCount}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: "#f3f4f6",
          drawBorder: false,
        },
        ticks: {
          color: "#666",
          font: {
            size: 12,
            family: "Montserrat, sans-serif",
          },
        },
      },
      y: {
        grid: {
          display: true,
          color: "#f3f4f6",
          drawBorder: false,
        },
        ticks: {
          color: "#666",
          font: {
            size: 12,
            family: "Montserrat, sans-serif",
          },
          callback: function (value: any) {
            return `$${value}`;
          },
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <Card className="bg-white p-3 sm:p-4 border-none rounded-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-3 sm:mb-4">
        <h3 
          className="font-semibold leading-[1.25] text-[#0d0d0d] text-lg sm:text-xl" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {t("statistic")}
        </h3>
      </div>
      <div className="h-[200px] sm:h-[327px]">
        <Line data={chartData} options={options} />
      </div>
    </Card>
  );
}
