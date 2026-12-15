import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';

export interface CountryData {
  capital: string | null;
  region: string | null;
  incomeLevel: string | null;
  population: number | null;
  populationYear: string | null;
  lifeExpectancy: number | null;
  lifeExpectancyYear: string | null;
}

type JsonObject = Record<string, unknown>;

type IndicatorResult = {
  value: number | null;
  year: string | null;
};

const WORLD_BANK_URL = 'https://api.worldbank.org/v2';
const POPULATION_INDICATOR = 'SP.POP.TOTL';
const LIFE_EXPECTANCY_INDICATOR = 'SP.DYN.LE00.IN';

@Injectable({ providedIn: 'root' })
export class CountryLookupService {
  constructor(private readonly http: HttpClient) {}

  getCountryData(countryCode: string): Observable<CountryData | null> {
    if (!/^[a-z]{2}$/i.test(countryCode)) {
      return of(null);
    }

    const code = countryCode.toLowerCase();
    const metadataUrl = `${WORLD_BANK_URL}/country/${code}?format=json`;
    const populationUrl = `${WORLD_BANK_URL}/country/${code}/indicator/${POPULATION_INDICATOR}?format=json&per_page=10`;
    const lifeExpectancyUrl = `${WORLD_BANK_URL}/country/${code}/indicator/${LIFE_EXPECTANCY_INDICATOR}?format=json&per_page=10`;

    return forkJoin({
      metadata: this.http.get<unknown>(metadataUrl),
      population: this.http.get<unknown>(populationUrl),
      lifeExpectancy: this.http.get<unknown>(lifeExpectancyUrl),
    }).pipe(
      map(({ metadata, population: populationResponse, lifeExpectancy: lifeExpectancyResponse }) => {
        const metadataRecord = this.getResponseRecords(metadata)[0];

        if (!this.isJsonObject(metadataRecord)) {
          return null;
        }

        const population = this.getLatestIndicator(populationResponse, POPULATION_INDICATOR);
        const lifeExpectancy = this.getLatestIndicator(lifeExpectancyResponse, LIFE_EXPECTANCY_INDICATOR);

        return {
          capital: this.getString(metadataRecord['capitalCity']),
          region: this.getNestedString(metadataRecord['region'], 'value'),
          incomeLevel: this.getNestedString(metadataRecord['incomeLevel'], 'value'),
          population: population.value,
          populationYear: population.year,
          lifeExpectancy: lifeExpectancy.value,
          lifeExpectancyYear: lifeExpectancy.year,
        };
      }),
      catchError(() => of(null)),
    );
  }

  private getLatestIndicator(response: unknown, indicatorCode: string): IndicatorResult {
    let latest: IndicatorResult = { value: null, year: null };
    let latestYear = Number.NEGATIVE_INFINITY;

    for (const record of this.getResponseRecords(response)) {
      if (!this.isJsonObject(record)) {
        continue;
      }

      const indicator = record['indicator'];
      if (!this.isJsonObject(indicator) || indicator['id'] !== indicatorCode) {
        continue;
      }

      const value = record['value'];
      const year = record['date'];
      const yearNumber = typeof year === 'string' ? Number(year) : Number.NaN;

      if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isFinite(yearNumber)) {
        continue;
      }

      if (yearNumber > latestYear) {
        latest = { value, year: year as string };
        latestYear = yearNumber;
      }
    }

    return latest;
  }

  private getResponseRecords(response: unknown): unknown[] {
    if (!Array.isArray(response) || !Array.isArray(response[1])) {
      return [];
    }

    return response[1];
  }

  private getNestedString(value: unknown, property: string): string | null {
    if (!this.isJsonObject(value)) {
      return null;
    }

    return this.getString(value[property]);
  }

  private getString(value: unknown): string | null {
    return typeof value === 'string' && value.length > 0 ? value : null;
  }

  private isJsonObject(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
