// src/utils/insights.js
export function generateInsights(dashboardData) {
  const insights = [];

  dashboardData.datasets.forEach((ds) => {
    const values = ds.data;
    if (values.length < 2) return;

    const diff = values[values.length - 1] - values[0];

    if (diff > 0) {
      insights.push(`📈 ${ds.label} has increased by ${diff.toFixed(1)}.`);
    } else if (diff < 0) {
      insights.push(`📉 ${ds.label} has decreased by ${Math.abs(diff).toFixed(1)}.`);
    } else {
      insights.push(`➖ ${ds.label} has remained stable.`);
    }
  });

  return insights;
}
