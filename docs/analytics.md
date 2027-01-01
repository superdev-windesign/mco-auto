# Google Analytics

The code is `src/lib/analytics.ts`. It runs only on motorcosmo.in and only when `GA_ID` there holds the Measurement ID (`G-...`, public). The test link and local work are never counted.

It never sends a name, phone number, email or message. A search that looks like a phone number or an email is dropped. Advertising features are off, and visitors in the EEA, the UK and Switzerland get no analytics cookies.

## Events

| Event | When | Details sent |
|---|---|---|
| `page_view` | A new address opens | `content_group` (Car, Compare, News...) |
| `view_item` | A car page opens | car, brand, body type, price |
| `generate_lead` | An enquiry was accepted by our server | `lead_type`, car |
| `lead_form_open` | An enquiry form opens | `lead_type`, car |
| `compare_view` | Two or more cars are side by side | `cars` |
| `add_to_compare` | A car is added to the compare list | `car` |
| `report_open`, `report_download` | The comparison PDF | `cars`, `signed_in` |
| `quiz_step`, `quiz_complete` | Home finder and Car Match | `quiz`, `step`, `results`, `top_car`, `budget` (lakh) |
| `calculator_use` | A calculator input changes, once a page | `tool` |
| `filter_cars` | Filters on /cars, 1.5 seconds after the last change | `filters`, `results` |
| `search` | A result is opened from the search box | `search_term`, `opened` |
| `sign_up`, `login` | Google sign-in | `method` |
| `sign_in_prompt` | The shortlist heart is pressed while signed out | `reason` |
| `add_to_wishlist`, `save_search`, `mileage_report` | As named | car |
| `article_view`, `video_start`, `share` | Articles, videos, copy link and WhatsApp share | `article`, `article_topic`, `method`, `content_type` |
| `select_state`, `select_language` | The visitor changes them | `state`, `language` |
| `page_not_found` | The "Wrong turn" page | |

About each visitor: `signed_in`, `home_state`, `site_language`.

## Settings in Google Analytics

1. Data stream, Enhanced measurement: on, but turn off "Page changes based on browser history events" (under Page views, advanced) and "Form interactions". The site sends its own page views, so leaving the first one on counts them twice.
2. Key events: `generate_lead`, `sign_up`, `report_download`.
3. Custom dimensions, event scope: `lead_type`, `cars`, `car`, `quiz`, `step`, `top_car`, `tool`, `filters`, `opened`, `article`, `article_topic`, `state`. User scope: `signed_in`, `home_state`, `site_language`.
4. Data retention: 14 months.
5. Data filter "Internal Traffic": active. Visits by signed-in admins are marked `internal`.
6. Link Search Console (needs the same Google account to own both).
7. Tag Manager container GTM-W3NKTB9Q (Google makes one for every new tag): its own "Google Analytics G-9ZKP3FM2E9" tag ignores the settings in our code. It must keep `send_page_view`, `allow_google_signals` and `allow_ad_personalization_signals` at `false`, or the first page of every visit counts twice.
