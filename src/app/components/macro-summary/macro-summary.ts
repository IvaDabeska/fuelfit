import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { energyShares } from '../../logic/nutrition';
import { Settings } from '../../models/app-data';
import { Nutrients } from '../../models/food';

/** The day's totals, laid out like the nutrition label on a food packet. */
@Component({
  selector: 'app-macro-summary',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './macro-summary.html',
  styleUrl: './macro-summary.css',
})
export class MacroSummary {
  readonly totals = input.required<Nutrients>();
  readonly targets = input.required<Settings>();

  protected readonly shares = computed(() => energyShares(this.totals()));

  protected percentOf(value: number, target: number): number {
    return Math.min(100, (value / target) * 100);
  }
}
