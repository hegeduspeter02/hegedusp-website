import { Component } from '@angular/core';
import { ScrollTopModule } from 'primeng/scrolltop';

@Component({
  imports: [
    ScrollTopModule,
  ],
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.html',
})
export class BackToTop {}
