#!/usr/bin/env python3
"""Regenera fondos/lista.js con cada carpeta de fondos/ que tenga fondo.js (ignora las que empiezan con _)."""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent / 'fondos'
ids = sorted(d.name for d in raiz.iterdir() if d.is_dir() and not d.name.startswith('_') and (d / 'fondo.js').exists())
(raiz / 'lista.js').write_text(
    "// Lista de fondos que muestra la galería. La genera tools/listar.py (o edítala a mano).\n"
    "window.LISTA_FONDOS = " + json.dumps(ids, ensure_ascii=False) + ";\n", encoding='utf-8')
print('fondos:', ', '.join(ids))
