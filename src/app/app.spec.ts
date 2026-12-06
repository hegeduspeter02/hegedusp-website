import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ConfirmationService, MessageService } from 'primeng/api';
import { App } from './app';
import { RaceService } from './shared/race/race.service';
import { RaceTypeService } from './shared/race/race-type.service';
import { RaceTypeLabelService } from './shared/race/race-type-label.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
          },
          translocoConfig: {
            availableLangs: [
              'en',
            ],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ConfirmationService,
        MessageService,
        {
          provide: RaceTypeService,
          useValue: {
            byId: signal(new Map()),
          },
        },
        {
          provide: RaceTypeLabelService,
          useValue: {
            label: () => '',
          },
        },
        {
          provide: RaceService,
          useValue: {
            races: signal([]),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
