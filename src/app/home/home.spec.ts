import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { translocoTesting } from '../../testing/transloco';
import { RaceService } from '../shared/race/race.service';
import { RaceTypeService } from '../shared/race/race-type.service';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        Home,
        translocoTesting(),
      ],
      providers: [
        provideRouter([]),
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

  it('should render title', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('hero.welcome');
  });
});
