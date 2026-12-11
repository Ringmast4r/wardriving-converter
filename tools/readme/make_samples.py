"""Writes a made-up wardrive for the README's pictures: six files, one in each kind the converter reads.

  py -3.13 -B make_samples.py <folder>            the full drive (250,000 networks, about 60 MB)
  py -3.13 -B make_samples.py <folder> --small    60 networks, to look at the files

Nothing in it is real. The drive goes around Null Island (0 N, 0 E), a point in the sea off West Africa where nobody lives.
Every MAC address starts with 02, the mark of an address that somebody made up by hand: no maker owns those.
The network names are circus acts. The same seed gives the same files every time.

The files are written the way the apps write them:
  WigleWifi_midway.csv     the WiGLE app: one line about the app and the phone, then the column names, then the networks
  Kismet-big-top.netxml    Kismet's older .netxml log, tag for tag as its writer (dumpfile_netxml.cc) prints it
  fairground.kml           a KML with one placemark for each network and "Key: value" lines in its description
  parade-route.kmz         the same kind of KML, zipped
  sideshow-survey.csv      a table with named columns (ESSID, BSSID, GPSBestLat ...)
  ticket-booth.txt         a list with tabs between the values and no column for the name
"""
import random
import sys
import zipfile
from datetime import datetime, timedelta
from pathlib import Path
from xml.sax.saxutils import escape

SEED = 4
ACTS = ["BigTop", "LionTamer", "Trapeze", "PopcornStand", "TicketBooth", "RingmasterHQ", "ClownCar", "Funhouse", "CottonCandy",
        "Strongman", "Sideshow", "Carousel", "HighWire", "KnifeThrower", "Calliope", "Midway", "Juggler", "FireBreather",
        "Acrobats", "ElephantParade", "HallOfMirrors", "FortuneTeller", "Stiltwalker", "CannonCrew", "Unicycle"]
TAILS = ["", "-Guest", "_5G", "-2.4", " WiFi", "-IoT", "_EXT", "-Staff", " Hotspot", "-POS"]
WIGLE_AUTH = ["[WPA2-PSK-CCMP][ESS]", "[WPA2-PSK-CCMP][RSN-PSK+SAE-CCMP][ESS][WPS]", "[RSN-SAE-CCMP][ESS]", "[WPA-PSK-TKIP][WPA2-PSK-CCMP][ESS]", "[ESS]"]
PLAIN_AUTH = ["WPA2", "WPA2", "WPA3", "WPA2", "Open"]
KISMET_AUTH = [["WPA+PSK", "WPA+AES-CCM"], ["WPA+PSK", "WPA+TKIP", "WPA+AES-CCM"], ["WPA+AES-CCM"], ["WPA+PSK", "WPA+AES-CCM"], ["None"]]
CHANNELS = [1, 1, 6, 6, 6, 11, 11, 36, 44, 149, 157]
START = datetime(2026, 12, 5, 21, 0, 0)                     # the made-up evening the drive starts


class Drive:
    """One network after the other along a slow walk around Null Island."""

    def __init__(self, seed):
        self.r = random.Random(seed)
        self.lat, self.lon, self.t = 0.0, 0.0, START

    def __iter__(self):
        return self

    def __next__(self):
        r = self.r
        self.lat = max(-0.045, min(0.045, self.lat + r.uniform(-0.00012, 0.00012)))
        self.lon = max(-0.045, min(0.045, self.lon + r.uniform(-0.00012, 0.00012)))
        self.t += timedelta(seconds=r.choice((0, 0, 1, 1, 2)))
        kind = r.randrange(5)
        name = "" if r.random() < 0.14 else r.choice(ACTS) + r.choice(TAILS) + (str(r.randrange(2, 99)) if r.random() < 0.35 else "")
        return {
            "mac": "02:" + ":".join(f"{r.randrange(256):02x}" for _ in range(5)),
            "ssid": name, "kind": kind, "channel": r.choice(CHANNELS), "signal": -r.randrange(38, 93),
            "lat": self.lat + r.uniform(-0.0004, 0.0004), "lon": self.lon + r.uniform(-0.0004, 0.0004),
            "alt": round(r.uniform(1, 9), 1), "acc": round(r.uniform(2.5, 9), 1), "time": self.t,
        }


def wigle(path, nets):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("WigleWifi-1.4,appRelease=2.80,model=Unicycle One,release=14,device=unicycle,display=BIGTOP.0001,board=bigtop,brand=ringmaster\n")
        f.write("MAC,SSID,AuthMode,FirstSeen,Channel,RSSI,CurrentLatitude,CurrentLongitude,AltitudeMeters,AccuracyMeters,Type\n")
        for n in nets:
            f.write(f"{n['mac']},{n['ssid']},{WIGLE_AUTH[n['kind']]},{n['time']:%Y-%m-%d %H:%M:%S},{n['channel']},{n['signal']},"
                    f"{n['lat']:.6f},{n['lon']:.6f},{n['alt']},{n['acc']},WIFI\n")


def netxml(path, nets):
    c = lambda t: t.strftime("%a %b %d %H:%M:%S %Y")          # the way C's ctime() writes a moment
    with open(path, "w", encoding="iso-8859-1", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="ISO-8859-1"?>\n<!DOCTYPE detection-run SYSTEM "http://kismetwireless.net/kismet-3.1.0.dtd">\n\n')
        f.write(f'<detection-run kismet-version="2016.07.R1" start-time="{c(START)}">\n\n')
        for i, n in enumerate(nets, 1):
            mhz = 2407 + 5 * n["channel"] if n["channel"] < 15 else 5000 + 5 * n["channel"]
            f.write(f'  <wireless-network number="{i}" type="infrastructure" first-time="{c(n["time"])}" last-time="{c(n["time"])}">\n'
                    f'    <SSID first-time="{c(n["time"])}" last-time="{c(n["time"])}">\n'
                    '        <type>Beacon</type>\n        <max-rate>54.000000</max-rate>\n        <packets>12</packets>\n        <beaconrate>10</beaconrate>\n')
            for e in KISMET_AUTH[n["kind"]]:
                f.write(f"        <encryption>{e}</encryption>\n")
            f.write(f'        <essid cloaked="{"false" if n["ssid"] else "true"}">{escape(n["ssid"])}</essid>\n    </SSID>\n'
                    f'    <BSSID>{n["mac"].upper()}</BSSID>\n    <manuf>Unknown</manuf>\n    <channel>{n["channel"]}</channel>\n'
                    f'    <freqmhz>{mhz} 12</freqmhz>\n    <maxseenrate>1000</maxseenrate>\n    <carrier>IEEE 802.11b+</carrier>\n    <encoding>CCK</encoding>\n'
                    '     <packets>\n       <LLC>12</LLC>\n       <data>0</data>\n       <crypt>0</crypt>\n       <total>12</total>\n       <fragments>0</fragments>\n       <retries>0</retries>\n     </packets>\n'
                    '     <datasize>0</datasize>\n    <snr-info>\n'
                    f'      <last_signal_dbm>{n["signal"] - 4}</last_signal_dbm>\n      <last_noise_dbm>0</last_noise_dbm>\n      <last_signal_rssi>0</last_signal_rssi>\n      <last_noise_rssi>0</last_noise_rssi>\n'
                    f'      <min_signal_dbm>{n["signal"] - 9}</min_signal_dbm>\n      <min_noise_dbm>0</min_noise_dbm>\n      <min_signal_rssi>1024</min_signal_rssi>\n      <min_noise_rssi>1024</min_noise_rssi>\n'
                    f'      <max_signal_dbm>{n["signal"]}</max_signal_dbm>\n      <max_noise_dbm>-256</max_noise_dbm>\n      <max_signal_rssi>0</max_signal_rssi>\n      <max_noise_rssi>0</max_noise_rssi>\n'
                    '    </snr-info>\n    <gps-info>\n'
                    f'      <min-lat>{n["lat"] - 0.0002:f}</min-lat>\n      <min-lon>{n["lon"] - 0.0002:f}</min-lon>\n      <min-alt>{n["alt"]:f}</min-alt>\n      <min-spd>0.000000</min-spd>\n'
                    f'      <max-lat>{n["lat"] + 0.0002:f}</max-lat>\n      <max-lon>{n["lon"] + 0.0002:f}</max-lon>\n      <max-alt>{n["alt"]:f}</max-alt>\n      <max-spd>1.500000</max-spd>\n'
                    f'      <peak-lat>{n["lat"]:f}</peak-lat>\n      <peak-lon>{n["lon"]:f}</peak-lon>\n      <peak-alt>{n["alt"]:f}</peak-alt>\n'
                    f'      <avg-lat>{n["lat"]:f}</avg-lat>\n      <avg-lon>{n["lon"]:f}</avg-lon>\n      <avg-alt>{n["alt"]:f}</avg-alt>\n'
                    '    </gps-info>\n    <bsstimestamp>0</bsstimestamp>\n    <cdp-device></cdp-device>\n    <cdp-portid></cdp-portid>\n'
                    '    <seen-card>\n     <seen-uuid>00000000-0000-0000-0000-000000000000</seen-uuid>\n'
                    f'     <seen-time>{c(n["time"])}</seen-time>\n     <seen-packets>12</seen-packets>\n    </seen-card>\n  </wireless-network>\n')
        f.write("</detection-run>\n")


def kml_text(nets, title):
    out = ['<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n', f"  <name>{title}</name>\n"]
    for n in nets:
        out.append(f"  <Placemark>\n    <name>{escape(n['ssid']) or '(hidden)'}</name>\n    <description>SSID: {escape(n['ssid'])}\n"
                   f"BSSID: {n['mac'].upper()}\nChannel: {n['channel']}\nSignal: {n['signal']}\nEncryption: {PLAIN_AUTH[n['kind']]}\nType: WIFI\n"
                   f"Time: {n['time']:%Y-%m-%d %H:%M:%S}</description>\n"
                   f"    <Point><coordinates>{n['lon']:.6f},{n['lat']:.6f},{n['alt']}</coordinates></Point>\n  </Placemark>\n")
    out.append("</Document>\n</kml>\n")
    return "".join(out)


def table(path, nets):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("Network,ESSID,BSSID,Channel,Encryption,BestSignal,GPSBestLat,GPSBestLon,FirstTime\n")
        for i, n in enumerate(nets, 1):
            f.write(f"{i},{n['ssid']},{n['mac'].upper()},{n['channel']},{PLAIN_AUTH[n['kind']]},{n['signal']},{n['lat']:.6f},{n['lon']:.6f},{n['time']:%Y-%m-%d %H:%M:%S}\n")


def text_list(path, nets):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("# bssid\tlat\tlon\tsignal\tchannel\n")
        for n in nets:
            f.write(f"{n['mac'].upper()}\t{n['lat']:.6f}\t{n['lon']:.6f}\t{n['signal']}\t{n['channel']}\n")


# file, how many networks in the full drive, how it is written
PLAN = [("WigleWifi_midway.csv", 90_000, wigle), ("Kismet-big-top.netxml", 20_000, netxml), ("fairground.kml", 45_000, None),
        ("parade-route.kmz", 25_000, None), ("sideshow-survey.csv", 30_000, table), ("ticket-booth.txt", 40_000, text_list)]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder, small = Path(sys.argv[1]), "--small" in sys.argv
    folder.mkdir(parents=True, exist_ok=True)
    drive = Drive(SEED)
    for name, count, write in PLAN:
        nets = [next(drive) for _ in range(10 if small else count)]
        path = folder / name
        if write:
            write(path, nets)
        elif name.endswith(".kmz"):
            with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
                z.writestr(zipfile.ZipInfo("doc.kml", (2026, 12, 5, 21, 0, 0)), kml_text(nets, "Parade route"), zipfile.ZIP_DEFLATED)
        else:
            path.write_text(kml_text(nets, "Fairground"), encoding="utf-8", newline="\n")
        print(f"{name}: {len(nets):,} networks, {path.stat().st_size / 1048576:.1f} MB")


if __name__ == "__main__":
    main()
