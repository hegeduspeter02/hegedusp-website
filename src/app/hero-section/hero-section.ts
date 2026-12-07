import { Component, ElementRef, effect, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, translateSignal } from '@jsverse/transloco';
import { Briefcase } from '@primeicons/angular/briefcase';
import { Envelope } from '@primeicons/angular/envelope';
import { ButtonModule } from 'primeng/button';
import Typed from 'typed.js';

@Component({
  selector: 'app-hero-section',
  imports: [
    TranslocoPipe,
    ButtonModule,
    RouterLink,
    Briefcase,
    Envelope,
  ],
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.css',
})
export class HeroSection {
  private readonly typedElement =
    viewChild.required<ElementRef<HTMLElement>>('typedElement');
  private readonly roles = translateSignal('hero.roles');

  constructor() {
    effect((onCleanup) => {
      const typed = new Typed(this.typedElement().nativeElement, {
        strings: [
          this.roles(),
        ],
        typeSpeed: 70,
      });
      onCleanup(() => typed.destroy());
    });
  }
}
