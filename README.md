# Słówka

Prosta aplikacja do nauki słownictwa w przeglądarce. Nie wymaga bibliotek, CDN ani procesu budowania.

## Języki i słowniki

- **OLA** ćwiczy angielski ↔ polski ze słownika **slowa.txt**.
- **MAŁY** ćwiczy polski ↔ niemiecki ze słownika **slowa_N.txt**.
- Język wybiera się przyciskami w panelu bocznym. Każdy profil ma osobne statystyki, tryb, ustawienia znaków diakrytycznych i kolejkę powtórek.

Oba słowniki są zapisane jako UTF-8 i mają format **obcy;polski|wariant**. Każda linia zawiera jeden wpis; po średniku można podać kilka polskich tłumaczeń rozdzielonych znakiem **|**. Puste linie i wiersze zaczynające się od **#** są pomijane. Plik **slowa.txt** zawiera 30 haseł (15 + 15), a **slowa_N.txt** zawiera 32 hasła.

## Funkcje

- Tryby tłumaczenia: język obcy → polski, polski → język obcy oraz MIX.
- Powtórki błędnych odpowiedzi zachowują kierunek, w którym pojawił się błąd.
- Seria zlicza pełne przebiegi zestawu słówek.
- Analiza liter pokazuje brakujące, błędne i nadmiarowe znaki. Można wyłączyć sprawdzanie liter podczas pisania.
- Ignorowanie polskich lub niemieckich znaków diakrytycznych ustawia się osobno dla każdego języka.
- Jasny i ciemny motyw.
- „Wyzeruj serię” czyści statystyki aktywnego języka; „Wyczyść postępy (cache)” czyści dane obu języków.

Postępy, ustawienia i kolejki powtórek są przechowywane w localStorage przeglądarki. Nie są wysyłane na serwer.

## Uruchomienie lokalne

Pliki **server.js** i **start-local.bat** służą do lokalnego uruchamiania i są ignorowane przez Git; nie znajdują się w repozytorium. Jeśli masz je lokalnie, dwuklik na **start-local.bat** uruchomi serwer Node pod adresem http://127.0.0.1:8765/. Wymaga to zainstalowanego Node.js.

Po sklonowaniu repozytorium możesz uruchomić dowolny serwer statyczny w katalogu projektu, na przykład poleceniem **python -m http.server 8765**, albo otworzyć bezpośrednio plik index.html. Tryb file:// korzysta ze słowników wbudowanych w app.js.

## Publikacja

Projekt jest publikowany przez GitHub Pages z gałęzi main, z katalogu root (/). Plik .nojekyll wyłącza przetwarzanie Jekyll.

## Cache zasobów

Po każdej zmianie style.css lub app.js zwiększ parametr ?v=N w odpowiednim odnośniku w index.html, aby przeglądarka pobrała nową wersję pliku.


## Działy OLA

Słownik slowa.txt dzieli się nagłówkami # unit: N. Wpisy bez nagłówka należą do działu 1. Statystyki i kolejka powtórek są osobne dla każdego działu. Kolejny dział dodaje się przez dopisanie na końcu pliku nagłówka # unit: 3 (lub następnego numeru) i nowych wpisów; dla trybu lokalnego tę samą treść należy dopisać do wbudowanego słownika w app.js.
