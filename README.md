# Word Screener

![Landing page](.github/screenshot.png)

<https://bastian.github.io/Word-Screener>

A simple web-app to find words missing in your English vocabulary. It's intended
for users who are non-native English speakers but already have a good
understanding of the language.

## Intro

### How it works

The website shows you one word at a time and asks you to rate it as either
"Don't know" or "Know". Whenever a word is marked as "Don't know", it is
collected into a list of unknown words.

What you do with this list is up to you. The intended use-case (how I do it)
is transferring these words into a flashcard app (e.g., Anki). The website
allows you to mark words in the unknown list as "transferred", which will remove
them from the list of unknown words.

### What words are included?

The pool contains words that at least 90% of native speakers know, which comes
out to 31,061 lemmas (words).

Words are shown at random but weighted by frequency, i.e. words that are more
frequent are much more likely to be shown than words with a low frequency.

For those who are interested in more details, the process of how the word pool
is built and in which order words are shown is described at the end of this
README.

### Data storage

Your ratings are stored in your browser's local storage on your device. You can
export (download) and import your progress, which is needed when you switch
devices and is highly recommended as a backup.

For your convenience, the website is hosted at
<https://bastian.github.io/Word-Screener>, but you can also just download the
self-contained `index.html` file and open it locally in your browser.

## Technical details

You can stop reading here if you are not interested in the technical details.

### Data source

The word pool is built from the
[word prevalence norms for 62,000 English lemmas][word-prevalence-norms] by
Brysbaert, Mandera, McCormick & Keuleers (2019). In a crowdsourced study with
over 220,000 participants, they measured **word prevalence** for ~62,000 English
lemmas: the share of native speakers who know a word (`pknown`). The published
dataset also includes each word's **Zipf frequency** from the SUBTLEX-US
subtitle corpus: `zipf = log10(occurrences per billion words)`, so Zipf 4 means
roughly 10 occurrences per million words (everyday vocabulary) and Zipf 2 means
0.1 per million (rare).

`build_dataset.py` downloads the dataset from
[osf.io/g4xrt](https://osf.io/g4xrt/), lowercases the lemmas (deduplicating case
variants like _TRUE_/_true_), keeps the word/pknown/zipf columns, and writes the
full 61,853-lemma list to `words.csv` (including words below the prevalence
cutoff).

`build.js` then embeds only words with `pknown >= 0.90` (31,061) into
`index.html`. The result is a single self-contained HTML file that works
offline.

### Draw order

Words are drawn randomly and without replacement, with probability
proportional to `frequency^0.5` (equal to `10^(zipf/2)`).

The square root is a deliberate compromise between two bad extremes. Drawing
by raw frequency would make the first sessions a monotonous parade of trivial
words. A uniform shuffle would ignore that an unknown _frequent_ word is the
most valuable find there is. The exponent 0.5 halves distances on the
log-frequency scale: a word that occurs 100× more often is only 10× more
likely to be drawn.

In practice, this plays out as follows: roughly half of the first 100 draws
are everyday words (Zipf >= 4) with rarer words sprinkled in between, and the
mix shifts gradually toward the rare end as the frequent words get used up. A
mid-frequency word like _apron_ (Zipf 3.4) typically appears around draw
10,000-12,000 but can just as well show up within the first 1,000.

### Meaning lookup

"Show meaning" fetches English definitions from the free
[dictionaryapi.dev](https://dictionaryapi.dev). If the lookup fails or the word
is missing there, the panel still offers dict.cc and Wiktionary links. Words
whose meaning was revealed before deciding are flagged in the stored rating. Do
with that information whatever you want.

### Storage format

All progress lives under the localStorage key `word-screener-v1` as a single
JSON object:

```json
{
  "decisions": {
    "apron": { "s": "unknown", "t": 1783876909129, "r": 1 },
    "moisture": { "s": "known", "t": 1783876912456 },
    "aardvark": { "s": "unknown", "t": 1783876915789, "tr": 1 }
  }
}
```

`s` is the rating (`known` / `unknown` / `ignored`), `t` the timestamp, `r`
marks that the meaning was revealed before deciding, and `tr` marks an unknown
word as transferred. The export/import feature on the Data tab reads and
writes exactly this object.

## Development

Everything is plain HTML/JS with no dependencies; `index.html` is generated
from `template.html`, the scripts in `src/`, and `words.csv`:

```sh
node build.js # words.csv + template.html + src/*.js -> index.html
node test.js  # unit tests for the draw logic
```

To regenerate `words.csv` from the original dataset:

```sh
python3 build_dataset.py # needs Python with pandas + openpyxl
```

Adjust `PKNOWN_MIN` in `build.js` if you want a stricter or looser pool.

## License

- **Code**: [MIT](LICENSE).
- **Data** (`words.csv` and the dataset embedded in `index.html`): adapted
  from [Word prevalence norms for 62,000 English lemmas][word-prevalence-norms]
  by Marc Brysbaert, Paweł Mandera, Samantha F. McCormick & Emmanuel Keuleers,
  retrieved from [osf.io/g4xrt](https://osf.io/g4xrt/), licensed
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
  Changes: lowercased and case-deduplicated, reduced to the word/Pknown/Zipf
  columns, sorted by frequency; the copy embedded in `index.html` is
  additionally filtered to Pknown ≥ 0.90. The adapted data is likewise
  CC BY-NC-SA 4.0.

[word-prevalence-norms]: https://doi.org/10.3758/s13428-018-1077-9
