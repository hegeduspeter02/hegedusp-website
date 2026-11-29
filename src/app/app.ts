import { DOCUMENT } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { TranslocoService, translateSignal } from '@jsverse/transloco';
import { LanguageSwitcher } from './language-switcher/language-switcher';

@Component({
  selector: 'app-root',
  imports: [
    LanguageSwitcher,
    RouterOutlet,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);
  private readonly activeLang = toSignal(inject(TranslocoService).langChanges$);
  private readonly websiteLabel = translateSignal('personal.website');

  constructor() {
    effect(() => {
      this.title.setTitle(`Hegedűs Péter | ${this.websiteLabel()}`);
    });
    effect(() => {
      this.document.documentElement.lang = this.activeLang() ?? '';
    });
  }
}
