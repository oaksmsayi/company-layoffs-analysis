import { QueryOption } from './types.ts';

/**
 * Authoritative query configuration for Company Layoffs Query App.
 * Closed, complete, and authoritative configuration for the application.
 */
export const queryOptions: QueryOption[] = [
  {
    "questionNumber": 1,
    "question": "How many employees were laid off in total, and how many layoff events are recorded?",
    "description": "Calculates the total number of recorded layoff events and the total number of employees laid off.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-overall-scale-api",
    "displayType": "table",
    "chartType": null,
    "chartTitle": null,
    "xField": null,
    "yField": null,
    "seriesField": null
  },
  {
    "questionNumber": 2,
    "question": "How many employees were laid off each year, and how have layoffs changed over time?",
    "description": "Shows the total number of employees laid off and the number of layoff events for each year.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-time-trend-api",
    "displayType": "line_chart",
    "chartType": "line",
    "chartTitle": "Layoffs Over Time",
    "xField": "year",
    "yField": "total_employees_laid_off",
    "seriesField": null
  },
  {
    "questionNumber": 3,
    "question": "Which industries had the highest total number of employees laid off?",
    "description": "Ranks industries by the total number of employees laid off and shows the top 10 industries.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-industry-comparison-api",
    "displayType": "bar_chart",
    "chartType": "bar",
    "chartTitle": "Total Employees Laid Off by Industry",
    "xField": "industry",
    "yField": "total_employees_laid_off",
    "seriesField": null
  },
  {
    "questionNumber": 4,
    "question": "Which countries had the highest total number of employees laid off?",
    "description": "Ranks countries by the total number of employees laid off and shows the top 10 countries.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-geographic-comparison-api",
    "displayType": "bar_chart",
    "chartType": "bar",
    "chartTitle": "Total Employees Laid Off by Country",
    "xField": "country",
    "yField": "total_employees_laid_off",
    "seriesField": null
  },
  {
    "questionNumber": 5,
    "question": "Which companies had the largest individual layoff events?",
    "description": "Ranks individual layoff events by the number of employees laid off and shows the top 10 events.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-company-ranking-api",
    "displayType": "table",
    "chartType": null,
    "chartTitle": null,
    "xField": null,
    "yField": null,
    "seriesField": null
  },
  {
    "questionNumber": 6,
    "question": "How were layoff events distributed across different levels of workforce reduction?",
    "description": "Groups layoff events according to the percentage of employees laid off.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-severity-api",
    "displayType": "bar_chart",
    "chartType": "bar",
    "chartTitle": "Layoff Events by Workforce Reduction",
    "xField": "layoff_severity",
    "yField": "layoff_events",
    "seriesField": null
  },
  {
    "questionNumber": 7,
    "question": "Which industries had the highest proportion of layoff events where 50% or more of the workforce was laid off?",
    "description": "Compares industries based on the percentage of layoff events involving a workforce reduction of 50% or more.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-industry-severity-api",
    "displayType": "bar_chart",
    "chartType": "bar",
    "chartTitle": "Severe Layoff Events by Industry",
    "xField": "industry",
    "yField": "severe_layoff_percentage",
    "seriesField": null
  },
  {
    "questionNumber": 8,
    "question": "How does the average number of employees laid off differ between companies with different levels of funding?",
    "description": "Compares average and total employees laid off across different funding categories.",
    "endpoint": "https://us-central1-companylayoffs.cloudfunctions.net/layoffs-funding-comparison-api",
    "displayType": "bar_chart",
    "chartType": "bar",
    "chartTitle": "Average Employees Laid Off by Funding Level",
    "xField": "funding_category",
    "yField": "average_employees_laid_off",
    "seriesField": null
  }
];
