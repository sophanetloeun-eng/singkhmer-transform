#!/usr/bin/env python3
"""Build the compact Khmer -> Sing Khmer lexicon used by the mini app.

Sources (fetched separately, see README):
  * Bayon-Labs/typer        data/out/lexicon.tsv, data/out/ngrams.tsv, data/raw/*
  * M0nGKol/singkhmer       data/seed/chat_words.tsv
  * chhay-sophal/Khmer-Loeun dictionary/*.json

Usage:
  python3 tools/build_lexicon.py --typer /path/to/typer --seed /path/to/singkhmer --loeun /path/to/Khmer-Loeun
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KHMER_RE = re.compile(r"[\u1780-\u17ff\u19e0-\u19ff]")
KHMER_ONLY = re.compile(r"^[\u1780-\u17ff\u19e0-\u19ff]+$")
ROMAN_OK = re.compile(r"^[a-z]+(?: [a-z]+){0,2}$")

# ---------------------------------------------------------------------------
# Hand-curated preferences (readable chat style, then a shorter chat style).
# These take priority over the raw sources and fix noisy / overly formal data.
# ---------------------------------------------------------------------------
PREFER = {
    # pronouns, particles, very common words
    "ខ្ញុំ": "knhom", "អ្នក": "neak", "យើង": "yerng", "គាត់": "kort", "គេ": "ke",
    "វា": "vea", "វិញ": "vinh", "ខ្លួន": "kloun", "គ្នា": "knea", "ឯង": "eng",
    "លោក": "lok", "នាង": "neang", "អញ": "anh", "អូន": "oun", "បង": "bong",
    "ប្អូន": "poun", "ម្ដាយ": "m'day", "ម៉ាក់": "mak", "ឪពុក": "ov puk", "ពុក": "puk",
    "ប៉ា": "pa", "កូន": "koun", "ប្រុស": "bros", "ស្រី": "srey", "ស្ត្រី": "s'trey",
    "មិត្ត": "mit", "គ្រូ": "kru", "សិស្ស": "sis",
    "បាន": "ban", "ជា": "chea", "មាន": "mean", "ដែល": "del", "នេះ": "nis",
    "នៅ": "nov", "និង": "ning", "ក្នុង": "knong", "ពី": "pi", "របស់": "robos",
    "ថា": "tha", "ការ": "kar", "តែ": "tae", "មួយ": "mouy", "ទៅ": "tov",
    "មិន": "min", "ដោយ": "doy", "នឹង": "nung", "ក៏": "kor", "ហើយ": "haey",
    "ពេល": "pel", "នោះ": "nuh", "ឲ្យ": "oy", "ឱ្យ": "oy", "ទាំង": "tang",
    "រូប": "rub", "មក": "mok", "ត្រូវ": "trov", "ឆ្នាំ": "chhnam", "យ៉ាង": "yang",
    "ធ្វើ": "tver", "គឺ": "keu", "ដល់": "dol", "លើ": "ler", "អាច": "ach",
    "ទៀត": "tiet", "ទី": "ti", "ក្រុម": "krom", "តាម": "tam", "ភាព": "pheab",
    "ច្រើន": "chreun", "ដែរ": "dae", "ទេ": "te", "ថ្មី": "thmey", "ចូល": "chol",
    "ដូច": "doch", "ខ្លាំង": "klang", "ចំនួន": "jomnoun", "ថ្ងៃ": "thngai",
    "តា": "ta", "ដើម្បី": "dermbey", "ដ៏": "do", "ប្រទេស": "brotes", "មុខ": "muk",
    "ណា": "na", "ក្រោយ": "kroy", "ចិត្ត": "chett", "ឃើញ": "khernh", "ដឹង": "deng",
    "នៃ": "ney", "បើ": "ber", "រួម": "roum", "ពួក": "puok", "ទឹក": "tek",
    "ខាង": "khang", "ជាតិ": "cheate", "ផង": "phong", "កាន់": "kan",
    "សម្រាប់": "somrab", "កំពុង": "kompong", "ជាមួយ": "jea mouy", "ឡើង": "lerng",
    "ចាប់": "jab", "យក": "yok", "អស់": "os", "ម្នាក់": "m'nak", "នា": "nea",
    "មុន": "mun", "បង្ហាញ": "bonghanh", "ពិត": "pit", "គួរ": "kour", "រឿង": "rerng",
    "ល្អ": "laor", "ចេញ": "jenh", "នាក់": "neak", "សារ": "sar", "ជាង": "cheang",
    "មើល": "meul", "ទទួល": "totuol", "តារា": "tarea", "គ្រប់": "krob",
    "កាលពី": "kalopi", "ជំងឺ": "chumngueu", "ចង់": "jong", "កាល": "kal",
    "មនុស្ស": "mnus", "រក": "rok", "ខែ": "khae", "ផងដែរ": "phong dae",
    "លេង": "leng", "បែប": "baeb", "ប៉ុន្តែ": "pontae", "អារម្មណ៍": "arom",
    "ជួយ": "chuoy", "ខ្សែ": "khsae", "រយៈ": "royeak", "នូវ": "nuv",
    "កម្ពុជា": "kampuchea", "និយាយ": "niyeay", "នាំ": "noam", "ជើង": "jerng",
    "ស្អាត": "saat", "បន្ទាប់": "bontorb", "ពិសេស": "pises", "គាំទ្រ": "koamr",
    "អ្វី": "avey", "ឈ្មោះ": "chhmous", "ថ្ងៃទី": "thngai ti", "ផ្លូវ": "phlouv",
    "ដាក់": "dak", "បន្ត": "bantor", "ភ្នំពេញ": "phnom penh", "ដៃ": "dai",
    "តែង": "taeng", "ផ្ទះ": "pteah", "ណាស់": "nas", "ធំ": "thom",
    "គ្រាប់": "kreab", "ខេត្ត": "khett", "ក្រុមហ៊ុន": "kromhon", "លើក": "lerk",
    "លាន": "lean", "បទ": "bot", "ប្រើ": "brer", "ក្មេង": "kmeng", "ទោះ": "tuoh",
    "ប៉ុណ្ណោះ": "bonnaoh", "ឡើយ": "lery", "ស្រស់": "sras", "បំផុត": "bamphot",
    "ឆ្លង": "chlong", "មែន": "men", "ផល": "phal", "ពីរ": "pir", "កម្ម": "kamm",
    "ល្បី": "lbi", "តម្លៃ": "tamley", "ប្រកួត": "brakuot", "ថៃ": "thai",
    "ព្រោះ": "pruoh", "រហូត": "rohot", "បី": "bey", "រៀប": "reab", "រួច": "ruoch",
    "ហេតុ": "het", "ផ្សេង": "pseng", "រាង": "reang", "គូ": "ku",
    "បញ្ជាក់": "banhcheak", "ចំពោះ": "champuoh", "ដំណើរ": "damnaeur",
    "នៅក្នុង": "nov knong", "បន្ថែម": "bonthaem", "ចម្រៀង": "chamrieng", "ថត": "that",
    "ខណៈ": "khanak", "គិត": "kit", "ទើប": "taub", "លេខ": "lekh", "ជាក់": "cheak",
    "ជាច្រើន": "chea chreun", "ត្រឹម": "troem", "បាល់": "bal", "ប្រាក់": "brak",
    "កើត": "kaeut", "កម្មវិធី": "kammovithi", "កន្លែង": "konlaeng", "ទុក": "tuk",
    "សុខ": "sok", "អាហារ": "aha", "ភាគ": "pheak", "ស៊ី": "sei", "ចុះ": "jos",
    "ក្រោម": "krom", "កាត់": "kat", "ចិន": "chen", "សង្គម": "sangkom",
    "ទាក់": "teak", "ដុល្លារ": "dollear", "បញ្ហា": "banhhea", "សូម": "som",
    "ដើម": "derm", "ចុង": "jong", "ពេញ": "penh", "ការងារ": "ka ngea", "ជូន": "jun",
    "តំបន់": "tamban", "ពេទ្យ": "pet", "ធ្លាប់": "thloab", "ដំបូង": "dombong",
    "ចាំ": "cham", "អាយុ": "ah yuk", "បើក": "berk", "ម៉ោង": "mong", "ឈ្នះ": "chneah",
    "ផ្ទាល់": "ph'tal", "ព្រម": "prom", "ប្រចាំ": "b'cham", "លក់": "lok",
    "បង្ហោះ": "bonghuoh", "ទាន់": "tean", "គ្រោះ": "kruoh", "តាំង": "tang",
    "ព័ត៌មាន": "poatrmean", "ថ្នាក់": "thnak", "គ្រួសារ": "kruosar", "ស្គាល់": "skal",
    "ខ្លះ": "khlah", "រាល់": "rorl", "ពិភព": "piphob", "មាត់": "meat",
    "ការប្រកួត": "kar brakuot", "រង្វាន់": "rongvean", "ថែ": "thae",
    "បច្ចុប្បន្ន": "bachchobann", "សម្រេច": "samrech", "ករណី": "karonei",
    "ប៉ុន្មាន": "ponman", "ម្ចាស់": "mcheas", "កន្លង": "kanlong", "ក្រៅ": "krau",
    "ដី": "dey", "កា": "ka", "ជី": "chi", "ទិញ": "tinh", "ប្រាស់": "bras",
    "ស្លាប់": "slab", "បុរស": "boros", "រស់": "rous", "គ្មាន": "kmean",
    "សម្រស់": "samros", "ដង": "dang", "ច្បាស់": "chbas", "ប្រភេទ": "prophet",
    "គ្រឿង": "kroeang", "ការពារ": "karopear", "ជួប": "chuob", "ទេស": "tes",
    "ពាន": "pean", "ពាក់": "peak", "ស្ថិត": "sthet", "ខ្ពស់": "kpous", "យោង": "young",
    "ឡូវ": ["lov", "lv"],
    "ហត់": "hot",
    # everyday chat vocabulary
    "សួស្តី": "sursdey", "សួស្ដី": "sursdey", "អរគុណ": "arkun", "សូមអរគុណ": "som arkun",
    "សុខសប្បាយ": "sok sabay", "សប្បាយ": "sabay", "សុខភាព": "sokhapheap",
    "ញ៉ាំ": "nham", "បាយ": "bay", "ញ៉ាំបាយ": "nham bay", "ផឹក": "phuek",
    "ម៉េច": "mech", "ម្ដេច": "mdech", "យ៉ាងម៉េច": "yang mech", "ចឹង": "jeng",
    "អ៊ីចឹង": "ei jeng", "ហ្នឹង": "hneng", "ហ្នុង": "hnong", "នុះ": "nuh", "នេះ": "nis",
    "អី": "ey", "អើយ": "ery", "ចាស": "chas", "បាទ": "bat", "អត់": "ot",
    "ណា": "na", "ពេលណា": "pel na", "ថ្ងៃនេះ": "thngai nis", "ស្អែក": "saek",
    "ម្សិលមិញ": "msel minh", "ម្សិល": "msel", "មិញ": "menh", "ឥឡូវ": "ey lov",
    "ព្រឹក": "prek", "ល្ងាច": "lngach", "យប់": "yub", "ថ្ម": "thmor",
    "ឆ្ងាញ់": "chhnganh", "ថ្លៃ": "thlai", "ថោក": "thaok", "ឆ្ងាយ": "chngay",
    "ជិត": "jit", "ពេក": "pek", "ខ្មែរ": "khmer", "ស៊ីង": "sing",
    "កាហ្វេ": "kafe", "ទឹកកក": "tek kok", "ម៉ូតូ": "moto", "ឡាន": "lan",
    "ផ្សារ": "psar", "ហាង": "hang", "លុយ": "luy", "ថ្លៃ": "thlai",
    "រវល់": "rovol", "ទំនេរ": "tomne", "នឹក": "nik", "ខឹង": "khg",
    "ពិបាក": "pibak", "ងាយ": "ngay", "ឆាប់": "chhab", "យឺត": "yeut",
    "ប្រាប់": "brab", "ឆ្លើយ": "chleuy", "ផ្ញើ": "pnher", "សក់": "sok",
    "ស្រលាញ់": "srolanh", "ស្រឡាញ់": "srolanh", "ស្អែក": "saek",
    "ចូលចិត្ត": "chol chet", "ធ្វើការ": "tver kar", "ទូរស័ព្ទ": "turasap",
    "ថ្ងៃនេះ": "thngai nis", "យ៉ាងម៉េច": "yang mech",
    "សាលា": "sala", "រៀន": "rean", "កុំ": "kom", "ភ្លេច": "phlech",
    "ក្រុង": "krong", "ទូ": "tu", "ពារ": "pear", "ជំនួយ": "jomnouy",
    "អាកាសធាតុ": "akas thiet", "អាកាស": "akas", "កីឡា": "keila",
    "សិក្សា": "seksa", "ភ្ញាក់": "phnheak", "ងារ": "ngear", "ហ៊ុន": "hon",
    "សកម្ម": "sakamm", "ធម្ម": "thomm",
    # calendar, polite particles, everyday nouns that the corpus spells awkwardly
    "សប្តាហ៍": "sabtao", "សប្ដាហ៍": "sabtao", "ថ្ងៃសៅរ៍": "thngai sao",
    "សៅរ៍": "sao", "ចន្ទ": "chan", "អង្គារ": "angkea", "ព្រហស្បតិ៍": "proh",
    "សុក្រ": "sok", "អាទិត្យ": "atit", "ហ៎": "ha", "នែ": "nae", "អើ": "ae",
    "ពិសារ": "pisa", "សាកលវិទ្យាល័យ": "sakalovityealay",
    "ភោជនីយដ្ឋាន": "phouchniyathan", "មាន់": "moan", "ឱសថ": "aosath",
    "ទឹកដោះគោ": "tek daoh ko", "គោ": "ko", "បឋមសិក្សា": "batham seksa",
    "មធ្យមសិក្សា": "mothyom seksa",
    # chat particles written with signs (bantoc / toandakhiat) and casual spellings
    "អញ្ចឹង": "anh jeng", "ខ្មាស់": "khmas", "ណា៎": "na", "ចាស៎": "chas", "ហី": "hei",
    "ហ៊ី": "hi", "ហ្អី": "hei", "អុី": "ey",
    # everyday words the corpus mangles or leaves out
    "អង់គ្លេស": "angkles", "អង់": "ang", "គ្លេស": "kles", "សមុទ្រ": "samot",
    "ត្រជាក់": "tracheak", "ប្តី": "bdey", "ប្រពន្ធ": "prapun", "ភក្តិ": "pheak",
    "ភ័ក្តិ": "pheak", "ងងុយ": "ngonguy", "ដូច្នេះ": "doch nis", "ដូច្នោះ": "doch nuh",
    "សាស្ត្រ": "sastr", "អក្សរសាស្ត្រ": "aaksar sastr", "អក្សរសាស្ត្រខ្មែរ": "aaksar sastr khmer",
    "អក្ខរាវិរុទ្ធ": "akkharavirut", "សំណេរ": "samner", "យុវជន": "yuvochon",
    "វិនាទី": "vinati", "វិនា": "vinea", "ប៉ុណ្ណា": "bonna", "ប៉ុណ្ណឹង": "bonneng",
    "សាច់ញាតិ": "sach nheat", "ញាតិ": "nheat", "បុណ្យ": "bon", "ភ្ជុំ": "phchom",
    "បិណ្ឌ": "ben", "ភ្ជុំបិណ្ឌ": "phchom ben", "ចូលឆ្នាំ": "chol chhnam",
    "បុណ្យចូលឆ្នាំ": "bon chol chhnam", "បុណ្យភ្ជុំបិណ្ឌ": "bon phchom ben",
    # months
    "មករា": "mokarea", "កុម្ភៈ": "kompheak", "មីនា": "mina", "មេសា": "mesa",
    "ឧសភា": "osaphea", "មិថុនា": "mithona", "កក្កដា": "kakkada", "សីហា": "seiha",
    "កញ្ញា": "kanhnha", "តុលា": "tola", "វិច្ឆិកា": "vichchheka", "ធ្នូ": "thnu",
    # tech words: chat users type these in Latin or phonetic Sing Khmer
    "កុំព្យូទ័រ": "computer", "អ៊ីនធឺណិត": "internet", "ហ្វេសប៊ុក": "facebook",
    "យូធូប": "youtube", "តុកតុក": "tiktok", "ធីកតុក": "tiktok",
    "តេឡេក្រាម": "telegram", "ហ្គេម": "game",
}

SHORT = {
    "ខ្ញុំ": "knh", "អ្នក": "nk", "យើង": "yg", "ចង់": "jg", "ទៅ": "tv", "នៅ": "nv",
    "ហើយ": "hz", "ទៀត": "tt", "និង": "ng", "នឹង": "ng", "ដែល": "dl", "ដល់": "dl",
    "បាន": "bn", "ក៏": "k", "មក": "mk", "រក": "rk", "យក": "yk", "ជា": "jea",
    "ចឹង": "jg", "ដឹង": "dg", "មួយ": "muy", "ផង": "pg", "មិន": "mn", "លេង": "lg",
    "និយាយ": "yy", "ជួយ": "juy", "ល្អ": "lo", "សប្បាយ": "sby", "ស្រលាញ់": "sl",
    "ស្រឡាញ់": "sl", "បង": "bg", "សម្រាប់": "srab", "កំពុង": "kpg", "ជាមួយ": "jmouy",
    "អរគុណ": "akun", "ញ៉ាំ": "nham", "ទឹក": "tek", "ថ្មី": "tmey", "ផ្ទះ": "ptas",
    "ធ្វើ": "tver", "គ្នា": "knea", "ហ្នឹង": "hning", "អី": "ey", "អ្វី": "avey",
    "ចេញ": "jenh", "ដើម្បី": "dmb", "ម្នាក់": "mnak", "ដោយ": "doy", "តែ": "tae",
    "ទាំង": "tang", "អាច": "ach", "ឆ្នាំ": "chnam", "ត្រូវ": "trv", "ប្រទេស": "brotes",
    "របស់": "rbos", "គាត់": "kort", "លោក": "lok", "គេ": "ke", "ទេ": "te",
    "អត់": "ot", "បាទ": "bat", "ចាស": "ja", "ចាស៎": "ja", "សួស្តី": "sursdey",
    "អញ្ចឹង": "anh jg", "ស៊ីងខ្មែរ": "sing khmer",
}

# Merge short chat spellings into the preferred table so one combined preference
# source controls both readable and short word selection.
PREFER.update(SHORT)

# Extra words / spellings missing from the upstream lexicon.
EXTRA = {
    "សួស្តី": (3000, ["sursdey", "suosdey", "susdey"]),
    "សួស្ដី": (3000, ["sursdey", "suosdey", "susdey"]),
    "ញ៉ាំ": (2600, ["nham", "nyam", "nhoam"]),
    "បាយ": (2000, ["bay", "bai"]),
    "ម៉េច": (1500, ["mech", "mix"]),
    "ម្ដេច": (800, ["mdech", "m'dech"]),
    "យ៉ាងម៉េច": (600, ["yang mech", "yangmech"]),
    "អូន": (900, ["oun", "on"]),
    "ចាស": (1000, ["chas", "ja", "jah"]),
    "ហ្នឹង": (1200, ["hneng", "hning", "nhung"]),
    "ហ្នុង": (800, ["hnong", "hnung"]),
    "អ៊ីចឹង": (800, ["ei jeng", "i jeng", "ich jeng"]),
    "ចឹង": (1500, ["jeng", "jg", "jing"]),
    "ម្សិលមិញ": (700, ["msel minh", "msil minh"]),
    "ម្សិល": (600, ["msel", "msil"]),
    "មិញ": (500, ["menh"]),
    "ស្អែក": (900, ["saek", "saaek"]),
    "ផឹក": (500, ["phuek", "phuk"]),
    "ស៊ីង": (500, ["sing"]),
    "ស៊ីងខ្មែរ": (100, ["sing khmer"]),
    "ខ្មែរ": (3000, ["khmer", "khmaer"]),
    "ផ្សារ": (800, ["psar", "phsar"]),
    "កាហ្វេ": (500, ["kafe", "kafae"]),
    "ប៉ា": (700, ["pa"]),
    "ម៉ាក់": (900, ["mak"]),
    "បងប្រុស": (500, ["bong bros", "bang bros"]),
    "បងស្រី": (500, ["bong srei", "bang srei"]),
    "មិត្តភក្តិ": (200, ["mit pheak", "mit phak"]),
    "មួយរយ": (300, ["mouy roy", "muy roy"]),
    "មួយពាន់": (300, ["mouy poan", "muy poan"]),
    "ម្ភៃ": (100, ["mphey", "mouy phei"]),
    "សាមសិប": (100, ["sam sep", "samsip"]),
    "ប្រាំមួយ": (100, ["pram mouy"]),
    "ប្រាំពីរ": (100, ["pram pir", "pram pi"]),
    "ប្រាំបី": (100, ["pram bei"]),
    "ប្រាំបួន": (100, ["pram buon"]),
    "ល្អៗ": (200, ["laor laor", "laor2"]),
    "ឆ្ងាញ់ៗ": (20, ["chhnganh chhnganh"]),
    "ហ៎": (600, ["ha", "hoh", "hor"]),
    "នែ": (500, ["nae", "ne"]),
    "សប្តាហ៍": (800, ["sabtao", "sabta", "saptah"]),
    "សប្ដាហ៍": (800, ["sabtao", "sabta", "saptah"]),
    "អញ្ចឹង": (1200, ["anh jeng", "an jeng", "anhjeng"]),
    "ខ្មាស់": (300, ["khmas", "kmas"]),
    "អង់គ្លេស": (700, ["angkles", "english", "ang kles"]),
    "អង់": (300, ["ang"]),
    "គ្លេស": (150, ["kles"]),
    "ណា៎": (600, ["na"]),
    "ចាស៎": (500, ["chas", "ja", "jah"]),
    "ហី": (400, ["hei", "hai"]),
    "ហ៊ី": (200, ["hi"]),
    "ហ្អី": (200, ["hei"]),
    "អុី": (300, ["ey", "ei"]),
    "សមុទ្រ": (500, ["samot", "samut"]),
    "ត្រជាក់": (300, ["tracheak", "trocheak"]),
    "ប្តី": (500, ["bdey", "bdei"]),
    "ប្រពន្ធ": (500, ["prapun", "braponthor"]),
    "ភក្តិ": (200, ["pheak"]),
    "ភ័ក្តិ": (200, ["pheak"]),
    "ងងុយ": (200, ["ngonguy"]),
    "ដូច្នេះ": (500, ["doch nis", "dochnis"]),
    "ដូច្នោះ": (300, ["doch nuh"]),
    "សាស្ត្រ": (300, ["sastr"]),
    "អក្សរសាស្ត្រ": (300, ["aaksar sastr", "oksar sastr"]),
    "អក្ខរាវិរុទ្ធ": (100, ["akkharavirut"]),
    "សំណេរ": (200, ["samner"]),
    "យុវជន": (200, ["yuvochon"]),
    "វិនាទី": (200, ["vinati", "vineati"]),
    "ប៉ុណ្ណា": (300, ["bonna"]),
    "ប៉ុណ្ណឹង": (300, ["bonneng", "bonnaeng"]),
    "សាច់ញាតិ": (150, ["sach nheat"]),
    "ញាតិ": (200, ["nheat"]),
    "បុណ្យ": (600, ["bon"]),
    "ភ្ជុំ": (150, ["phchom"]),
    "បិណ្ឌ": (150, ["ben"]),
    "ភ្ជុំបិណ្ឌ": (200, ["phchom ben"]),
    "ចូលឆ្នាំ": (200, ["chol chhnam"]),
    "បុណ្យចូលឆ្នាំ": (200, ["bon chol chhnam"]),
    "បុណ្យភ្ជុំបិណ្ឌ": (200, ["bon phchom ben"]),
    "មករា": (200, ["mokarea", "mokara"]),
    "កុម្ភៈ": (200, ["kompheak", "komphe"]),
    "មីនា": (200, ["mina"]),
    "មេសា": (200, ["mesa"]),
    "ឧសភា": (150, ["osaphea"]),
    "មិថុនា": (150, ["mithona"]),
    "កក្កដា": (150, ["kakkada"]),
    "សីហា": (150, ["seiha"]),
    "កញ្ញា": (200, ["kanhnha"]),
    "តុលា": (150, ["tola"]),
    "វិច្ឆិកា": (150, ["vichchheka"]),
    "ធ្នូ": (150, ["thnu"]),
    "កុំព្យូទ័រ": (300, ["computer", "kompyutoar"]),
    "អ៊ីនធឺណិត": (300, ["internet", "inthuenet"]),
    "ហ្វេសប៊ុក": (300, ["facebook", "feisbuk"]),
    "យូធូប": (300, ["youtube", "yuthub"]),
    "តុកតុក": (200, ["tiktok", "toktok"]),
    "ធីកតុក": (200, ["tiktok", "thiktok"]),
    "តេឡេក្រាម": (200, ["telegram"]),
    "ហ្គេម": (200, ["game", "gem"]),
}


def fold_key(word: str) -> str:
    """Orthographic twins share preferences: ត/ដ subscript, ឲ/ឱ."""
    w = unicodedata.normalize("NFC", word)
    w = w.replace("\u17d2\u178a", "\u17d2\u178f")  # ្ដ -> ្ត
    w = w.replace("\u17b2", "\u17b1")  # ឲ -> ឱ
    return w


FOLD_PREFER = {}
for _w, _v in PREFER.items():
    FOLD_PREFER.setdefault(fold_key(_w), _v)
FOLD_SHORT = {}
for _w, _v in SHORT.items():
    FOLD_SHORT.setdefault(fold_key(_w), _v)


def clean_word(w: str) -> str:
    w = unicodedata.normalize("NFC", w)
    return "".join(ch for ch in w if KHMER_RE.match(ch))


def clean_roman(r: str) -> str:
    r = r.strip().lower().replace("'", "").replace("’", "").replace("‘", "")
    r = re.sub(r"\s+", " ", r)
    if not r or not ROMAN_OK.match(r):
        return ""
    return r


def has_vowel(s: str) -> bool:
    return any(c in "aeiou" for c in s)


def acceptable_readable(s: str) -> bool:
    if not s or len(s.replace(" ", "")) < 2:
        return False
    return has_vowel(s)


def build(typer: Path, seed: Path, loeun: Path):
    sources = defaultdict(lambda: {"seed": [], "user": [], "hand": [], "mobile": [], "loeun": [], "typer": []})
    freq = defaultdict(int)

    # 1. Typer data/out: lexicon + unigram counts
    out = typer / "data" / "out"
    if not (out / "lexicon.tsv").exists():
        raise SystemExit("Run `python3 data/build.py` in the typer checkout first.")
    for line in (out / "lexicon.tsv").open(encoding="utf-8"):
        k, _, v = line.rstrip("\n").partition("\t")
        k = clean_word(k)
        if not k:
            continue
        for r in v.split(","):
            r = clean_roman(r)
            if r:
                sources[k]["typer"].append(r)
    for line in (out / "ngrams.tsv").open(encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) == 3 and p[0] == "1":
            w = clean_word(p[1])
            if w and KHMER_ONLY.match(w):
                freq[w] += int(p[2])

    # 2. Typer raw ordered sources (preference order is meaningful)
    def read_pairs(path: Path, sep: str, key: str):
        if not path.exists():
            return
        for line in path.open(encoding="utf-8"):
            kh, _, rs = line.partition(sep)
            kh = clean_word(kh)
            if not kh:
                continue
            for r in rs.split(","):
                r = clean_roman(r)
                if r and r not in sources[kh][key]:
                    sources[kh][key].append(r)

    read_pairs(typer / "data" / "raw" / "user-romans.txt", "=", "user")
    read_pairs(typer / "data" / "raw" / "hand-romans.txt", "=", "hand")

    # 3. Raw mobile keyboard data (ordered oth)
    raw_path = typer / "data" / "raw" / "mobile-keyboard-data.json"
    if raw_path.exists():
        raw = json.loads(raw_path.read_text(encoding="utf-8"))
        for x in raw:
            if x.get("lang") == 0 and x.get("gram") == 1:
                w = clean_word(x["word"])
                if not w:
                    continue
                for r in x.get("oth", []):
                    r = clean_roman(r)
                    if r and r not in sources[w]["mobile"]:
                        sources[w]["mobile"].append(r)

    # 4. singkhmer seed (curated chat spellings, preference order is meaningful)
    seed_path = seed / "data" / "seed" / "chat_words.tsv"
    if seed_path.exists():
        for line in seed_path.open(encoding="utf-8"):
            if line.startswith("#") or not line.strip():
                continue
            p = line.rstrip("\n").split("\t")
            if len(p) < 3:
                continue
            w = clean_word(p[0])
            if not w:
                continue
            for r in p[2].split(","):
                r = clean_roman(r)
                if r and r not in sources[w]["seed"]:
                    sources[w]["seed"].append(r)
            # compound seed entries get a healthy unigram weight
            if len(p[0].split()) == 1 or w not in freq or freq[w] < 300:
                freq[w] = max(freq[w], 350)

    # 5. Khmer-Loeun dictionary (lower priority variants)
    for f in sorted(glob.glob(str(loeun / "dictionary" / "*.json"))):
        if f.endswith("index.json"):
            continue
        try:
            d = json.loads(Path(f).read_text(encoding="utf-8"))
        except Exception:
            continue
        for r, vals in d.items():
            r = clean_roman(str(r))
            if not r:
                continue
            for kh in ([vals] if isinstance(vals, str) else vals):
                kh = clean_word(str(kh))
                if kh and r not in sources[kh]["loeun"]:
                    sources[kh]["loeun"].append(r)

    # 6. Extras
    for w, (count, variants) in EXTRA.items():
        w = clean_word(w)
        if not w:
            continue
        freq[w] = max(freq[w], count)
        for r in variants:
            r = clean_roman(r)
            if r and r not in sources[w]["seed"]:
                sources[w]["seed"].append(r)

    # ------------------------------------------------------------------
    # Assemble entries
    # ------------------------------------------------------------------
    entries = {}
    curated_words = set()
    all_words = set(freq) | set(sources) | set(EXTRA) | set(PREFER) | set(SHORT)
    stats = {"missing_spelling": 0}

    for w in sorted(all_words):
        if not KHMER_ONLY.match(w) or len(w) < 1:
            continue
        if any(ch in w for ch in "។៕៖ៗ៘៙៚"):
            continue
        src = sources[w]
        ordered = []
        seen = set()
        for key in ("seed", "user", "hand", "mobile", "loeun", "typer"):
            for r in src[key]:
                if r not in seen:
                    seen.add(r)
                    ordered.append(r)
        fk = fold_key(w)
        preferred = FOLD_PREFER.get(fk)
        preferred_values = []
        if isinstance(preferred, (list, tuple)):
            preferred_values = [clean_roman(v) for v in preferred if isinstance(v, str) and v]
        elif preferred:
            preferred_values = [clean_roman(preferred)]
        readable = preferred_values[0] if preferred_values else None
        preferred_short = preferred_values[1] if len(preferred_values) > 1 else None
        short_pref = FOLD_SHORT.get(fk) or preferred_short
        # Hand-curated words that never appear in the corpus still need a spelling.
        extra_preferences = preferred_values + ([clean_roman(short_pref)] if short_pref else [])
        for extra_r in extra_preferences:
            if extra_r and extra_r not in seen:
                seen.add(extra_r)
                ordered.insert(0, extra_r)
        if not ordered:
            stats["missing_spelling"] += 1
            continue

        if not readable:
            for r in ordered:
                if acceptable_readable(r):
                    readable = r
                    break
        if not readable:
            readable = ordered[0]
        short = clean_roman(short_pref) if short_pref else readable
        if short not in ordered:
            ordered.insert(0, short)
        if readable not in ordered:
            ordered.insert(0, readable)

        # Alternatives: ordered source spellings, skipping the chosen two.
        alts = []
        for r in ordered:
            if r in (readable, short) or r in alts:
                continue
            alts.append(r)
            if len(alts) == 3:
                break

        f = int(freq.get(w, 1))
        # Curated words get a small frequency floor so the segmenter prefers them
        # over accidental splits into rarer pieces.
        if fk in FOLD_PREFER and f < 120:
            f = 120
        # Keep the lexicon lean: rare corpus-only words (seen once) are handled by the
        # rule-based romanizer at runtime. Curated / seed / extra words always stay.
        curated = w in EXTRA or fk in FOLD_PREFER or fk in FOLD_SHORT or bool(src["seed"]) or bool(src["user"])
        if f < 2 and not curated:
            continue
        # Quantise frequency to keep the file small but stable for segmentation.
        if f > 100:
            f = int(round(f / 10.0)) * 10
        # Alternatives are only useful for words people actually meet often.
        if f < 60 and not curated:
            alts = []
        else:
            alts = alts[:2]
        entries[w] = [max(f, 1), readable, short, "|".join(alts)]
        if curated:
            curated_words.add(w)

    # Compounding rule: if a word is not itself curated, but splits cleanly into two
    # curated words (e.g. សាលារៀន = សាលា + រៀន), let the segmenter compose it from
    # the curated parts instead of trusting a noisy corpus compound spelling.
    dropped = 0
    for w in list(entries):
        if w in curated_words or len(w) < 4:
            continue
        for cut in range(2, len(w) - 1):
            a, b = w[:cut], w[cut:]
            if a in entries and b in entries and a in curated_words and b in curated_words:
                del entries[w]
                dropped += 1
                break

    # ------------------------------------------------------------------
    # Emit assets/js/lexicon.js
    # ------------------------------------------------------------------
    payload = json.dumps(entries, ensure_ascii=False, separators=(",", ":"))
    out_js = ROOT / "assets" / "js" / "lexicon.js"
    out_js.parent.mkdir(parents=True, exist_ok=True)
    out_js.write_text(
        "/* Generated by tools/build_lexicon.py — do not edit by hand.\n"
        "   Data: Bayon-Labs/typer (MIT), M0nGKol/singkhmer seed (CC BY 4.0), Khmer-Loeun (MIT). */\n"
        "window.SING_KH_LEXICON = " + payload + ";\n",
        encoding="utf-8",
    )
    print(f"words: {len(entries)}  missing_spelling: {stats['missing_spelling']}  compounds_composed: {dropped}")
    print(f"assets/js/lexicon.js: {out_js.stat().st_size / 1024:.0f} KB")
    return entries


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--typer", type=Path, required=True)
    ap.add_argument("--seed", type=Path, required=True)
    ap.add_argument("--loeun", type=Path, required=True)
    args = ap.parse_args()
    build(args.typer, args.seed, args.loeun)


if __name__ == "__main__":
    main()
