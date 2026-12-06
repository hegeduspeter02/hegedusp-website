import { Component } from '@angular/core';
import { BackToTop } from '../back-to-top/back-to-top';
import { Footer } from '../footer/footer';
import { HeroSection } from '../hero-section/hero-section';
import { ChipTiming } from '../portfolio/chip-timing/chip-timing';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'app-home',
  imports: [
    Sidebar,
    HeroSection,
    ChipTiming,
    BackToTop,
    Footer,
  ],
  templateUrl: './home.html',
})
export class Home {}
