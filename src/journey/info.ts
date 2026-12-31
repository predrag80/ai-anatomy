import type { Info } from './engine';

/** Who does what on each floor of the journey, and the terms worth remembering. */
export const info: Record<string, Info> = {
  question: {
    crew: [['app', 'Aplikacija', 'šalje tvoje pitanje serveru.'], ['code', 'Python', 'na serveru prima pitanje i odlučuje kome ga prosleđuje.'], ['person', 'Inženjer', 'povezuje aplikaciju sa modelom.']],
    terms: [['Prompt', 'prompt', 'tekst koji šalješ modelu: pitanje, uputstvo i podaci.'], ['API', 'application programming interface', 'dogovoren način na koji programi razgovaraju.'], ['Server', 'server', 'računar koji stalno čeka zahteve i odgovara na njih.']],
  },
  security: {
    crew: [['code', 'Python', 'proverava poruku pre nego što stigne do modela.'], ['model', 'Mali model', 'procenjuje da li je poruka opasna.'], ['person', 'Inženjer', 'piše pravila i sam pokušava da ih probije.']],
    terms: [['Zaštitne ograde', 'guardrails', 'provere pre i posle modela koje zaustavljaju štetan sadržaj.'], ['Prompt injection', '', 'tekst koji pokušava da natera model da prekrši svoja uputstva.'], ['Prava pristupa', 'permissions', 'pravilo ko sme da vidi koji podatak. Proverava ih program, a ne model.']],
  },
  context: {
    crew: [['app', 'Baza', 'pronalazi delove teksta koji po značenju liče na pitanje.'], ['code', 'Python', 'lepi pronađeni tekst uz pitanje.'], ['person', 'Data inženjer', 'brine da dokumenti budu tačni i sveži.']],
    terms: [['RAG', 'retrieval-augmented generation', 'prvo pronađi pravi tekst, pa odgovori na osnovu njega.'], ['Kontekst', 'context window', 'sve što model vidi odjednom dok odgovara. Ima ograničenu veličinu.'], ['Vektorska baza', 'vector database', 'baza koja traži po značenju, a ne po istim rečima.']],
  },
  tokens: {
    crew: [['code', 'Python', 'jednom naredbom poziva tokenizator.'], ['code', 'Rust', 'čest je izbor za tokenizator, jer brzo seče ogromne tekstove.'], ['model', 'Model', 'dobija samo brojeve, nikada slova.']],
    terms: [['Token', 'token', 'deo teksta: reč, deo reči ili znak.'], ['Tokenizator', 'tokenizer', 'program koji seče tekst na tokene i daje im brojeve.'], ['Rečnik modela', 'vocabulary', 'spisak svih tokena koje model poznaje.']],
  },
  meaning: {
    crew: [['model', 'Model', 'svakom tokenu dodeljuje niz brojeva koji opisuje značenje.'], ['code', 'Python', 'poredi te nizove i meri koliko su blizu.'], ['chip', 'GPU', 'računa sva poređenja odjednom.']],
    terms: [['Embedding', 'embedding', 'niz brojeva koji opisuje značenje reči ili teksta.'], ['Vektor', 'vector', 'niz brojeva. Možeš da ga zamisliš kao tačku na mapi.'], ['Kosinusna sličnost', 'cosine similarity', 'mera koliko dva vektora gledaju u istom smeru.']],
  },
  attention: {
    crew: [['code', 'PyTorch', 'opisuje model kao niz množenja velikih tabela. Koristi se iz Python-a.'], ['chip', 'GPU', 'računa veze između svih reči istovremeno.'], ['model', 'Model', 'pojačava važne veze, a slabi ostale.']],
    terms: [['Pažnja', 'attention', 'računanje koliko je svaka reč važna za drugu.'], ['Transformer', 'transformer', 'vrsta neuronske mreže zasnovana na pažnji.'], ['Parametar', 'parameter', 'jedan broj u modelu. Veliki modeli ih imaju milijarde.']],
  },
  learning: {
    crew: [['code', 'Python', 'vodi petlju: pokušaj, izmeri grešku, popravi, ponovi.'], ['code', 'PyTorch', 'računa na koju stranu treba okrenuti svaki dugmić.'], ['person', 'ML inženjer', 'bira primere i prati da li se greška smanjuje.']],
    terms: [['Trening', 'training', 'učenje modela na velikom broju primera.'], ['Funkcija greške', 'loss function', 'broj koji kaže koliko je pokušaj bio loš.'], ['Gradijentni spust', 'gradient descent', 'okretanje dugmića malo po malo, uvek ka manjoj grešci.']],
  },
  power: {
    crew: [['code', 'Python', 'samo izda naređenje: „izračunaj ovo“.'], ['code', 'CUDA i C++', 'pretvaraju naređenje u programe za karticu.'], ['chip', 'GPU', 'na hiljadama jezgara istovremeno množi i sabira.']],
    terms: [['GPU', 'graphics processing unit', 'grafička kartica: mnogo malih jezgara koja rade zajedno.'], ['CUDA', '', 'NVIDIA platforma preko koje programi koriste karticu.'], ['Paralelno računanje', 'parallel computing', 'veliki posao podeljen na delove koji se rade u isto vreme.']],
  },
  words: {
    crew: [['model', 'Model', 'svakom mogućem nastavku daje verovatnoću.'], ['code', 'Python', 'bira jedan nastavak i vraća ga modelu za sledeći krug.'], ['chip', 'GPU', 'za svaki novi token ponovo prolazi kroz ceo model.']],
    terms: [['Inferencija', 'inference', 'korišćenje već naučenog modela, na primer za odgovor.'], ['Temperatura', 'temperature', 'podešavanje koliko se često bira manje verovatan nastavak.'], ['Halucinacija', 'hallucination', 'odgovor koji zvuči uverljivo, a nije tačan.']],
  },
  agent: {
    crew: [['model', 'Model', 'bira alat i kaže šta mu treba.'], ['code', 'Python', 'stvarno pokreće alat i vraća rezultat modelu.'], ['person', 'Čovek', 'odobrava važne radnje, na primer plaćanje.']],
    terms: [['Agent', 'agent', 'AI koji u više koraka koristi alate da bi završio zadatak.'], ['Poziv alata', 'tool calling', 'model napiše koji alat treba pokrenuti i sa kojim podacima.'], ['MCP', 'Model Context Protocol', 'zajednički standard za povezivanje modela sa alatima i podacima.']],
  },
  answer: {
    crew: [['code', 'Python', 'sa servera šalje odgovor deo po deo.'], ['code', 'JavaScript', 'prikazuje svaki deo na ekranu čim stigne.'], ['person', 'Inženjer', 'prati brzinu, cenu i greške.']],
    terms: [['Strimovanje', 'streaming', 'odgovor stiže deo po deo, pa ne čekaš kraj.'], ['Kašnjenje', 'latency', 'vreme od pitanja do odgovora.'], ['Nadzor', 'observability', 'praćenje rada sistema, da se kvar primeti na vreme.']],
  },
};
