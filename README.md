<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="Wardriving // Converter: the Ringmast4r top hat turns under three pulsing Wi-Fi arcs while wardriving files tumble in from the left in five formats, pass behind the hat, and leave on the right as one tidy row of identical CSV sheets">
</p>

<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;6 KINDS OF FILE IN, 1 CSV OUT&nbsp;&nbsp;·&nbsp;&nbsp;250,000 NETWORKS IN 17.8 SECONDS&nbsp;&nbsp;·&nbsp;&nbsp;CHECKED ON DECEMBER 11, 2026</p>

<p align="center">
<a href="#-what_it_reads"><img src="https://img.shields.io/badge/Reads-KML_%C2%B7_KMZ_%C2%B7_WiGLE_%C2%B7_Kismet_%C2%B7_text-80246C?style=for-the-badge&labelColor=000000" alt="Reads KML, KMZ, WiGLE CSV, Kismet netxml and text lists"></a>
<a href="#-the_csv_it_writes"><img src="https://img.shields.io/badge/Writes-one_CSV%2C_10_columns-80246C?style=for-the-badge&labelColor=000000" alt="Writes one CSV with ten columns"></a>
<a href="#-quick_start"><img src="https://img.shields.io/badge/Needs-Python_3%2C_nothing_else-000000?style=for-the-badge&labelColor=000000" alt="Needs Python 3 and nothing else"></a>
<a href="#-quick_start"><img src="https://img.shields.io/badge/Launchers-Windows_%C2%B7_Linux_%C2%B7_macOS-000000?style=for-the-badge&labelColor=000000" alt="Launchers for Windows, Linux and macOS"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/Code-MIT-000000?style=for-the-badge&labelColor=000000" alt="The code is under the MIT licence"></a>
</p>

<br>

## `> what_is_this`

```text
you@laptop:~$ cat wardriving-converter.txt

  NAME:      Wardriving // Converter
  READS:     KML, KMZ, WiGLE CSV, Kismet .netxml, tables with named columns, plain text lists
  WRITES:    one CSV with the same ten columns, for each file or for a whole folder
  KEEPS:     everything on your own disk: no upload, no account, no size limit of its own
  NEEDS:     Python 3 and nothing else
  STATUS:    [ working ] checked on December 11, 2026 with a made-up drive of 250,000 networks
```

Every wardriving app saves in its own format. WiGLE writes a CSV with a line of its own on top, Kismet's older logs are XML, and half the rest export KML. This is one Python file that reads them and writes a plain CSV with the same ten columns every time, so a spreadsheet, a database or a map can take the whole pile at once.

It runs on your own machine. Nothing is uploaded, and the only limit on size is your memory.

`Cross-platform` [`Python`](https://www.python.org/) `GIS` `Wardriving` `WiGLE` `Kismet` `KML` `CSV` - every wardrive file into one CSV, on your own machine.

<br>

## `> screens`

<p align="center"><img src="docs/media/demo.webp" width="100%" alt="The converter in a terminal: it takes six files one after the other, says which format each one is and how many networks it found, then writes 250,000 networks into one merged CSV and reports success"></p>

One run, as it happened on December 11, 2026: what the converter printed, played back at the speed it came (17.8 seconds). [The same lines as text](docs/sample-run.txt).

The drive in it is made up. 250,000 networks with circus names around Null Island, the point at 0° N, 0° E where there is only sea, and every MAC address starts with `02`, the mark of an address somebody made up. [`tools/readme/make_samples.py`](tools/readme/make_samples.py) writes the same six files on your machine.

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-formats.webp" width="100%" alt="It works out what each file is: the run names six files and the format it detected for each, from KML to WiGLE CSV"></p>
<p align="center"><img src="docs/media/tile-ten-columns.webp" width="100%" alt="Ten columns, always in this order: one network from a WiGLE file, a Kismet file and a KML file, column by column in the merged CSV"></p>
<p align="center"><img src="docs/media/tile-merge.webp" width="100%" alt="A whole folder into one file: the end of the run, 250,000 records written to merged_all.csv"></p>
<p align="center"><img src="docs/media/tile-kismet.webp" width="100%" alt="From 65 lines to one row: the lines the converter reads from one Kismet network, and the CSV row it makes of them"></p>
<p align="center"><img src="docs/media/tile-launcher.webp" width="100%" alt="Drag the folder in: the menu of the Windows launcher, listing six files and offering to merge them into one master CSV"></p>
<p align="center"><img src="docs/media/tile-offline.webp" width="100%" alt="Nothing leaves the laptop: every import in the converter, all from Python's standard library"></p>

<br>

## `> quick_start`

```bash
git clone https://github.com/Ringmast4r/wardriving-converter.git
cd wardriving-converter
python3 universal_wardrive_converter.py --folder /path/to/wardrives --merge
```

On Windows the command is `python`, not `python3`. There is nothing to install besides Python itself.

| You type | What happens |
|:--|:--|
| `python3 universal_wardrive_converter.py drive.kml` | One file. The CSV lands next to it as `drive.csv` |
| `python3 universal_wardrive_converter.py drive.kml out.csv` | One file, to the name you give |
| `python3 universal_wardrive_converter.py wigle.csv` | A `.csv` going in is never written over: the result is `wigle_converted.csv` |
| `... --folder DIR` | Every file it can read in the folder, each to a CSV of its own in `DIR/converted/` |
| `... --folder DIR --merge` | All of them into one file, `DIR/converted/merged_all.csv` |
| `... --folder DIR --merge --recursive` | The subfolders too |

**Without typing.** On Windows, double-click `Wardriving Converter.bat`, drag a folder into the window, press Enter, and pick 1 (a CSV for each file) or 2 (one merged CSV). On Linux and macOS, `./convert.sh DIR` asks much the same, and `./convert.sh drive.kml` converts one file. Both put the result in a folder of its own, `conversion_vault/DATE_TIME/`, next to the script, and open it.

The folder mode looks for these endings: `.kml` `.kmz` `.csv` `.xml` `.netxml` `.gpsxml` `.txt` `.ns1` `.nss`.

<br>

## `> what_it_reads`

It looks at the ending and at the first 512 bytes of each file, then picks a reader.

| What goes in | How it is recognised | What comes out of it | Checked with |
|:--|:--|:--|:--|
| **WiGLE CSV** from the app or from the website | A `.csv` whose first line says `WigleWifi`, or has the columns MAC, SSID and AuthMode | All ten columns, and `first_seen` as an eleventh | The made-up drive, and real files of our own (the largest: 200,262 networks) |
| **Kismet `.netxml`**, the log of the older Kismet | `<detection-run` near the top | Name, address, position, altitude, the strongest signal, channel and the first encryption line. No type, no time | The made-up drive, written tag for tag as Kismet's own writer prints it |
| **KML** | `.kml`, or `<kml` near the top | The placemark's name and coordinates. Address, signal, channel, encryption, type and time when the description has them as `Key: value` lines. `ExtendedData` fields become extra columns | The made-up drive |
| **KMZ** | `.kmz` | The same, from the first `.kml` inside the zip | The made-up drive |
| **A CSV with named columns** | A `.csv` whose first line has `bssid` or `mac` in it | Columns are matched by name: `ssid`, `bssid` or `mac`, `lat`, `lon`, `channel`, `signal` or `rssi`, `crypt`, `type`, `time` | The made-up drive |
| **A text list**, and anything it cannot place | The fallback | Found by shape on each line: a MAC address, two decimal numbers as latitude and longitude, a negative whole number as signal, a whole number from 1 to 165 as channel. No names | The made-up drive |

It was written with the exports of twelve apps in mind: WiGLE, Kismet, G-Mon, inSSIDer, Kismac, WiFiFoFum, Wardrive-Android, WiFi-Where, NetStumbler, MacStumbler, DStumbler and Pocket Warrior. We have checked it with files in the shape WiGLE and Kismet write. The others go through the KML reader or the text fallback, and how well that works depends on how each app lays out its export: [FORMATS_SUPPORTED.md](FORMATS_SUPPORTED.md) says what is expected of each.

**Not read yet:** NetStumbler's own `.ns1`, Kismac's own `.kismac`, MacStumbler's plist and Kismet's `.gpsxml`. They fall through to the text reader, which will find little in them. The `.kismet` database of today's Kismet is not read either: export it with Kismet's own `kismetdb_to_wiglecsv` first.

<br>

## `> the_csv_it_writes`

Always these ten columns, in this order. Columns a file carried on top of them follow in alphabetical order.

| # | Column | What is in it |
|:--:|:--|:--|
| 1 | `ssid` | The network's name. Empty for a hidden network |
| 2 | `bssid` | The access point's MAC address |
| 3 | `latitude` | Where it was seen |
| 4 | `longitude` | |
| 5 | `altitude` | Metres, when the file has it |
| 6 | `signal` | Signal strength, as the app wrote it (dBm in WiGLE and Kismet files) |
| 7 | `channel` | |
| 8 | `encryption` | As the app wrote it: `[WPA2-PSK-CCMP][ESS]` from WiGLE, `WPA+PSK` from Kismet |
| 9 | `type` | `WIFI` and the like, when the file has it |
| 10 | `timestamp` | When it was seen, in the file's own date format |

What each reader filled in for the made-up drive, counted from the merged CSV:

| Column | WiGLE CSV | Kismet `.netxml` | KML and KMZ | Named columns | Text list |
|:--|:--:|:--:|:--:|:--:|:--:|
| `ssid` | yes | yes | yes | yes | – |
| `bssid` | yes | yes | yes | yes | yes |
| `latitude`, `longitude` | yes | yes | yes | yes | yes |
| `altitude` | yes | yes | yes | – | – |
| `signal` | yes | yes | yes | yes | yes |
| `channel` | yes | yes | yes | yes | yes |
| `encryption` | yes | yes | yes | yes | – |
| `type` | yes | – | yes | – | – |
| `timestamp` | yes | – | yes | yes | – |

The named-columns file of the drive had no altitude or type column to begin with. The dashes under Kismet and the text list are what those readers do not pick up.

<br>

## `> architecture`

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"primaryColor": "#1a0c18", "primaryBorderColor": "#e657c9", "lineColor": "#e657c9", "clusterBkg": "#0d070c", "clusterBorder": "#5a2a50"}}}%%
flowchart LR
    subgraph IN["Your files"]
        F1[".kml  .kmz"]
        F2["WiGLE .csv"]
        F3["Kismet .netxml"]
        F4["other .csv, .txt"]
    end
    subgraph PY["universal_wardrive_converter.py"]
        D["detect_format<br/>ending + first 512 bytes"]
        R["one reader for each format<br/>parse_kml, parse_kmz, parse_wigle_csv,<br/>parse_kismet_netxml, parse_kismet_csv,<br/>parse_generic_text"]
        N["normalize_data<br/>ten columns first, extras after"]
        W["write_csv"]
        D --> R --> N --> W
    end
    subgraph OUT["Your disk"]
        O1["one CSV for each file"]
        O2["merged_all.csv"]
    end
    F1 --> D
    F2 --> D
    F3 --> D
    F4 --> D
    W --> O1
    W -->|"with the merge option"| O2
```

1. `detect_format` reads the file's ending and its first 512 bytes and names the format. What it cannot place goes to the text reader.
2. Each reader turns one file into a list of networks, one small dictionary for each. The XML readers use Python's own `xml.etree`, the KMZ reader unzips the first `.kml` it finds, and the text reader looks for values by their shape.
3. `normalize_data` puts the ten columns first and keeps whatever else a network carried.
4. `write_csv` writes the file and says how far it is every 1,000 networks. With `--merge` the networks of all files are collected first and written once at the end.
5. The two launchers call the same script, then move the result into `conversion_vault/DATE_TIME/` and open that folder.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| The converter | [Python](https://www.python.org/), standard library only: `xml.etree.ElementTree`, `csv`, `zipfile`, `re`, `os`, `pathlib` | Run with 3.13.17 on Windows 10 | [`universal_wardrive_converter.py`](universal_wardrive_converter.py): detects, reads, lines up the columns, writes |
| Windows launcher | Batch | `cmd.exe` of Windows 10 | [`Wardriving Converter.bat`](Wardriving%20Converter.bat): drag a folder in, pick, and the result opens |
| Linux and macOS launcher | Bash | Run here with Bash 5.3 (Git Bash) | [`convert.sh`](convert.sh): the same for a terminal |
| The made-up drive | Python, standard library only | 3.13.17 | [`tools/readme/make_samples.py`](tools/readme/make_samples.py) writes the six files; [`record_run.py`](tools/readme/record_run.py) runs the converter on them and keeps what it printed |
| Pictures | [three.js](https://threejs.org/) r180, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the tiles and the film of the run, all drawn offline from files in this repository |

**Files worth opening**

| File | What is in it |
|:--|:--|
| [`universal_wardrive_converter.py`](universal_wardrive_converter.py) | The whole converter, one file |
| [`FORMATS_SUPPORTED.md`](FORMATS_SUPPORTED.md) | What is expected of each app's export |
| [`QUICKSTART.md`](QUICKSTART.md), [`HOW_TO_USE.txt`](HOW_TO_USE.txt), [`START_HERE.txt`](START_HERE.txt) | The first steps again, at more length |
| [`docs/sample-run.txt`](docs/sample-run.txt) | What a run prints |
| [`tools/readme/run.json`](tools/readme/run.json) | The numbers of that run: files, sizes, networks, seconds, filled cells for each column |

**How it is checked.** There is no build and nothing to install. `py -3.13 -B tools/readme/record_run.py` is the check: it writes the made-up drive into a temporary folder, runs the converter on it, and keeps the recording only if the converter ends without an error and the merged CSV holds exactly as many networks as went in. On December 11, 2026 that was 250,000 of 250,000, from 71.0 MB of files into a 23.7 MB CSV. The pictures are then made with `capture_demo.py`, `capture_tiles.py` and `render_hero.py` in the same folder. Nothing is stored anywhere else: the drive is deleted when the run is over.

<br>

## `> good_to_know`

- **Three things were put right on December 11, 2026.** If you used an older copy, these are worth knowing:
  - Files straight from the WiGLE app came out as rows of empty cells, because of the line the app writes above the column names. They are read properly now. Convert such files again.
  - The signal of a Kismet `.netxml` was never read: Kismet spells that tag with underscores. It is read now.
  - `python3 universal_wardrive_converter.py something.csv` with no second name wrote the result over the file itself. It now writes `something_converted.csv` and leaves the original alone.
- **It copies. It does not clean.** A network that is in two files becomes two rows. Values go across as the app wrote them, so the `encryption`, `signal` and `timestamp` columns of a merged file can hold several styles.
- **Size.** There is no limit in the code, but each file is read into memory whole, and a merge holds every network until the end. The limit is your RAM.
- **KML differs from app to app.** The reader wants the details as `Key: value` lines in the placemark's description, one to a line. From a KML that packs them into HTML you still get names and coordinates; look at the first rows before you trust the other columns.
- **Text lists come out without names.** The text reader takes the first decimal number between -90 and 90 on a line as the latitude and the next one as the longitude. Check a few rows against the source.
- **Where it was run.** On Windows 10 with Python 3.13.17. `convert.sh` was run under Git Bash on the same PC, not on a Linux or macOS machine. The Windows launcher cannot be driven by a script, so its tile shows its menu, put together from the launcher's own lines, and not a recording.
- **Nothing in the pictures is real.** No real network, place or device is shown anywhere on this page.
- **Licences.** The code is under the [MIT licence](LICENSE). The pictures are not: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt).
- **Names.** WiGLE and Kismet are the names of their own projects. This tool is not from either of them and neither has looked at it.

<br>

## `> related_projects`

| | |
|:--|:--|
| [**csv-merger**](https://github.com/Ringmast4r/csv-merger) | The sister tool: many CSV files of any kind into one, with the same drag-a-folder launcher |
| [**WiGLE-Vault**](https://github.com/Ringmast4r/WiGLE-Vault) | Downloads all your own WiGLE data in one command. What it fetches, this converts |
| [**FLOCK-CSV-EXAMINER**](https://github.com/Ringmast4r/FLOCK-CSV-EXAMINER) | Drop wardriving CSVs in and find Flock Safety cameras on a map |
| [**OUI-Master-Database**](https://github.com/Ringmast4r/OUI-Master-Database) | Who made the device behind a MAC address |

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="Wardriving // Converter · Ringmast4r · every drive, one CSV"></p>
