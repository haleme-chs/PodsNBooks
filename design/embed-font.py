#!/usr/bin/env python3
"""Embed Google Sans Flex in a .sketch document.

Sketch then renders the text with the right font on a Mac where the font is not
installed. Usage: python3 design/embed-font.py design/<document>.sketch
"""
import hashlib
import json
import os
import shutil
import sys
import tempfile
import uuid
import zipfile

FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'src', 'main', 'res', 'font', 'gflex_variable.ttf')
FAMILY = 'Google Sans Flex'


def postscript_name(data):
    """Read the PostScript name (name ID 6) from the font's name table."""
    u16 = lambda at: int.from_bytes(data[at:at + 2], 'big')
    for i in range(u16(4)):
        record = 12 + i * 16
        if data[record:record + 4] != b'name':
            continue
        offset = int.from_bytes(data[record + 8:record + 12], 'big')
        strings = offset + u16(offset + 4)
        for r in range(u16(offset + 2)):
            base = offset + 6 + r * 12
            platform, name_id, length, start = u16(base), u16(base + 6), u16(base + 8), u16(base + 10)
            if name_id == 6:
                raw = data[strings + start:strings + start + length]
                return raw.decode('utf-16-be') if platform in (0, 3) else raw.decode('latin-1')
    raise ValueError('No PostScript name in ' + FONT)


def main(path):
    font = open(FONT, 'rb').read()
    sha = hashlib.sha1(font).hexdigest()
    entry = 'fonts/' + sha
    with zipfile.ZipFile(path) as archive:
        files = {info.filename: archive.read(info.filename) for info in archive.infolist()}
    document = json.loads(files['document.json'])
    document['fontReferences'] = [{
        '_class': 'fontReference',
        'do_objectID': str(uuid.uuid4()).upper(),
        'fontData': {'_class': 'MSJSONFileReference', '_ref_class': 'MSFontData', '_ref': entry},
        'fontFamilyName': FAMILY,
        'fontFileName': os.path.basename(FONT),
        'options': 3,
        'postscriptNames': [postscript_name(font)],
    }]
    files['document.json'] = json.dumps(document, separators=(',', ':')).encode()
    files = {name: data for name, data in files.items() if not name.startswith('fonts/')}
    files[entry] = font
    handle, temporary = tempfile.mkstemp(suffix='.sketch', dir=os.path.dirname(os.path.abspath(path)))
    os.close(handle)
    with zipfile.ZipFile(temporary, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name, data in files.items():
            archive.writestr(zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0)), data, zipfile.ZIP_DEFLATED)
    shutil.move(temporary, path)
    print('Embedded ' + FAMILY + ' in ' + path)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python3 design/embed-font.py design/<document>.sketch')
    main(sys.argv[1])
