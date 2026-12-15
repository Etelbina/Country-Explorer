import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CountryData, CountryLookupService } from '../country-lookup.service';

type CountryRecord = {
  id: string;
  name: string;
  displayName: string;
  path: Element;
};

@Component({
  selector: 'app-map',
  imports: [DecimalPipe],
  templateUrl: './map.html',
  styleUrl: './map.css',
})
export class Map implements AfterViewInit {
  @ViewChild('countrySvg') private countrySvg!: ElementRef<SVGSVGElement>;

  detectedCountryId: string | null = null;
  detectedCountryName: string | null = null;
  searchQuery = '';
  suggestions: CountryRecord[] = [];
  suggestionsOpen = false;
  searchMessage = '';
  countryData: CountryData | null = null;

  private countries: CountryRecord[] = [];
  private highlightedCountryPath: Element | null = null;
  private countryDataRequestId = 0;
  private readonly unsupportedCountryIds = new Set([
    'um-dq',
    'um-fq',
    'um-hq',
    'um-jq',
    'um-mq',
    'um-wq',
  ]);

  constructor(
    private readonly renderer: Renderer2,
    private readonly countryLookupService: CountryLookupService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  loadCountryData(countryCode: string): void {
    const requestId = ++this.countryDataRequestId;

    this.countryLookupService.getCountryData(countryCode).subscribe({
      next: (countryData) => {
        if (requestId === this.countryDataRequestId && this.detectedCountryId === countryCode) {
          this.countryData = countryData;
          this.changeDetector.markForCheck();
        }
      },
      error: () => {
        if (requestId === this.countryDataRequestId && this.detectedCountryId === countryCode) {
          this.countryData = null;
          this.changeDetector.markForCheck();
        }
      },
    });
  }

  ngAfterViewInit(): void {
    const paths = this.countrySvg.nativeElement.querySelectorAll('path[id][name]');

    this.countries = Array.from(paths, (path) => {
      const id = path.getAttribute('id')!;
      const name = path.getAttribute('name')!;

      return {
        id,
        name,
        displayName: this.getDisplayName(id, name),
        path,
      };
    });
  }

  onMapPointerOver(event: PointerEvent): void {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const countryPath = target.closest('path[id][name]');

    if (!countryPath) {
      return;
    }

    this.selectCountry(countryPath, 'map');
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    const query = this.searchQuery.trim();

    if (!query) {
      this.suggestions = [];
      this.suggestionsOpen = false;
      this.searchMessage = '';
      return;
    }

    const matches = this.findCountries(query);
    this.suggestions = matches.slice(0, 3);
    this.suggestionsOpen = true;
    this.searchMessage = matches.length === 0 ? 'No matching countries found.' : '';
  }

  onSearchSubmit(event: SubmitEvent): void {
    event.preventDefault();
    const query = this.searchQuery.trim();

    if (!query) {
      this.suggestions = [];
      this.suggestionsOpen = true;
      this.searchMessage = 'Enter a country name.';
      return;
    }

    const matches = this.findCountries(query);

    if (matches.length === 1) {
      this.selectSuggestion(matches[0]);
      return;
    }

    this.suggestions = matches.slice(0, 3);
    this.suggestionsOpen = true;
    this.searchMessage = matches.length === 0
      ? 'No matching countries found.'
      : 'Select a country from the suggestions.';
  }

  selectSuggestion(country: CountryRecord): void {
    this.selectCountry(country.path, 'search');
    this.searchQuery = country.displayName;
    this.suggestions = [];
    this.suggestionsOpen = false;
    this.searchMessage = '';
  }

  private selectCountry(countryPath: Element, source: 'map' | 'search'): void {
    const countryId = countryPath.getAttribute('id');
    const countryName = countryPath.getAttribute('name');

    if (!countryId || !countryName || countryId === this.detectedCountryId) {
      return;
    }

    if (this.highlightedCountryPath) {
      this.renderer.removeClass(this.highlightedCountryPath, 'selected-country');
    }

    this.renderer.addClass(countryPath, 'selected-country');
    this.highlightedCountryPath = countryPath;
    this.detectedCountryId = countryId;
    this.detectedCountryName = countryName;
    this.countryData = null;

    if (this.unsupportedCountryIds.has(countryId) || !/^[a-z]{2}$/i.test(countryId)) {
      this.countryDataRequestId++;
    } else {
      this.loadCountryData(countryId);
    }

    if (source === 'map') {
      this.searchQuery = '';
    }
  }

  private findCountries(query: string): CountryRecord[] {
    const normalizedQuery = query.toLocaleLowerCase();

    return this.countries
      .filter((country) => country.displayName.toLocaleLowerCase().startsWith(normalizedQuery))
      .sort((first, second) => first.displayName.localeCompare(second.displayName));
  }

  private getDisplayName(id: string, name: string): string {
    if (id === 'mf') {
      return 'Saint Martin (French part)';
    }

    if (id === 'sx') {
      return 'Saint Martin (Dutch part)';
    }

    return name;
  }
}
