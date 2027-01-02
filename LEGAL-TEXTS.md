# Shared legal texts

The standard wording for `/terms` and `/privacy` in every Isaly app. The rules are in
[`FOUNDATION.md`](FOUNDATION.md#legal); this file holds the texts they refer to. They come from the
texts Isaly approved for Coop Chronicle and Bodythread. **No lawyer has reviewed them.**

How to use them:

- Copy a text as is and fill in the `{…}` fields from the app's own constants (name, company details,
  support address, prices, trial days). Company details are not written here.
- Leave out what does not apply, and change a text where the app works differently. A text must be
  true for the app it is in: check it against the code.
- A paid text (marked **Paid**) is shown only once the app sells a plan.
- The texts are in Swedish. An app in more languages translates them, with the same content.
- To change a shared text, change it here first, then in the apps, with a new "last updated" date in
  each.

## Terms (`/terms`)

### Om tjänsten

> {App} tillhandahålls av {företag}, organisationsnummer {orgnr}.

Then one or two sentences on what the app does.

### Ansvar

> {App} tillhandahålls i befintligt skick och utan garantier för att tjänsten är felfri, alltid
> tillgänglig eller lämpar sig för ett visst ändamål.
>
> {Företag}s ansvar för skada är begränsat så långt lagen tillåter. Begränsningen gäller aldrig skada
> som orsakats med uppsåt eller av grov vårdslöshet.
>
> Om du är konsument gäller dina rättigheter enligt tvingande konsumentlagstiftning oavsett vad som
> står i dessa villkor. Ingenting i villkoren inskränker dem.

During a beta, the first sentence starts "{App} är en betatjänst. Den tillhandahålls i befintligt
skick …". An app with AI adds:

> Resultat som skapas med hjälp av AI kan innehålla fel eller vara ofullständiga och ska kontrolleras
> innan du förlitar dig på dem.

### Konto och ålder

> Du ansvarar för ditt konto och för att hålla dina inloggningsuppgifter hemliga. Din inloggning delas
> med andra Isaly-appar.
>
> Du måste vara minst {ålder} år för att skapa konto och använda {App}. När du skapar konto intygar du
> att du uppfyller kravet. Vi får radera konton som tillhör personer under {ålder} år.

The age is 18 for an app that handles health data. With a lower age, buying a paid plan requires 18
years or a guardian's permission.

### Pris under betaperioden

> Tjänsten är kostnadsfri under betaperioden. Ingen betalning dras utan att du aktivt har godkänt pris
> och betalvillkor.

### Abonnemang och priser (**Paid**)

> Gratis kostar ingenting. Pro kostar {månadspris} per månad eller {årspris} per år. Alla priser
> inkluderar 25 % moms.

Then what Pro includes and who it covers.

### Gratis provperiod (**Paid**)

> Nya användare får en gratis provperiod av Pro på {dagar} dagar utan att ange något kort. När den är
> slut går du över till Gratis om du inte har startat Pro, och inget dras automatiskt. Startar du Pro
> under provperioden behåller du de dagar som är kvar, om det är mer än två dygn, och den första
> betalningen dras när de är slut.

### Betalning (**Paid**)

> Betalningen hanteras av vår betalleverantör Stripe. Pro betalas i förskott och förnyas automatiskt
> varje månad eller år tills du avslutar det. Du får en bekräftelse på köpet och kvitton via e-post.
> Om en betalning misslyckas försöker Stripe igen, och Pro gäller kvar i 7 dagar efter den första
> misslyckade betalningen. Är den inte betald då går du över till Gratis. Det du har sparat finns kvar.

### Avsluta Pro (**Paid**)

> Du kan avsluta Pro när som helst i ditt konto. Pro gäller då till slutet av perioden du har betalat
> för och förnyas sedan inte. Outnyttjad tid återbetalas inte, utom där lagen kräver det eller enligt
> ångerrätten nedan. Det du har sparat finns kvar när du avslutar Pro.
>
> Raderar du dina uppgifter i appen avslutas Pro direkt, och tid som redan är betald återbetalas inte.
> Vill du använda ångerrätten, ångra köpet innan du raderar uppgifterna eller mejla {support}.

### Ångerrätt (**Paid**)

> Är du konsument har du 14 dagars ångerrätt när du köper Pro, räknat från dagen du startar Pro. Den
> dagen räknas inte med, och gratisdagar flyttar inte den sista dagen. Infaller den sista dagen på en
> lördag, söndag eller helgdag, eller på midsommarafton, julafton eller nyårsafton, har du till och
> med nästa vardag på dig.
>
> Pro börjar gälla direkt. Ångrar du dig innan någon betalning har dragits, till exempel medan du har
> gratisdagar kvar, betalar du ingenting. Har en betalning dragits betalar du för den tid du redan har
> använt Pro, i proportion till hela priset, och får resten tillbaka till samma betalningssätt.
>
> För att ångra dig, tryck på ”Ångra köpet här” i ditt konto och bekräfta. Du får då en bekräftelse via
> e-post. Du kan också mejla {support} och skriva tydligt att du vill ångra köpet, eller använda
> Konsumentverkets standardformulär för ångerrätt, som finns på konsumentverket.se. Ditt konto och det
> du har sparat påverkas inte.

### Prisändringar (**Paid**)

> Vi kan ändra priset för Pro. Ett nytt pris gäller för ditt abonnemang först från den första period
> som börjar minst 30 dagar efter att vi har meddelat dig via e-post. Vill du inte betala det nya
> priset kan du avsluta Pro innan dess, och då debiteras du aldrig det nya priset.

### Avslut av konto och tjänst

> Du kan när som helst sluta använda tjänsten och radera dina uppgifter i ditt konto.
>
> Vi får stänga ett konto om villkoren överträds väsentligt, om tjänsten används för olaglig
> verksamhet eller på ett sätt som skadar tjänsten eller andra användare. Vi meddelar dig skälet och
> ger dig, när det är möjligt, tid att rätta till det innan kontot stängs.
>
> Vi kan avsluta tjänsten med minst 30 dagars varsel. Innan dess kan du få ut dina uppgifter genom att
> mejla {support}.

**Paid** adds:

> Har du betalat för tid som återstår när tjänsten avslutas betalar vi tillbaka den delen.

### Ändringar av villkoren

> Vi kan ändra de här villkoren. Vid väsentliga ändringar meddelar vi dig via e-post eller i tjänsten
> minst 30 dagar innan ändringen börjar gälla. Godkänner du inte ändringen kan du sluta använda
> tjänsten och radera dina uppgifter innan den träder i kraft. Fortsätter du använda tjänsten efter
> att ändringen har trätt i kraft gäller de nya villkoren. Mindre ändringar som inte försämrar dina
> rättigheter, till exempel rättelser och förtydliganden, kan gälla direkt.

### Tvister och tillämplig lag

> Svensk lag gäller för de här villkoren. Hör först av dig till oss på {support} om du är missnöjd, så
> försöker vi lösa det. Är du konsument och vi inte kommer överens kan du vända dig till Allmänna
> reklamationsnämnden (ARN), Box 174, 101 23 Stockholm, arn.se. {Företag} medverkar i nämndens
> prövning. Du har också alltid rätt att låta allmän domstol pröva tvisten. Som konsument behåller du
> alltid det skydd som tvingande konsumentlagstiftning ger dig.

## Privacy policy (`/privacy`)

### Personuppgiftsansvarig

> Personuppgiftsansvarig är {företag}, organisationsnummer {orgnr}, {adress}. Kontakt i
> integritetsfrågor: {support} eller per post till samma adress.

### Vilka uppgifter vi behandlar

List what the app stores, from the code: account, content, AI results, feedback and usage statistics.
For usage statistics, where the app sends them:

> Användningsstatistik: vilka delar av appen du använder. Händelserna kopplas till ett slumpmässigt id
> som sparas i din webbläsare och, när du är inloggad, ditt användar-id i appen.

**Paid** adds:

> Betalningsuppgifter, bara om du köper Pro: ditt kort och dina faktureringsuppgifter anges hos och
> lagras av vår betalleverantör Stripe, inte av oss. Vi sparar bara id-nummer för din kund och ditt
> abonnemang hos Stripe, vilket pris du har, abonnemangets status, förnyelsedatum och om en betalning
> har misslyckats.
>
> Ångrat köp: om du ångrar ett köp av Pro behandlar vi namnet och e-postadressen du bekräftar, vilket
> köp det gäller, tidpunkten och beloppet som betalas tillbaka, för att skicka ett mottagningsbevis
> till dig.

### Ändamål och rättslig grund

> Vi behandlar uppgifterna för att tillhandahålla tjänsten till dig med stöd av avtalet med dig, och
> för att felsöka, utveckla och förbättra den med stöd av vårt berättigade intresse.
> Användningsstatistiken används för att förstå hur appen används och förbättra den, inte för reklam,
> med stöd av vårt berättigade intresse.

**Paid** adds:

> Uppgifter om köp, betalningar och ångrade köp behandlar vi för att fullgöra avtalet med dig (avtal)
> och för att uppfylla rättsliga skyldigheter, som bokföring och reglerna om ångerrätt (rättslig
> förpliktelse).

Health data needs explicit consent instead (GDPR article 9), and its own text: see Open points.

### Underbiträden

Only those the app uses:

> - Supabase (databas, inloggning och fillagring), EU-region (Stockholm).
> - Vercel (drift och leverans av webbappen). Serverfunktionerna körs i Stockholm.
> - Google (Gemini API): {vad som skickas och varför}. Vi använder Googles betalda Gemini-tjänst, inte
>   gratisnivån. Enligt Googles villkor för den används innehållet inte för att förbättra Googles
>   produkter. Google sparar det under en begränsad tid, bara för att upptäcka och förhindra missbruk
>   och när lagen kräver det.
> - Isaly Feedback Hub (mottagning av feedback du skickar).
> - Isaly Analytics Hub (mottagning av användningsstatistiken).
> - Resend: skickar {vilka mejl}. Resend behandlar din e-postadress och innehållet i mejlen.

The Google text is true only for a key on the paid tier.

**Paid** adds:

> - Stripe: betalningar, kvitton och moms för Pro. Stripe behandlar ditt namn, din e-postadress, din
>   faktureringsadress, dina kortuppgifter och, om du anger det, ditt momsregistreringsnummer. Stripe
>   får också ditt användar-id i appen, så att betalningen kopplas till rätt konto. Stripe är även
>   självständigt personuppgiftsansvarig för att förebygga bedrägerier och för sina egna rättsliga
>   skyldigheter.

### Överföring utanför EU/EES

> {Vercel, Google, Stripe och Resend} är amerikanska företag, så uppgifter kan behandlas utanför
> EU/EES. Överföringen sker med stöd av EU-kommissionens beslut om adekvat skyddsnivå för USA (EU–US
> Data Privacy Framework) eller EU-kommissionens standardavtalsklausuler.

### Hur länge uppgifterna sparas

> Uppgifterna sparas så länge du har ett konto.

An app that removes uploaded files after inactivity adds "{Filer} tas bort automatiskt efter 12
månaders inaktivitet." An app that sends email through Resend adds "Mejl som vi har skickat sparas hos
Resend i 30 dagar." (Resend's retention on its Free, Pro and Scale plans, 2027-01-01.) **Paid** adds:

> Bokföringsunderlag för betalningar, som fakturor och kvitton, sparas så länge bokföringslagen kräver
> (för närvarande sju år), även om du raderar dina uppgifter.

### Dina rättigheter

> Du har rätt till tillgång, rättelse och, i den mån lagen tillåter, radering, begränsning och
> dataportabilitet. Kontakta {support}. Vi svarar utan onödigt dröjsmål och senast inom en månad. Du
> har också rätt att lämna klagomål till Integritetsskyddsmyndigheten (IMY), imy.se.

### Radera dina uppgifter

> Du kan själv radera alla dina uppgifter i {App} i ditt konto. Det går direkt och kan inte ångras.
> Ditt Isaly-konto delas med andra Isaly-appar, så inloggningen finns kvar tills du ber oss ta bort den
> i alla appar. Mejlar du {support} raderar vi appens uppgifter, eller hela kontot och uppgifterna i
> samtliga appar om du ber om det, inom 30 dagar. Feedback och användningsstatistik sparas separat och
> tas inte bort när du raderar dina uppgifter.

**Paid** adds:

> Har du Pro avslutas abonnemanget innan uppgifterna raderas. Fakturor och kvitton finns kvar hos
> Stripe så länge bokföringslagen kräver.

## Open points

Not decided, so there is no shared text. They stay as `[TODO: …]` in an app they concern:

- **Lawyer:** the consent text for health data, and how long the record of consent is kept.
- **Lawyer:** whether health data may be sent to an AI provider, and where it is processed.
- **Lawyer:** whether the id that usage statistics keep in the browser needs consent. The texts above
  rest on legitimate interest and do not ask.
- **Isaly:** how long feedback, usage statistics, logs and backups are kept.
