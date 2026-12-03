# Kartfinnaren

Geografi åk 4–6. Namn och läge på geografiska objekt i Sverige, Europa och världen
(Lgr22 GE.4-6.1.5).

## Mål
Ett mål: eleven ska kunna peka ut var en plats ligger på kartan, inte bara känna igen namnet.

## Målgrupp
Åk 4–6 (10–12 år). Läskunniga, så frågan står skriven och läses också upp.

## Kärnmekanik (touch först)
En karta ritas i kod (Natural Earths öppna kartdata, förenklad) med sex bokstavsmärkta
prickar. Frågan namnger en plats; eleven trycker på den prick där platsen ligger. Rätt prick
blir grön och platsens namn skrivs ut. Fel kostar ingen stjärna: första felet ger en riktad
ledtråd, andra felet visar rätt prick med puls.

## Nivåer
1. Sverige – Vänern, Kebnekaise, Gotland, Siljan, Göta älv (Stockholm som lockbete).
2. Europa – Alperna, Medelhavet, Nordsjön, Donau, Pyrenéerna (London som lockbete).
3. Världen – Sahara, Amazonfloden, Nilen, Himalaya, Stilla havet (Anderna som lockbete).

## 5-minuterssession
Tre nivåer × fem frågor = 15 frågor, 15 stjärnor (stjärna bara vid rätt på första försöket).

## Belöning barnet kan berätta om
"Jag hittade Sahara och Nilen på världskartan" – varje rätt svar ger en förklaring med ett
faktum som barnet kan återberätta.

## Vad barnet lär
Var haven, sjöarna, floderna, bergen, öknarna, länderna och städerna ligger i förhållande
till varandra – en karta över Sverige, en över Europa och en över världen.

## Lgr22
GE.4-6.1.5 "Namn och läge på geografiska objekt i Sverige, Europa och världen. Ett urval av
hav, sjöar, floder, berg, öknar, regioner, länder och städer." (ordagrant)

## Varför det funkar på iPad
Ingen text att läsa i onödan, sex stora tryckytor (50–56 px), allt ryms på en skärm utan
scroll, kartan ritas om vid rotation, och rösten är förinspelad (sv-SE-Sofie) med mp3 –
ingen talsyntes. Fungerar med ljudet avstängt eftersom frågan också står skriven.

## Testplan (mätbara krav)
- Spelbart med bara fingrar: varje prick ≥ 44 px, inga prickar överlappar (mätt i fyra storlekar).
- Allt ryms: scrollHeight − innerHeight = 0 och scrollWidth − innerWidth = 0 i 1024×768,
  768×1024, 390×844 och 1440×900.
- Varje plats ligger där den hör hemma: punkt-i-polygon-test mot kartdatat (hav i vatten,
  övriga på land) i verify.cjs.
- Rätt svar entydigt: fem olika mål per nivå, frågan namnger platsen och avslöjar aldrig bokstaven.
- Röst: varje mening appen säger har en mp3-fil; ingen speechSynthesis i koden.
- Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.
