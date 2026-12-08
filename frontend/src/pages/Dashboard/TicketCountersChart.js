import { useTheme } from "@material-ui/core";
import { lighten } from "@material-ui/core/styles";
import React, { useEffect, useState } from "react";
import { i18n } from "../../translate/i18n";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { getTimezoneOffset } from "../../helpers/getTimezoneOffset";
import { getISOStringWithTimezone } from "../../helpers/getISOStringWithTimezone";
import { prefersReducedMotion } from "../../theme/cssTokens";

function prepareChartData(emptyData, serie) {
  const ticketCreateData = JSON.parse(JSON.stringify(emptyData));
  serie.counters.forEach(item => {
    const date = new Date(item.time);
    const dateKey =
      serie.field === "day"
        ? getISOStringWithTimezone(date).split("T")[0]
        : getISOStringWithTimezone(date).split(".")[0];
    ticketCreateData[dateKey] = Number(item.counter);
  });
  return ticketCreateData;
}

export function TicketCountersChart({ ticketCounters }) {
  const now = new Date();
  const tz = getTimezoneOffset();
  const theme = useTheme();
  const t = (...params) => i18n.t(...params);

  const [chartData, setChartData] = useState([]);
  const animar = !prefersReducedMotion();
  const corCriados = theme.palette.primary.main;
  const corFechados = theme.isStardew
    ? theme.stardew.gold
    : lighten(theme.palette.primary.main, 0.55);

  useEffect(() => {
    if (!ticketCounters?.create?.field) return;

    const field = ticketCounters.create.field;
    const step = {
      twelve_hours: 720,
      six_hours: 360,
      three_hours: 180,
      hour: 60,
      timestamp: 30
    };

    const startDate = new Date(ticketCounters.create.start);
    const endDate = new Date(ticketCounters.create.end);

    if (endDate > now) {
      endDate.setTime(now.getTime());
    }
    const xAxisEmptyData = {};

    if (field === "day") {
      let currentDate = new Date(startDate);
      while (currentDate < endDate) {
        xAxisEmptyData[getISOStringWithTimezone(currentDate).split("T")[0]] = 0;
        currentDate.setDate(currentDate.getDate() + 1);
      }
    } else {
      let currentDate = new Date(startDate);
      while (currentDate < endDate) {
        xAxisEmptyData[getISOStringWithTimezone(currentDate).split(".")[0]] = 0;
        currentDate.setMinutes(currentDate.getMinutes() + step[field]);
      }
    }

    const createData = prepareChartData(xAxisEmptyData, ticketCounters.create);
    const closeData = prepareChartData(xAxisEmptyData, ticketCounters.close);

    const chartData = Object.keys(createData).map(key => ({
      time: key,
      created: createData[key] || 0,
      closed: closeData[key] || 0
    }));

    setChartData(chartData);
  }, [ticketCounters]);

  return (
    <React.Fragment>
      <div className="painel-grafico-topo">
        <h2>{t("dashboard.ticketsOnPeriod")}</h2>
        <ul className="painel-grafico-legenda">
          <li>
            <i style={{ background: corCriados }} aria-hidden="true" />
            {t("dashboard.ticketCountersLabels.created")}
          </li>
          <li>
            <i style={{ background: corFechados }} aria-hidden="true" />
            {t("dashboard.ticketCountersLabels.closed")}
          </li>
        </ul>
      </div>
      <div className="painel-grafico-conteudo">
        <ResponsiveContainer width="100%" height="100%" debounce={50}>
          <BarChart
            data={chartData}
            barSize={14}
            barGap={3}
            margin={{
              top: 16,
              right: 16,
              bottom: 0,
              left: 0
            }}
          >
            <XAxis
              dataKey={({ time }) => {
                if (time.includes("T")) {
                  // time already has timezone info from getISOStringWithTimezone, don't append tz again
                  const date = new Date(time);
                  if (
                    date.getDate() === now.getDate() &&
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                  ) {
                    return date.toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit"
                    });
                  }
                  if (
                    date.getDate() >= now.getDate() - 6 &&
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                  ) {
                    return date
                      .toLocaleDateString(undefined, {
                        weekday: "short",
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                      .replace(",", "");
                  }
                  if (date.getFullYear() === now.getFullYear()) {
                    return date
                      .toLocaleDateString(undefined, {
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                      .replace(",", "");
                  }
                  return date
                    .toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit"
                    })
                    .replace(",", "");
                } else {
                  // For day-only format, append timezone since it's just a date string
                  const date = new Date(`${time}T00:00:00${tz}`);
                  if (date.getFullYear() === now.getFullYear()) {
                    return date.toLocaleDateString(undefined, {
                      month: "short",
                      day: "2-digit"
                    });
                  }
                  return date.toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "2-digit"
                  });
                }
              }}
              tickLine={false}
              axisLine={{ stroke: theme.palette.divider }}
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 10 }}
              minTickGap={8}
            />
            <YAxis
              type="number"
              allowDecimals={false}
              stroke={theme.palette.text.secondary}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              width={32}
            />
            <CartesianGrid vertical={false} stroke={theme.palette.divider} />
            <Tooltip
              content={
                <CustomTooltip i18nBase="dashboard.ticketCountersLabels" />
              }
              cursor={{ fill: theme.palette.action.hover }}
            />
            <Bar
              radius={theme.isStardew ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              dataKey="created"
              stroke={theme.isStardew ? corCriados : undefined}
              strokeWidth={theme.isStardew ? 2 : 0}
              fill={corCriados}
              isAnimationActive={animar}
            />
            <Bar
              radius={theme.isStardew ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              dataKey="closed"
              stroke={theme.isStardew ? theme.stardew.border : undefined}
              strokeWidth={theme.isStardew ? 2 : 0}
              fill={corFechados}
              isAnimationActive={animar}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </React.Fragment>
  );
}
