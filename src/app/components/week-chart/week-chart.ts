import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

/**
 * One measure per chart. Calories and protein have very different sizes, and a second axis
 * in the same chart would suggest a relation between them that is not in the data.
 */
@Component({
  selector: 'app-week-chart',
  template: `<canvas #canvas role="img" [attr.aria-label]="label() + ' per day, also in the table'">
  </canvas>`,
  styles: `
    :host {
      display: block;
      position: relative;
      height: 13rem;
    }
  `,
})
export class WeekChart {
  readonly label = input.required<string>();
  readonly unit = input.required<string>();
  readonly days = input.required<string[]>();
  /** null leaves a gap: nothing was logged that day. */
  readonly values = input.required<(number | null)[]>();
  readonly target = input.required<number | null>();
  /** Name of a CSS color variable, so the chart uses the same colors as the diary. */
  readonly color = input.required<string>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart<'bar' | 'line', (number | null)[], string>;

  constructor() {
    afterRenderEffect(() => this.draw());
    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }

  private draw(): void {
    const context = this.canvas().nativeElement.getContext('2d');
    if (!context) {
      return; // The table under the charts has the same numbers.
    }
    const css = getComputedStyle(this.canvas().nativeElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const target = this.target();
    const unit = this.unit();

    this.chart?.destroy();
    this.chart = new Chart<'bar' | 'line', (number | null)[], string>(context, {
      type: 'bar',
      data: {
        labels: this.days(),
        datasets: [
          {
            type: 'bar',
            label: this.label(),
            data: this.values(),
            backgroundColor: color(this.color()),
            borderRadius: 4,
            maxBarThickness: 28,
          },
          ...(target === null
            ? []
            : [
                {
                  type: 'line' as const,
                  label: 'Target',
                  data: this.days().map(() => target),
                  borderColor: color('--ink'),
                  borderDash: [5, 4],
                  borderWidth: 2,
                  pointRadius: 0,
                },
              ]),
        ],
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        font: { family: css.fontFamily },
        color: color('--muted'),
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, border: { display: false }, ticks: { maxTicksLimit: 5 } },
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: ({ dataset, parsed }) =>
                `${dataset.label}: ${Math.round(parsed.y ?? 0).toLocaleString('en')} ${unit}`,
            },
          },
        },
      },
    });
  }
}
