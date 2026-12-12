## v1.11.14
- Oddělení ročních voleb služeb bez přenosu z jiného roku.
- Stabilní modrý vzhled checkboxů a uložení zachycené hodnoty.

## v1.11.13
- Stabilní checkboxy služeb a nezávislé roční nastavení.
- Uložení bez okamžitého překreslení a změny vzhledu.

## v1.11.12
- Oprava checkboxů zahrnutí služeb v nájmu: přesné roční nastavení má přednost před starším záznamem.
- Ošetření chyby ukládání.

## v1.11.11
- Historická pravidla služeb podle roků v nemovitosti a nájmu.
- Přepínač období pro zahrnutí služeb v nájmu.
- Kontrast nadpisu Nejbližší termíny ve světlém režimu.

### 1.11.10
- Profesionální grafické rozložení PDF vyúčtování, dvousloupcová identifikace, rozpis a výrazný souhrn.
- Přímý export PDF a uložené výpočty beze změn.

### 1.11.9
- Přímé generování a stažení PDF pomocí lokální knihovny pdf-lib.
- Bez tiskového dialogu a bez změn výpočtů či databáze.

### 1.11.8
- Oprava prázdného tiskového náhledu Safari: samostatný HTML dokument z Blob URL.
- Žádné změny výpočtů, dat ani IndexedDB 7.

### 1.11.7
- Tisková sestava vyúčtování služeb pro jednotlivý nájem z uložených dat.
- Rozpis služeb, přijaté zálohy, náklady a přeplatek/nedoplatek bez přepočtu.
- Export přes systémový tisk / Uložit jako PDF, žádné změny databáze ani výpočtů.

### 1.11.6
- Kompaktní záhlaví sbalených Nejbližších termínů, bez rezervované výšky seznamu.
- Zachováno ukládání stavu, data a IndexedDB 7.

### 1.11.5
- Historie aplikace jako sbalovací sekce bez modrého tlačítka.
- Pole intervalu načítá uloženou hodnotu bez matoucího výchozího čísla 30.
- Oprava Sbalit/Rozbalit u Nejbližších termínů.
- IndexedDB 7 a výpočty beze změn.

### 1.11.4
- Uložení intervalu tlačítkem a kontrola hodnoty přečtené z IndexedDB.
- Oprava filtrování plánovaných termínů a doplnění historie 1.11.3.
- Bez změny schématu IndexedDB 7 a výpočtů.

### 1.11.3
- Oprava okamžitého ukládání intervalu nejbližších termínů.
- Potvrzení uložené hodnoty a čekání na zápis před zobrazením přehledu.
- IndexedDB 7 a výpočty beze změn.

### 1.11.2
- Nastavitelný interval 0–90 dní pro Nejbližší termíny, výchozí 30 dní.
- Na úvodu jen plánované termíny v intervalu, nejvýše pět.
- Kompletní seznam a export .ics beze změny. IndexedDB 7.

### 1.11.1
- Výchozí upozornění exportovaných termínů nastaveno na 1 den předem.
- Bez změn dat, výpočtů a IndexedDB 7.

### 1.11.0
- Export jednotlivých i všech termínů do .ics.
- Volitelné upozornění 1 nebo 7 dní předem.
- Export bez přístupu k účtu kalendáře, beze změn IndexedDB 7 a výpočtů.

### 1.10.9
- Tlačítko Vypočítat vyúčtování má samostatný řádek a přizpůsobivou šířku.
- Stav jednotky, parametry a hlavní nájemník jsou v oddělených řádcích.
- Beze změn výpočtů, dat a IndexedDB 7.

### 1.10.8
- Výchozí sbalení sekce Služby zahrnované do vyúčtování.
- Bez změn výpočtů, databáze a vazeb.

### 1.10.7
- Vyúčtování služeb nemovitosti je při otevření sbalené.
- Služby zahrnované do vyúčtování a osoby rozhodné pro rozúčtování jsou při otevření sbalené.
- Nájemníci v samostatné výchozí sbalené sekci, přidání nájemníka uvnitř.
- Ukončit celý nájem přesunuto pod kartu nájmu, upřesněno potvrzení.
- Beze změny dat, vazeb, výpočtů a IndexedDB 7.

### 1.10.6
- Tlačítko výpočtu dostupné i bez uloženého výsledku.
- Rozlišení změn předepsaných a skutečně zaplacených záloh.
- Upozornění přetrvá restart a mizí po aktualizaci nájemního vyúčtování.
- IndexedDB verze 7, výpočtové jádro beze změn.

### 1.10.5
- Upozornění při nesouladu zaplacených záloh s uloženým vyúčtováním nájmu.
- Kontrola funguje i po restartu, bez změn databázového schématu.
- Posuvný obsah okna vyúčtování nemovitosti na mobilu.
- Výpočty, faktury, uložená vyúčtování a hromadné operace beze změn.

### 1.10.4
- Výběr jednotlivých předpisů v rámci jednoho nájmu.
- Hromadná úprava nájemného, záloh a splatnosti.
- Hromadné označení nájemného, služeb nebo obojího jako zaplaceného.
- Potvrzení před změnami, ochrana existujících úhrad, atomický zápis.
- Výpočtové jádro a IndexedDB 7 beze změn.

### 1.10.3
- Opraveno přiřazení do konstanty renderCalculation180, které přerušovalo spuštění skriptu.
- Nastavení sbalení termínů se čte až po otevření IndexedDB.
- Bez změny výpočtového jádra, výsledků, uložených dat a schématu IndexedDB 7.

### 1.10.2
- Pevná sekce Rozpis služeb v detailu vyúčtování nájmu.
- Zobrazení uložených položek, období, metod, podkladů a zdrojového vyúčtování.
- Upozornění na chybějící položky, bez automatického vytváření.
- Bez změn výpočtového jádra a databáze.

### 1.10.1
- Rozpis uložených služeb v detailu vyúčtování nájmu.
- Období, metoda, podklad a zdrojové vyúčtování.
- Bez změn výpočtů a databáze.

### Historie verzí

#### 1.10.0
- Vytvoření vyúčtování jednotlivých nájmů.
- Načtení zaplacených záloh na služby.
- Výpočet přeplatků a nedoplatků.
- Kontrola přenesených nákladů a ochrana proti duplicitám.
- Jediné tlačítko přepočtu.

### Historie verzí

#### 1.9.7
- Opraveno tlačítko Označit jako zaplaceno.
- Viditelná a ukládaná pole zaplaceného nájemného a služeb se synchronizují.
- Doplní se a okamžitě zobrazí datum úhrady.

#### 1.9.6
- Skrytí chimney a antenna bez mazání dat.
- Jednorázové otevření nemovitosti po práci s pravidlem.
- Běžný návrat ponechá pravidla sbalená.
- Výchozí služby nové nemovitosti.
