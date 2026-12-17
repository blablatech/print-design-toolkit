"""Independent QR scan test. Requires Node, Pillow and libzbar. Run: python tests/test_toolkit.py"""
from pathlib import Path
import ctypes as C
import json, subprocess
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]

def decode_qr(matrix):
    """Use libzbar to independently scan a generated QR code."""
    n=len(matrix)+8
    im=Image.new('L',(n*10,n*10),255)
    d=ImageDraw.Draw(im)
    for y,row in enumerate(matrix):
        for x,b in enumerate(row):
            if b:d.rectangle(((x+4)*10,(y+4)*10,(x+5)*10-1,(y+5)*10-1),fill=0)
    z=C.CDLL('libzbar.so.0')
    signatures={'zbar_image_scanner_create':([],C.c_void_p),'zbar_image_create':([],C.c_void_p),'zbar_image_set_format':([C.c_void_p,C.c_ulong],None),'zbar_image_set_size':([C.c_void_p,C.c_uint,C.c_uint],None),'zbar_image_set_data':([C.c_void_p,C.c_void_p,C.c_ulong,C.c_void_p],None),'zbar_scan_image':([C.c_void_p,C.c_void_p],C.c_int),'zbar_image_first_symbol':([C.c_void_p],C.c_void_p),'zbar_symbol_get_data':([C.c_void_p],C.c_char_p),'zbar_image_destroy':([C.c_void_p],None),'zbar_image_scanner_destroy':([C.c_void_p],None)}
    for name,(args,res) in signatures.items():
        fun=getattr(z,name);fun.argtypes=args;fun.restype=res
    sc=z.zbar_image_scanner_create();img=z.zbar_image_create()
    raw=C.create_string_buffer(im.tobytes())
    try:
        z.zbar_image_set_format(img,int.from_bytes(b'Y800','little'))
        z.zbar_image_set_size(img,*im.size)
        z.zbar_image_set_data(img,raw,im.width*im.height,None)
        assert z.zbar_scan_image(sc,img)>0,'QR not detected'
        return z.zbar_symbol_get_data(z.zbar_image_first_symbol(img)).decode('utf-8')
    finally:z.zbar_image_destroy(img);z.zbar_image_scanner_destroy(sc)


data=json.loads(subprocess.check_output(['node',str(ROOT/'tests/test_toolkit.js'),'--qr-json'],text=True))
for item in data:
    assert decode_qr(item['matrix'])==item['text']
    print('QR scan verified: version',item['version'],item['bytes'],'bytes')
print('All independent QR scan tests passed.')
