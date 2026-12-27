# Cómo se hizo la recepción

Estos programas crean el logo, la escena en 3D y las imágenes del recorrido. **No hacen falta para usar ni publicar el sitio**; sirven si algún día cambia el logo o una figura. Usan [Blender](https://www.blender.org) como librería de Python.

Desde esta carpeta, en Mac o Linux:

```bash
python3.13 -m venv venv && venv/bin/pip install bpy==5.2.6 numpy opencv-python-headless shapely svgelements
P=venv/bin/python; mkdir -p f z

$P logo.py .                # trazos del logo (logo/paths.json y los SVG)
$P escena.py .              # arma la escena: recepcion.blend

# Imágenes fijas de cada parada
$P render.py . f/ah h 1920 1080 14 0,1,2,3,4,5,amplia
$P render.py . f/av v 864 1536 16 0,1,2,3,4,5,amplia-v
$P render.py . f/ah h 1600 1000 16 letras

# Recorrido: 41 cuadros por formato y los intermedios calculados con la profundidad
T=$(python3 -c "print(','.join(f'{k/8:.4f}' for k in range(41)))")
$P render.py . f/sh h 1120 630 7 $T
$P render.py . f/sv v 576 1024 7 $T
$P profundidad.py . h 1120 630 && $P intermedios.py . h ph
$P profundidad.py . v 576 1024 && $P intermedios.py . v pv

# Pasa todo al sitio
node imagenes.mjs "$PWD" "$PWD/../.."
node cuadros.mjs "$PWD" "$PWD/../.." 56 52
```

- La posición de la cámara en cada parada está en `camara.py`.
- `intermedios.py` escribe en `z/d-h.json` y `z/d-v.json` cuánto se mueve la escena entre cuadros; esos valores van en `src/lib/recorrido.json`.
- En una computadora de 4 núcleos tarda cerca de una hora.
