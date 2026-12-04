"""Convierte la primera hoja de inventario XLSX a products.js y products.json.
Uso: python convertir.py inventario.xlsx --out salida
Sin dependencias externas. No modifica el Excel ni la web.
"""
import argparse, csv, json, re, unicodedata, zipfile, hashlib
from pathlib import Path
from decimal import Decimal, InvalidOperation
from xml.etree import ElementTree as ET
N={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD',s.upper()) if not unicodedata.combining(c))
# Reglas provisionales, en orden de prioridad. Ajustables.
RULES=[
('regalos','Llaveros',r'LLAVERO'),('regalos','Blind boxes',r'CAJA SORPRESA|BLIND BOX|BRICKCAT|BUILDING BLOCK'),
('accesorios','Prensas',r'PRENSA|PINZA.*PELO|GANCHO.*PELO'),('accesorios','Diademas',r'DIADEMA|BALACA'),('accesorios','Colas',r'\bCOLAS?\b|SCRUNCHIE'),('accesorios','Joyería',r'ARETE|PULSERA|COLLAR|ANILLO|BISUTERIA|JOYER'),
('belleza','Planchas de pelo',r'PLANCHA.*PELO|RIZADOR|SECADORA.*PELO'),('belleza','Maquillaje',r'DELINEADOR|BLUSH|RUBOR|PESTA[NÑ]A|CORRECTOR|LABIAL|SOMBRA|MAQUILLAJE|BRILLO.*LAB|BASE.*(FACIAL|MAQUILLAJE)|BROCHA|MASCARA.*PESTA|\bBASE\b'),('belleza','Cuidado personal',r'CREMA|PERFUME|BALSAMO|MASCARILLA|DEPILADOR|CEPILLO|ESPEJO|LIMPIADOR.*FACIAL|SERUM|PARCHES|ESPONJA.*FACIAL|DISCOS.*ALGODON'),
('hogar','Tazas',r'\bTAZAS?\b|MUG'),('hogar','Platos',r'\bPLATOS?\b'),('hogar','Sartenes',r'SARTEN'),('hogar','Plantas artificiales',r'MACETA|FLORERO|ARBOL|FLORES.*MACETA|PLANTA ARTIFICIAL|GUIRNALDA'),('hogar','Cocina y utensilios',r'ESPATULA|CUCHARA|TENEDOR|PELADOR|SACACORCHOS|BATIDOR|RALLADOR|FRUTERO|MANTEL|SERVILLETA|COCINA|VASO|TERMO|BOTELLA|CUCHILLO|BOWL|COLADOR|CAKE'),('hogar','Decoración y hogar',r'DIFUSOR|VELA|CANDELA|AMBIENTADOR|HUMIDIFICADOR|EDREDON|COBIJA|TOALLA|COJIN|ORGANIZADOR'),
('regalos','Bolsas de regalo',r'BOLSA.*REGALO|BOLSA.*PAPEL'),('regalos','Parlantes',r'PARLANTE|SPEAKER'),('regalos','Peluches',r'PELUCHE'),('regalos','Otros regalos',r'RAMO|FLOR.*GRADUACION|CAJA.*ROSA|JUGUETE|SQUISHY|ALCANCIA|\bUNO\b|PUZZLE|BOLA.*JUEGO'),
('escolar','Cuadernos',r'CUADERNO|LIBRETA|NOTAS|LIBRO'),('escolar','Escritura',r'LAPICERO|LAPIZ|MARCADORES|BOLIGRAFO|PLUMA.*ESCRIT'),('escolar','Otros',r'CARTUCHERA|ESTUCHE|MOCHILA|LONCHERA|STICKER|PEGATINA|GOMA|LIMPIAPIPAS|ESCOLAR'),('accesorios','Otros accesorios',r'BOLSO|MONEDERO|BILLETERA|GAFAS|SOMBRILLA|CALCETIN|ABANICO|COLGANTE|BOLSA')]
def classify(name):
    for cat,sub,pattern in RULES:
        if re.search(pattern,norm(name)): return cat,sub
    return 'regalos','Por clasificar'
def read_rows(path):
    with zipfile.ZipFile(path) as z:
        ss=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            ss=[''.join(t.text or '' for t in s.findall('.//m:t',N)) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        root=ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
        for row in root.findall('.//m:row',N):
            d={}
            for c in row:
                k=re.sub(r'\d','',c.get('r','')); v=c.findtext('m:v','',N)
                if c.get('t')=='inlineStr': v=''.join(t.text or '' for t in c.findall('.//m:t',N))
                elif c.get('t')=='s': v=ss[int(v)] if v else ''
                d[k]=v
            yield d
def main():
    a=argparse.ArgumentParser(); a.add_argument('excel'); a.add_argument('--out',default='salida'); a.add_argument('--solo-con-precio',action='store_true'); args=a.parse_args()
    out=Path(args.out); out.mkdir(parents=True,exist_ok=True)
    rows=iter(read_rows(args.excel)); h=next(rows); cols={norm(v.strip()):k for k,v in h.items() if v}; required=['DESCRIPCION','NUMERO','PRECIO VENTA PUB.','BARCODE']; assert all(k in cols for k in required),'Encabezados no reconocidos'
    products=[]; ids=set()
    for row in rows:
        name=row.get(cols['DESCRIPCION'],'').strip()
        if not name: continue
        code=row.get(cols['NUMERO'],'').strip()
        try: id=int(code)
        except ValueError: id=1000000000+int(hashlib.sha256((name+'|'+row.get(cols['BARCODE'],'')).encode()).hexdigest()[:12],16)
        if id in ids: raise ValueError('ID repetido: '+str(id))
        ids.add(id); raw=row.get(cols['PRECIO VENTA PUB.'],'').strip(); price=None
        try:
            p=Decimal(raw)
            if p.is_finite() and p>0: price=int(p) if p==int(p) else float(p)
        except InvalidOperation: pass
        cat,sub=classify(name)
        products.append(dict(id=id,inventoryCode=code,name=name,price=price,category=cat,subcategory=sub,barcode=row.get(cols['BARCODE'],'').strip(),image='images/producto-pendiente.svg',tags=[],description='Consulta disponibilidad y detalles por WhatsApp.'))
    # Conserva etiquetas, imágenes y clasificación corregida si se aporta el JSON anterior en la salida.
    oldfile=out/'products.json'
    if not oldfile.exists(): oldfile=Path(__file__).with_name('products.json')
    if oldfile.exists():
        old={p['id']:p for p in json.loads(oldfile.read_text(encoding='utf-8'))}
        for p in products:
            for k in ('category','subcategory','image','tags','description'):
                if p['id'] in old and k in old[p['id']]: p[k]=old[p['id']][k]
    # No publicar alimentos eliminados ni artículos nuevos sin revisión.
    excluded=set([10788905532024, 57550422115501, 85145424139433, 164715294583621, 174472660093547, 175537640126964, 181116420436373, 183740125552441, 209213509474410, 219277923393675])
    products=[p for p in products if p['id'] not in excluded and not re.search(r'^(TROPICAL|FRESCOLECHE|CHOYS|ALOE 500ML)\b',norm(p['name']))]
    for p in products:
        p['image']='images/products/'+(p['barcode'] or str(p['id']))+'.jpeg'
    known=set(old) if oldfile.exists() else set()
    public=[p for p in products if p['id'] in known and p['price'] is not None and p['category']!='pendiente']
    for p in products:
        if p['id'] not in known: p['category'],p['subcategory']='pendiente','Por revisar'
    def dump(p): return json.dumps(p,ensure_ascii=False,indent=2)
    (out/'products.json').write_text(dump(products)+'\n',encoding='utf-8')
    (out/'products.js').write_text('const PRODUCTS = '+dump(public)+';\n',encoding='utf-8')
    with (out/'revision.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f); w.writerow(['id','nombre','precio','categoria','subcategoria','revision']);
        for p in products: w.writerow([p['id'],p['name'],p['price'],p['category'],p['subcategory'],('Código pendiente; ' if not p['inventoryCode'] else '')+('Precio pendiente; ' if p['price'] is None else '')+'Revisar clasificación automática'])
    print(len(products),'productos;',sum(p['price'] is None for p in products),'sin precio;',len(public),'exportados')
if __name__=='__main__': main()
