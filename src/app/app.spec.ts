import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ConfirmationService, MessageService } from 'primeng/api';
import { translocoTesting } from '../testing/transloco';
import { App } from './app';
import { RaceService } from './shared/race/race.service';
import { RaceTypeService } from './shared/race/race-type.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        translocoTesting(),
      ],
      providers: [
        ConfirmationService,
        MessageService,
        {
          provide: RaceTypeService,
          useValue: {
            byId: signal(new Map()),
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
