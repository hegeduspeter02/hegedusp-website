import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Bars } from '@primeicons/angular/bars';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { RippleModule } from 'primeng/ripple';

interface SidebarItem {
  labelKey: string;
  icon: string;
  fragment?: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [
    ButtonModule,
    DrawerModule,
    RippleModule,
    TranslocoPipe,
    RouterLink,
    Bars,
  ],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly visible = signal(false);
  protected readonly items: SidebarItem[] = [
    {
      labelKey: 'hero.title',
      icon: 'pi pi-user',
      fragment: 'hero',
    },
    {
      labelKey: 'portfolio.title',
      icon: 'pi pi-briefcase',
      fragment: 'chip-timing',
    },
    {
      labelKey: 'contact.me',
      icon: 'pi pi-envelope',
    },
  ];
}
