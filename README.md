# Country Explorer


## Academic Integrity Notice

This project was originally developed as part of **D280: JavaScript Programming** at Western Governors University.

## Project Information

| Item | Details |
|---|---|
| Angular | 22.3.0 |
| Angular CLI | 22.3.0 |
| Node.js | 26.13.1 |
| npm | 11.20.0 |
| TypeScript | 6.0.3 |
| Git | 2.50.1 |
| Operating System | macOS (Apple Silicon, ARM64) |

## Angular HTTP Setup

Angular 21 and later provide `HttpClient` for injection by default. Because this project uses Angular 22.3.0, `app.config.ts` does not need an explicit `provideHttpClient()` call. `CountryLookupService` injects `HttpClient` directly. See the [Angular HttpClient setup guide](https://angular.dev/guide/http/setup).

## Overview

Country Explorer is an interactive web application that allows users to explore countries via an SVG world map or a country search. It retrieves country information from the World Bank API, including capital city, geographic region, income level, population, and life expectancy.

## Features

- **Interactive World Map:** Explore countries by moving the pointer over their regions on an SVG world map. The selected country is highlighted.
- **Country Search:** Find countries using the search field and autocomplete suggestions.
- **Country Information:** Retrieve and display information about the selected country:
  - Capital city
  - Geographic region
  - Income level
  - Population, including observation year
  - Life expectancy, including observation year
- **Responsive Layout:** Access the application on desktop and mobile devices.

## Technologies Used

- **Angular:** Application framework.
- **TypeScript:** Application logic and component development.
- **HTML:** Application structure and templates.
- **CSS:** Styling and responsive layout.
- **RxJS:** Handling asynchronous API requests.
- **Angular HttpClient:** HTTP communication with the World Bank API.
- **SVG:** Interactive world map.
- **Git:** Version control.

## Data Source

Country information is retrieved from the **World Bank API**, using the following endpoints:

| Information | API resource |
|---|---|
| Capital city | Country metadata |
| Geographic region | Country metadata |
| Income level | Country metadata |
| Population | `SP.POP.TOTL` |
| Life expectancy | `SP.DYN.LE00.IN` |

The application retrieves the latest available non-null observation within the ten most recent records for each indicator. Population and life expectancy may have different observation years.

API documentation: [World Bank Indicators API](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation)

## Prerequisites

Before running the application, make sure the following are installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- [Angular CLI](https://angular.dev/tools/cli)

## Installation and Setup

1. Clone or download the repository.
2. Open a terminal and navigate to the Angular application directory:

   ```bash
   cd d280-app
   ```

3. Install the project dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npx ng serve
   ```

5. Open your browser and navigate to:

   ```text
   http://localhost:4200/
   ```

The application will automatically reload when source files are changed.

## How to Use

1. Open Country Explorer in your browser.
2. Move the pointer over a country on the world map to select it.
3. Alternatively, enter a country name in the search field and select a suggestion.
4. View the selected country's information in the information panel.
5. Select another country to explore its information.

Some countries or indicators may not have available data. In those cases, the corresponding field displays a placeholder.

## Project Structure

```text
d280-javascript-programming/
├── d280-app/
│   ├── public/
│   │   └── icons/
│   ├── src/
│   │   ├── app/
│   │   │   ├── map/
│   │   │   │   ├── map.css
│   │   │   │   ├── map.html
│   │   │   │   └── map.ts
│   │   │   ├── country-lookup.service.ts
│   │   │   ├── app.config.ts
│   │   │   ├── app.routes.ts
│   │   │   └── ...
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
├── map.svg
└── README.md
```

### Key Application Files

- `map.svg`: SVG world map used for country selection.
- `map.ts`: Map component logic, country selection, search functionality, and API integration.
- `map.html`: Map and country information panel template.
- `map.css`: Map component styling.
- `country-lookup.service.ts`: Service responsible for retrieving country information from the World Bank API.
- `app.routes.ts`: Application routing configuration.

## Build

To create a production build, run the following command from the `d280-app` directory:

```bash
npx ng build
```

The generated build files are placed in the `dist/` directory.
